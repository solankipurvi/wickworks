import { findDevice, getGuide, getSymptom, getSymptoms, findAppliance } from "../shared/catalog.js";
import { hazardDetected, STOP_MESSAGE, requestDecision } from "./decisions.js";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const frontendRoot = resolve(projectRoot, "frontend");
const sharedRoot = resolve(projectRoot, "shared");
const port = Number(process.env.PORT ?? 4173);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json"
};

function loadLocalEnv() {
  if (process.env.NODE_ENV === "production") return;
  try {
    const text = readFileSync(resolve(projectRoot, ".env"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!match || process.env[match[1]]) continue;
      process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
    }
  } catch {}
}
loadLocalEnv();

const GROQ_MODELS = new Set(["openai/gpt-oss-20b", "openai/gpt-oss-120b", "qwen/qwen3.8-27b"]);
const AI_SYSTEM = `You are Wick, the friendly AI explainer inside Fix-It Séance, a safety-first demo for drip coffee makers, table fans, and countertop blenders. All catalog guides are fictional and illustrative, not manufacturer verified. The deterministic guide and its steps are the only allowed repair advice. Never invent, expand, or modify repair steps. Never suggest opening a casing, wiring/internal work, reaching through fan guards, touching blender blades, bypassing interlocks, or testing while unsafe. If the user mentions smoke, sparks, burning smell, damaged cord, water near electrics, injury, or uncertainty, say stop using it, unplug only if safe, and seek qualified help. Unknown models get no repair guidance. Explain only the supplied safe checks in plain language and encourage checking the exact official manual. Do not claim to have inspected or controlled the appliance.`;

function sendJson(response, status, body, headers = {}) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
  response.end(JSON.stringify(body));
}

async function readJsonBody(request, maxBytes = 16000) {
  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (Buffer.byteLength(raw) > maxBytes) throw new Error("Request is too large.");
  }
  return JSON.parse(raw || "{}");
}

const budget = { minute: 0, count: 0, active: 0 };

async function handleApi(request, response, pathname) {
  const apiKey = process.env.GROQ_API_KEY;
  if (pathname === "/api/models" && request.method === "GET") {
    if (!apiKey) return sendJson(response, 200, { configured: false, models: [] });
    try {
      const upstream = await fetch("https://api.groq.com/openai/v1/models", { headers: { Authorization: `Bearer ${apiKey}` }, signal: AbortSignal.timeout(10000) });
      if (!upstream.ok) return sendJson(response, 200, { configured: true, models: [], error: "Could not load available models." });
      const payload = await upstream.json();
      const models = (payload.data ?? []).filter((model) => model.active && GROQ_MODELS.has(model.id)).map(({ id, context_window }) => ({ id, contextWindow: context_window }));
      return sendJson(response, 200, { configured: true, models });
    } catch {
      return sendJson(response, 200, { configured: true, models: [], error: "Model list is temporarily unavailable." });
    }
  }
  if (!["/api/ask-wick", "/api/decision"].includes(pathname) || request.method !== "POST") return sendJson(response, 404, { error: "Not found" });

  let body;
  try { body = await readJsonBody(request); } catch (error) { return sendJson(response, 400, { error: error.message || "Invalid request." }); }
  if (!body || typeof body !== "object") return sendJson(response, 400, { error: "Invalid request." });
  const model = String(body.model ?? "");
  const question = String(body.question ?? "").trim().slice(0, 1200);
  if (!body || typeof body !== "object") return sendJson(response, 400, { error: "Invalid request." });
  const device = findDevice(String(body.deviceModel ?? ""), body.applianceId);
  if (!findAppliance(body.applianceId) || !device || device.applianceId !== body.applianceId || !getSymptoms(body.applianceId).some((s) => s.id === body.symptomId)) return sendJson(response, 400, { error: "Choose a recognized demo model and symptom first." });
  const guide = getGuide(body.applianceId, body.symptomId);
  const context = JSON.stringify({ profile: device, guide });
  if (pathname === "/api/decision") {

    if (!question) return sendJson(response,400,{error:"Describe what you noticed first."});
    const completed = body.completed ?? [];
    if (!Array.isArray(completed) || completed.some((index) => !Number.isInteger(index) || !guide.steps[index]) || new Set(completed).size !== completed.length) return sendJson(response,400,{error:"Invalid checklist progress."});
    const history = Array.isArray(body.history) ? body.history.slice(-6).map(note=>({question:String(note?.question??"").slice(0,1200),action:String(note?.action??"").slice(0,20)})) : [];
    if (hazardDetected(question) || history.some(note=>hazardDetected(note.question)||note.action==="stop") || body.stopped === true) return sendJson(response,200,{action:"stop",message:STOP_MESSAGE,source:"safety-rule"});
    if (completed.length === guide.steps.length) return sendJson(response,200,{action:"stop",message:"You have completed the available checks. If the issue persists, leave the appliance off and seek qualified help.",source:"catalog"});
    if (!apiKey) return sendJson(response,503,{error:"Wick is unavailable. Saved checks remain available; stop if unsure."});
    const minute = Math.floor(Date.now()/60000);
    if (budget.minute !== minute) { budget.minute=minute; budget.count=0; }
    if (budget.active >= 2 || budget.count >= 10) return sendJson(response,429,{error:"Wick is busy. Try again in a minute.",retryAfter:60},{"Retry-After":"60"});
    budget.active++; budget.count++;
    try { return sendJson(response,200,{...(await requestDecision({key:apiKey,profile:device,guide,observation:question,completed,history})),source:"groq"}); }
    catch(error) { return sendJson(response,error.status??502,{error:error.message,retryAfter:error.retryAfter}); }
    finally { budget.active--; }
  }
  if (!apiKey) return sendJson(response,503,{error:"Wick is unavailable. Saved checks remain available."});

  if (/smoke|spark|burning|damaged cord|unsafe|water near|open.*cas|wiring|interlock|touch.*blade/i.test(question)) return sendJson(response, 200, { answer: "Stop using the appliance. Unplug only if safe and seek qualified help. Do not open the casing, handle wiring or blades, or bypass safety features.", model: "Safety rule · no AI call" });
  if (!GROQ_MODELS.has(model)) return sendJson(response, 400, { error: "Choose a supported Groq model." });
  if (!question) return sendJson(response, 400, { error: "Enter a question for Wick." });
  const workflow = body.mode === "workflow";
  const stepIndex = Number(body.stepIndex);
  if (workflow && (!Number.isInteger(stepIndex) || !guide.steps[stepIndex])) return sendJson(response, 400, { error: "Invalid check." });
  const prompt = workflow ? `Return a JSON object with exactly this field: "stepIndices": ${JSON.stringify(guide.steps.map((_, index) => index))}. This is the ordered list of checks for ${device.model}, symptom ${body.symptomId}. Do not add instructions.` : `Current illustrative guide context: ${context}\nUser question: ${question}`;

  const minute = Math.floor(Date.now() / 60000);
  if (budget.minute !== minute) { budget.minute = minute; budget.count = 0; }
  if (budget.active >= 2 || budget.count >= 10) return sendJson(response, 429, { error: "Wick is busy. Try again in a minute." });
  budget.count++; budget.active++;
  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature: 0.2, max_completion_tokens: 600, ...(workflow ? { response_format: { type: "json_object" } } : {}), messages: [
        { role: "system", content: AI_SYSTEM },
        { role: "user", content: prompt }
      ] }), signal: AbortSignal.timeout(30000)
    });
    const payload = await upstream.json().catch(() => ({}));
    const rateHeaders = Object.fromEntries(["retry-after", "x-ratelimit-remaining-requests", "x-ratelimit-remaining-tokens", "x-ratelimit-reset-requests", "x-ratelimit-reset-tokens"].filter((key) => upstream.headers.has(key)).map((key) => [key, upstream.headers.get(key)]));
    if (!upstream.ok) {
      const message = upstream.status === 429 ? "Groq’s free-tier limit was reached. Wait for the reset shown in your Groq Console, or try again later." : upstream.status === 401 ? "Groq rejected this API key. Replace it in .env and restart the server." : "Wick AI is temporarily unavailable. Use the safe checks shown in the guide.";
      return sendJson(response, upstream.status === 429 ? 429 : 502, { error: message, rateLimits: rateHeaders });
    }
    if (workflow) {
      let selection;
      try { selection = JSON.parse(payload.choices?.[0]?.message?.content ?? ""); } catch { return sendJson(response, 502, { error: "Wick could not prepare this check. Use the original guide." }); }
      const expected = guide.steps.map((_, index) => index);
      if (JSON.stringify(selection.stepIndices) !== JSON.stringify(expected)) return sendJson(response, 502, { error: "Wick returned an invalid guide." });
      return sendJson(response, 200, { steps: guide.steps, model, source: "catalog", rateLimits: rateHeaders });
    }
    return sendJson(response, 200, { answer: payload.choices?.[0]?.message?.content ?? "I couldn’t prepare an answer just now. Please use the guide steps." , model, rateLimits: rateHeaders });
  } catch {
    return sendJson(response, 502, { error: "Could not reach Groq. Check your connection and try again." });
  } finally { budget.active--; }
}

const server = createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  } catch {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }
  if (pathname === "/healthz" && ["GET", "HEAD"].includes(request.method)) {
    response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    response.end(request.method === "HEAD" ? undefined : JSON.stringify({ status: "ok", service: "wickworks" }));
    return;
  }
  if (pathname.startsWith("/api/")) {
    const origin = request.headers.origin;
    const allowed = new Set((process.env.ALLOWED_ORIGINS ?? '').split(',').map(value=>value.trim()).filter(Boolean));
    if (origin && ![`http://${request.headers.host}`, `https://${request.headers.host}`].includes(origin) && !allowed.has(origin)) return sendJson(response,403,{error:"Origin not allowed."});
    if (origin) { response.setHeader("Access-Control-Allow-Origin",origin); response.setHeader("Vary","Origin"); }
    if (request.method === "OPTIONS") {
      response.writeHead(204,{"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600"}); response.end(); return;
    }

    await handleApi(request, response, pathname);
    return;
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" });
    response.end("Method not allowed");
    return;
  }
  const frontendFiles = new Set(["/index.html", "/app.js", "/api-client.js", "/runtime-config.js", "/styles.css", "/sw.js", "/manifest.json"]);
  const sharedFiles = new Set(["/shared/catalog.js", "/shared/safety.js", "/shared/repair-case.js"]);
  const isAsset = /^\/assets\/[a-zA-Z0-9_-]+\.(svg|png|jpg|jpeg|webp)$/.test(pathname);
  if (!(pathname === "/" || frontendFiles.has(pathname) || sharedFiles.has(pathname) || isAsset)) {
    response.writeHead(404); response.end("Not found"); return;
  }
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const base = pathname.startsWith("/shared/") ? sharedRoot : frontendRoot;
  const relativePath = pathname.startsWith("/shared/") ? pathname.slice("/shared/".length) : requestedPath.replace(/^\//, "");
  const target = resolve(base, relativePath);
  if (target !== base && !target.startsWith(`${base}${sep}`)) {
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Forbidden");
    return;
  }
  try {
    const body = await readFile(target);
    response.writeHead(200, {
      "Content-Type": contentTypes[extname(target)] ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": "no-cache"
    });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`WickWorks is running at http://localhost:${server.address().port}`);
});


// Render sends SIGTERM before replacing an instance. Let active requests finish.
let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close(() => process.exit(0));
  server.closeIdleConnections();
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
