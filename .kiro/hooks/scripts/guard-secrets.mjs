// PreToolUse guard: block agent writes to .env files (except .env.example).
// Reads the hook event JSON on stdin. Exit 2 = block (reason on stderr). Exit 0 = allow.
import { basename } from "node:path";

const SECRET_FILE = /^\.env(\..+)?$/;
const PATH_KEY = /path|file|target|destination/i;

function collectPaths(value, key = "", out = []) {
  if (typeof value === "string") {
    if (PATH_KEY.test(key)) out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectPaths(item, key, out);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) collectPaths(v, k, out);
  }
  return out;
}

let raw = "";
for await (const chunk of process.stdin) raw += chunk;

let event;
try { event = JSON.parse(raw || "{}"); } catch { process.exit(0); }

const blocked = collectPaths(event?.tool_input ?? {}).filter((p) => {
  const name = basename(String(p).trim());
  return SECRET_FILE.test(name) && name !== ".env.example";
});

if (blocked.length) {
  process.stderr.write(`Blocked: ${blocked.join(", ")} holds secrets. Edit it manually; agents may only change .env.example.\n`);
  process.exit(2);
}
process.exit(0);
