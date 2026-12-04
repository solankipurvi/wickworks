import { apiRequest } from "./api-client.js";
import {encodeCase, decodeCase} from "./shared/repair-case.js";
import { APPLIANCES, findAppliance, findDevice, getGuide, getSymptoms, getSymptom } from "./shared/catalog.js";

const STORAGE_KEY = "fixit-seance-repair-log-v1";
const safetyStops = new Set();
const MANUALS_KEY = "fixit-seance-manual-links-v1";
const state = {
  applianceId: null,
  device: null,
  symptomId: null,
  guideOutcome: "In progress",
  checkedSteps: {},
  automation: { running: false, paused: false, index: 0, timer: null },
  photoUrl: null,
  identitySource: "Model picker",
  plans: readStorage(STORAGE_KEY, []),
  manualLinks: readStorage(MANUALS_KEY, {})
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const modelInput = $("#model-input");
const identifyButton = $("#identify-button");
const continueButton = $("#continue-button");
const modelResult = $("#model-result");
const uploadInput = $("#label-photo");
const toastRegion = $("#toast-region");

function readStorage(key, fallback) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "null");
    if (Array.isArray(fallback)) return Array.isArray(stored) ? stored.filter((plan) => plan && typeof plan.id === "string" && Array.isArray(plan.checks)) : fallback;
    return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : fallback;
  } catch {
    return fallback;
  }
}

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    showToast("This browser could not save your changes. Check its storage settings.", "error");
    return false;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), 3600);
}

function setScreen(screenName) {
  observationRequest?.abort();
  if (state.automation.running) stopAutomation("Run stopped.");
  $$(".view").forEach((view) => {
    const active = view.id === `screen-${screenName}`;
    view.classList.toggle("active", active);
    view.hidden = !active;
  });
  $$(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.screen === screenName));
  $("#menu-button").setAttribute("aria-expanded", "false");
  $(".main-nav").classList.remove("menu-open");
  if (screenName === "saved") renderSaved();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setStep(step) {
  observationRequest?.abort();
  if (state.automation.running) stopAutomation("Run stopped because you changed steps.");
  const ids = ["appliance", "device", "symptom", "guide"];
  ids.forEach((id, index) => {
    const panel = $(`#step-${id}`);
    const active = index === step - 1;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
  $("#workflow-title").textContent = ["Choose your appliance", "Choose your model", "Choose the problem", "Work through the checks"][step - 1];
  updateProgressLabel(step);
}

function identifyModel(rawValue, source = "Typed model") {
  state.identitySource = source;
  const device = findDevice(rawValue, state.applianceId);
  if (state.device?.id !== device?.id) { state.guideOutcome = "In progress"; state.symptomId = null; }
  state.device = device;
  continueButton.disabled = !device;
  modelResult.hidden = false;
  modelResult.className = `model-result ${device ? "model-found" : "model-missing"}`;
  modelResult.replaceChildren();

  const icon = document.createElement("span");
  icon.className = "result-icon";
  icon.textContent = device ? "✓" : "!";
  const body = document.createElement("div");
  body.className = "result-copy";
  const title = document.createElement("strong");
  title.textContent = device ? `${device.name} · ${device.model}` : "Not in our demo catalog yet";
  const detail = document.createElement("span");
  detail.textContent = device
    ? `${device.kind} · ${device.specifications.join(" · ")} · Fictional profile`
    : `We won’t guess. Try a ${findAppliance(state.applianceId)?.shortName.toLowerCase()} demo ID, or search for your official manual below.`;
  body.append(title, detail);
  modelResult.append(icon, body);
  if (!device) {
    const manualButton = document.createElement("button");
    manualButton.type = "button";
    manualButton.className = "text-button result-search";
    manualButton.textContent = "Find official manual ↗";
    manualButton.addEventListener("click", () => searchOfficialManual(rawValue));
    modelResult.append(manualButton);
  }
  $("#model-select").value = device?.model ?? "";
  updateProgressLabel(2);
  $("#clear-model").hidden = !rawValue;
}

function updateProgressLabel(step) {
  const displayStep = Math.max(1, Math.min(step, 4));
  $(".step-indicator").setAttribute("aria-label", `Step ${displayStep} of 4`);
  $(".step-current").textContent = `0${displayStep}`;
  $("#progress-bar").style.width = `${displayStep * 25}%`;
}

function activeGuideKey() {
  return `${state.device?.id}:${state.symptomId}`;
}

function setBotMessage(message, status = "in-progress") {
  $("#bot-message").textContent = message;
  $("#repair-bot").dataset.status = status;
}

function selectAppliance(applianceId) {
  const appliance = findAppliance(applianceId);
  if (!appliance) return;
  state.applianceId = appliance.id;
  state.device = null;
  state.symptomId = null;
  state.guideOutcome = "In progress";
  state.checkedSteps = {};
  $("#continue-appliance-button").disabled = false;
  $("#continue-button").disabled = true;
  modelInput.value = "";
  modelResult.hidden = true;
  $("#clear-model").hidden = true;
  $("#support-badge-icon").textContent = appliance.icon;
  $("#support-badge-title").textContent = "YOUR APPLIANCE";
  $("#support-badge-name").textContent = appliance.name;
  $("#support-badge-detail").textContent = appliance.description;
  $("#hero-appliance-image").src = appliance.image;
  $("#model-step-description").textContent = `Look for a rating label on your ${appliance.shortName.toLowerCase()}.`;
  modelInput.placeholder = `e.g. ${appliance.models[0]}`;
  $("#demo-label-card").hidden = appliance.id !== "coffee-maker";
  $$(".appliance-option").forEach((button) => {
    const selected = button.dataset.appliance === appliance.id;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  const select = $("#model-select");
  select.replaceChildren(new Option("Select a model", ""));
  appliance.models.forEach((model) => {
    const profile = findDevice(model, appliance.id);
    select.append(new Option(`${model} — ${profile.kind}`, model));
  });
  renderModelHints();
}

function renderModelHints() {
  const hint = $("#model-hint");
  hint.replaceChildren();
  const appliance = findAppliance(state.applianceId);
  if (!appliance) {
    hint.textContent = "Choose an appliance type first.";
    return;
  }
  hint.append(document.createTextNode("Fictional demo model IDs: "));
  appliance.models.forEach((model, index) => {
    const button = document.createElement("button");
    button.className = "text-button";
    button.type = "button";
    button.dataset.demoModel = model;
    button.textContent = model;
    button.addEventListener("click", () => startDemoModel(model));
    hint.append(button);
    if (index < appliance.models.length - 1) {
      hint.append(document.createTextNode(", "));
    }
  });
  hint.append(document.createTextNode(". These are examples, not real product identifiers."));
}

function renderSymptoms() {
  const grid = $("#symptom-grid");
  grid.replaceChildren();
  getSymptoms(state.applianceId).forEach((symptom) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `symptom-option${state.symptomId === symptom.id ? " selected" : ""}`;
    button.setAttribute("aria-pressed", String(state.symptomId === symptom.id));
    button.innerHTML = `<span class="symptom-icon" aria-hidden="true">${escapeHtml(symptom.icon)}</span><span class="symptom-copy"><strong>${escapeHtml(symptom.title)}</strong><small>${escapeHtml(symptom.description)}</small></span><span class="radio-dot" aria-hidden="true"></span>`;
    button.addEventListener("click", () => {
      if (state.symptomId !== symptom.id) state.guideOutcome = "In progress";
      state.symptomId = symptom.id;
      $$(".symptom-option", grid).forEach((option) => {
        const selected = option === button;
        option.classList.toggle("selected", selected);
        option.setAttribute("aria-pressed", String(selected));
      });
      $("#show-guide-button").disabled = false;
    });
    grid.append(button);
  });
}

function renderGuide() {
  $("#completion-actions").hidden = true;
  $("#observation-result").textContent = "Describe what you notice to get help choosing the next safe step.";
  if (state.guideOutcome === "Needs a technician") safetyStops.add(activeGuideKey());
  const guide = getGuide(state.applianceId, state.symptomId);
  $("#guide-title").textContent = guide.title;
  $("#guide-subtitle").textContent = `${state.device.name} · ${state.device.model} · ${guide.intro}`;
  $("#safety-banner").querySelector("p").textContent = guide.stop;
  const steps = $("#diagnosis-steps");
  steps.replaceChildren();
  const guideKey = activeGuideKey();
  const checkedSteps = state.checkedSteps[guideKey] ?? [];
  guide.steps.forEach((step, index) => {
    const article = document.createElement("article");
    article.className = "diagnosis-step";
    article.innerHTML = `
      <button class="diagnosis-step-toggle" type="button" aria-expanded="${index === 0}">
        <span class="diagnosis-step-number">0${index + 1}</span>
        <span class="diagnosis-step-heading"><strong>${escapeHtml(step.title)}</strong><small>${escapeHtml(step.check)}</small></span>
        <span class="step-chevron" aria-hidden="true">⌄</span>
      </button>
      <div class="diagnosis-step-detail"${index === 0 ? "" : " hidden"}>
        <p>${escapeHtml(step.detail)}</p>
        <span class="step-source">${escapeHtml(step.source)}</span>
        <button type="button" class="button button-secondary step-explain">Explain this check</button>
        <p class="step-explanation" aria-live="polite" hidden></p>
        <label class="step-check"><input type="checkbox" data-step-index="${index}"${checkedSteps.includes(index) ? " checked" : ""}><span class="check-action-label">Done — next check</span><span class="check-action-icon" aria-hidden="true">→</span></label>
      </div>`;
    const toggle = $(".diagnosis-step-toggle", article);
    const detail = $(".diagnosis-step-detail", article);
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      detail.hidden = expanded;
      article.classList.toggle("expanded", !expanded);
    });
    $(".step-explain", article).addEventListener("click", () => explainWorkflowStep(article, index));
    const check = $(".step-check input", article);
    check.addEventListener("change", () => {
      const current = new Set(state.checkedSteps[guideKey] ?? []);
      if (check.checked) current.add(index);
      else current.delete(index);
      state.checkedSteps[guideKey] = [...current];
      renderCaseEvidence();
      const count = current.size;
      $("#completion-actions").hidden = count !== guide.steps.length;
      setBotMessage(
        count === guide.steps.length
          ? `Nice work — you’ve checked all ${guide.steps.length} steps. Tell me whether the issue is fixed or it’s safer to stop.`
          : `Good progress — ${count} of ${guide.steps.length} checks done. Take the next step only if it still feels safe.`
      );
    });
    article.classList.toggle("expanded", index === 0);
    steps.append(article);
  });
  syncAutomationUi();
  setBotMessage(
    state.guideOutcome === "Fixed"
      ? "You marked this fixed. Save the outcome to your repair log; if it returns, stop and check the official manual."
      : state.guideOutcome === "Needs a technician"
        ? "You chose to stop. Leave the appliance off and get qualified help; save this outcome in your repair log."
        : `I’ll guide you through ${state.device.name} one low-risk check at a time. I don’t connect to or control the appliance.`
  );
  const guidePanel = $("#step-guide");
  const references = $("#source-panel").parentElement;
  if (!$(".workflow-tools", guidePanel)) {
    guidePanel.insertBefore($("#repair-bot"), references);
    guidePanel.insertBefore($(".wick-ai-panel").parentElement, references);
  }
  if (!$(".workflow-tools", guidePanel)) {
    const tools = document.createElement("aside");
    tools.className = "workflow-tools";
    tools.setAttribute("aria-label", "Wick and repair tools");
    guidePanel.append(tools);
    [$("#case-evidence"), $(".observation-panel"), $(".automation-panel"), $("#repair-bot"), $(".wick-ai-panel").parentElement, references, $(".repair-finder")].forEach((item) => tools.append(item));
  }
  renderSourcePanel();
  loadWickModels();
  renderCaseEvidence();
  updateProgressLabel(4);
}

async function loadWickModels() {
  const select = $("#wick-model");
  try {
    const response = await apiRequest("models", { cache: "no-store" });
    const data = await response.json();
    select.replaceChildren();
    if (!data.configured || !data.models?.length) {
      const option = document.createElement("option");
      option.textContent = data.configured ? "Local guide helper · Groq unavailable" : "Local guide helper · no API key";
      option.value = "local-helper";
      select.append(option);
      $("#wick-ai-submit").disabled = false;
      return;
    }
    data.models.forEach((model) => {
      const option = document.createElement("option");
      option.value = model.id;
      option.textContent = model.id;
      select.append(option);
    });
    $("#wick-ai-submit").disabled = false;
  } catch {
    select.replaceChildren(new Option("Local guide helper · offline", "local-helper"));
    $("#wick-ai-submit").disabled = false;
  }
}

function localWickExplanation(question, guide) {
  const checks = guide.steps;
  const ignored = new Set(["what", "does", "this", "listed", "check", "mean", "explain", "step", "steps", "tell", "about", "please"]);
  const terms = question.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2 && !ignored.has(word));
  const ranked = checks.map((step) => ({ step, score: terms.filter((term) => `${step.title} ${step.check} ${step.detail}`.toLowerCase().includes(term)).length }))
    .sort((a, b) => b.score - a.score);
  const selected = ranked[0]?.score ? [ranked[0].step] : checks;
  const explanation = selected.map((step) => `• ${step.title}: ${step.detail}`).join("\n");
  return `Here are the relevant checks from this demo guide:\n\n${explanation}\n\nFollow only the listed check if it feels safe. Stop if you notice a hazard or are unsure; seek qualified help. `;
}

async function askWick(event) {
  event.preventDefault();
  const question = $("#wick-ai-question").value.trim();
  const answer = $("#wick-ai-answer");
  const submit = $("#wick-ai-submit");
  if (!question || !state.device || !state.symptomId) return;
  const guide = getGuide(state.applianceId, state.symptomId);
  if ($("#wick-model").value === "local-helper") {
    answer.hidden = false;
    answer.removeAttribute("data-error");
    answer.textContent = localWickExplanation(question, guide);
    return;
  }
  answer.hidden = false;
  answer.removeAttribute("data-error");
  answer.textContent = "Looking at your question…";
  submit.disabled = true;
  try {
    const response = await apiRequest("ask-wick", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: $("#wick-model").value, question, deviceModel: state.device.model, applianceId: state.applianceId, symptomId: state.symptomId })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Wick AI is unavailable.");
    answer.textContent = `${data.answer}\n\nCheck your appliance’s official manual before acting.`;
  } catch (error) {
    answer.dataset.error = "true";
    answer.textContent = `${error.message} The existing safe guide remains available.`;
  } finally {
    submit.disabled = false;
  }
}

const preparedGuides = new Map();
async function prepareWorkflowGuide(signal) {
  const key = activeGuideKey();
  if (preparedGuides.has(key)) return preparedGuides.get(key);
  const pending = Promise.resolve({ steps: getGuide(state.applianceId, state.symptomId).steps, source: "catalog" });
  preparedGuides.set(key, pending);
  try { return await pending; }
  catch (error) { preparedGuides.delete(key); throw error; }
}

async function explainWorkflowStep(row, index) {
  const output = $(".step-explanation", row);
  const button = $(".step-explain", row);
  if (button.disabled || output.dataset.complete) return;
  const guide = getGuide(state.applianceId, state.symptomId);
  const step = guide.steps[index];
  if (!step || state.guideOutcome === "Needs a technician") return;
  const controller = new AbortController();
  workflowRequests.add(controller);
  output.hidden = false;
  button.disabled = true;
  output.dataset.phase = "loading";
  output.setAttribute("aria-busy", "true");
  output.textContent = preparedGuides.has(activeGuideKey()) ? "Opening your prepared check…" : "Loading your saved checks…";
  const checkbox = $(".step-check input", row);
  checkbox.disabled = true;
  try {
    const data = await prepareWorkflowGuide(controller.signal);
    const preparedStep = data.steps[index];
    if (controller.signal.aborted || !row.isConnected) return;
    output.dataset.phase = "typing";
    output.textContent = "";
    const message = `${preparedStep.check}\n\n${preparedStep.detail}`;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) output.textContent = message;
    else for (let count = 0; count < message.length; count += 5) {
      if (controller.signal.aborted || !row.isConnected) return;
      output.textContent = message.slice(0, count + 5);
      await new Promise((resolve) => setTimeout(resolve, 22));
    }
    output.dataset.phase = "ready";
    output.dataset.complete = "true";
  } catch {
    if (controller.signal.aborted) { output.hidden = true; return; }
    output.dataset.phase = "error";
    output.textContent = `Wick is unavailable. Use this saved check:\n\n${step.detail}`;
  } finally {
    output.setAttribute("aria-busy", "false");
    checkbox.disabled = false;
    workflowRequests.delete(controller);
    button.disabled = false;
  }
}

const workflowRequests = new Set();

function syncAutomationUi() {
  const { running, paused } = state.automation;
  $("#step-guide").classList.toggle("focused-run", running);
  $("#automation-start").hidden = running;
  $("#automation-start").disabled = state.guideOutcome === "Needs a technician" || safetyStops.has(activeGuideKey());
  $("#automation-pause").hidden = !running;
  $("#automation-stop").hidden = !running;
  $("#automation-pause").textContent = paused ? "Resume" : "Pause";
}

function stopAutomation(message = "Guided run stopped. Your checklist is saved as you confirm each check.") {
  workflowRequests.forEach((controller) => controller.abort());
  workflowRequests.clear();
  $$(".diagnosis-step").forEach((row) => { row.classList.remove("automation-current"); $(".step-check input", row).onchange = null; });
  window.clearTimeout(state.automation.timer);
  state.automation.running = false;
  state.automation.paused = false;
  syncAutomationUi();
  $("#automation-status").textContent = message;
}

function runAutomationStep() {
  if (!state.automation.running || state.automation.paused) return;
  const guide = getGuide(state.applianceId, state.symptomId);
  const index = state.automation.index;
  if (index >= guide.steps.length) {
    $("#completion-actions").hidden = false;
    stopAutomation("Guided run complete. Wick recorded the checks you confirmed. Tell Wick whether the issue is fixed or stop for help.");
    return;
  }
  const row = $$(".diagnosis-step")[index];
  if (!row) return stopAutomation("Could not find the next check. Stop here and use the checklist manually.");
  $$(".diagnosis-step").forEach((other) => {
    if (other === row) return;
    $(".diagnosis-step-toggle", other).setAttribute("aria-expanded", "false");
    $(".diagnosis-step-detail", other).hidden = true;
    other.classList.remove("expanded", "automation-current");
    other.classList.remove("current-check");
  });
  const toggle = $(".diagnosis-step-toggle", row);
  const detail = $(".diagnosis-step-detail", row);
  toggle.setAttribute("aria-expanded", "true");
  detail.hidden = false;
  row.classList.add("expanded", "automation-current", "current-check");
  row.scrollIntoView({ behavior: "smooth", block: "nearest" });
  $("#automation-status").textContent = `Check ${index + 1} of ${guide.steps.length}: ${guide.steps[index].title}. Follow the instruction, then confirm below to continue.`;
  const checkbox = $(".step-check input", row);
  if (checkbox.checked) {
    state.automation.index += 1;
    state.automation.timer = window.setTimeout(runAutomationStep, 350);
    return;
  }
  explainWorkflowStep(row, index);
  checkbox.focus({ preventScroll: true });
  checkbox.onchange = function confirmed() {
    checkbox.onchange = null;
    if (!state.automation.running || state.automation.paused) return;
    row.classList.remove("automation-current");
    if (!checkbox.checked) {
      stopAutomation("Check left unconfirmed. Run paused so you can decide what feels safe.");
      return;
    }
    state.automation.index += 1;
    state.automation.timer = window.setTimeout(runAutomationStep, 500);
  };
}

function startAutomation() {
  if (!state.device || !state.symptomId || state.guideOutcome === "Needs a technician" || safetyStops.has(activeGuideKey())) return;
  state.automation.index = 0;
  state.automation.running = true;
  state.automation.paused = false;
  syncAutomationUi();
  $("#automation-status").textContent = "Guided run started. Wick will wait for your confirmation at every check.";
  runAutomationStep();
}

function renderSourcePanel() {
  const panel = $("#source-panel");
  panel.replaceChildren();
  const heading = document.createElement("div");
  heading.className = "source-heading";
  heading.innerHTML = '<span class="source-mark">↗</span><div><strong>Check your official manual</strong><small>These demo steps are illustrative, not manufacturer instructions.</small></div>';
  const actions = document.createElement("div");
  actions.className = "source-actions";
  const search = document.createElement("a");
  search.className = "button button-source";
  search.target = "_blank";
  search.rel = "noopener noreferrer";
  search.href = manualSearchUrl(state.device.model, state.applianceId);
  search.textContent = "Search manufacturer support ↗";
  actions.append(search);

  const savedLink = state.manualLinks[state.device.id];
  if (savedLink) {
    const link = document.createElement("a");
    link.className = "manual-saved-link";
    link.href = savedLink;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Open saved manual link ↗";
    actions.append(link);
  }

  const addManual = document.createElement("details");
  addManual.className = "manual-link-form";
  addManual.innerHTML = '<summary>Add a verified manual link</summary><form><label class="sr-only" for="manual-link-input">Official HTTPS manual URL</label><input id="manual-link-input" type="url" required inputmode="url" placeholder="https://manufacturer.example/manual"><button class="button button-secondary" type="submit">Save link</button></form><small>Only save a link you have checked. The link stays in this browser.</small>';
  $("form", addManual).addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#manual-link-input", addManual);
    let url;
    try { url = new URL(input.value); } catch { showToast("Enter a valid HTTPS manual link.", "error"); return; }
    if (url.protocol !== "https:") {
      showToast("For safety, manual links must use HTTPS.", "error");
      return;
    }
    state.manualLinks[state.device.id] = url.href;
    if (persist(MANUALS_KEY, state.manualLinks)) {
      showToast("Manual link saved on this device.");
      renderSourcePanel();
    }
  });
  panel.append(heading, actions, addManual);
}

function manualSearchUrl(model, applianceId = state.applianceId) {
  const appliance = findAppliance(applianceId);
  return `https://www.google.com/search?q=${encodeURIComponent(`${model} ${appliance?.name ?? "appliance"} official manual manufacturer support`)}`;
}

function searchOfficialManual(model) {
  const query = String(model ?? "").trim();
  if (!query) {
    showToast("Enter a model number first.", "error");
    return;
  }
  window.open(manualSearchUrl(query), "_blank", "noopener,noreferrer");
}

function createPlan() {
  if (!state.device || !state.symptomId) return null;
  const symptom = getSymptom(state.applianceId, state.symptomId);
  const guideKey = activeGuideKey();
  return {
    id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    deviceId: state.device.id,
    applianceId: state.applianceId,
    applianceName: findAppliance(state.applianceId)?.name,
    icon: state.device.icon,
    model: state.device.model,
    deviceName: state.device.name,
    symptomId: symptom.id,
    symptomTitle: symptom.title,
    createdAt: new Date().toISOString(),
    checks: getGuide(state.applianceId, state.symptomId).steps.map((step, index) => ({
      title: step.title,
      checked: (state.checkedSteps[guideKey] ?? []).includes(index)
    })),
    identitySource: state.identitySource,
    observations: observations.filter((item) => item.key === activeGuideKey()),
    manualLink: state.manualLinks[state.device.id] ?? null,
    outcome: state.guideOutcome
  };
}

function savePlan() {
  const plan = createPlan();
  if (!plan) {
    showToast("Choose an appliance, identify a demo model, and select a symptom first.", "error");
    return;
  }
  const existingIndex = state.plans.findIndex((existing) => existing.deviceId === plan.deviceId && existing.symptomId === plan.symptomId && existing.outcome === "In progress");
  if (existingIndex >= 0) {
    const previous = state.plans[existingIndex];
    plan.id = previous.id;
    state.plans[existingIndex] = plan;
    if (!persist(STORAGE_KEY, state.plans)) { state.plans[existingIndex] = previous; return; }
    renderLogSummary(); setScreen("saved"); showToast("Repair case updated."); return;
  }
  state.plans.unshift(plan);
  if (!persist(STORAGE_KEY, state.plans)) {
    state.plans.shift();
    return;
  }
  renderLogSummary();
  showToast("Your guide is saved in this browser.");
  setScreen("saved");
}

function renderLogSummary() {
  const count = state.plans.length;
  $("#saved-count").textContent = String(count);
  $("#mini-log-count").textContent = String(count);
  $("#mini-log-empty").hidden = count > 0;
  const list = $("#mini-log-list");
  list.replaceChildren();
  state.plans.slice(0, 2).forEach((plan) => {
    const row = document.createElement("div");
    row.className = "mini-log-row";
    row.innerHTML = `<span class="mini-log-icon">${escapeHtml(plan.icon ?? "✳")}</span><span><strong>${escapeHtml(plan.deviceName)}</strong><small>${escapeHtml(plan.symptomTitle)}</small></span>`;
    list.append(row);
  });
}

function renderSaved() {
  const container = $("#saved-list");
  container.replaceChildren();
  $("#saved-empty").hidden = state.plans.length > 0;
  state.plans.forEach((plan) => {
    const article = document.createElement("article");
    article.className = "saved-plan";
    const date = new Date(plan.createdAt);
    const displayDate = Number.isNaN(date.valueOf()) ? "Saved earlier" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
    const checks = plan.checks.map((check, index) => `
      <label class="saved-check${check.checked ? " checked" : ""}">
        <input type="checkbox" data-plan-id="${escapeHtml(plan.id)}" data-check-index="${index}"${check.checked ? " checked" : ""}>
        <span>${escapeHtml(check.title)}</span>
      </label>`).join("");
    article.innerHTML = `
      <div class="saved-plan-top"><div><span class="saved-plan-model">${escapeHtml(plan.model)}</span><span class="saved-plan-date">${escapeHtml(displayDate)}</span></div><button class="delete-plan" type="button" data-delete-plan="${escapeHtml(plan.id)}" aria-label="Delete saved plan">×</button></div>
      <div class="saved-plan-title"><span class="saved-device-icon">${escapeHtml(plan.icon ?? "✳")}</span><div><h2>${escapeHtml(plan.deviceName)}</h2><p>${escapeHtml(plan.symptomTitle)} · ${escapeHtml(plan.applianceName ?? "Appliance")}</p></div></div>
      <div class="saved-checks">${checks}</div>
      <div class="saved-plan-bottom"><label for="outcome-${escapeHtml(plan.id)}">Progress</label><select id="outcome-${escapeHtml(plan.id)}" data-outcome-plan="${escapeHtml(plan.id)}"><option${plan.outcome === "In progress" ? " selected" : ""}>In progress</option><option${plan.outcome === "Fixed" ? " selected" : ""}>Fixed</option><option${plan.outcome === "Needs a technician" ? " selected" : ""}>Needs a technician</option></select></div>`;
    const reopen = document.createElement("button");
    reopen.type = "button";
    reopen.className = "button button-secondary reopen-workflow";
    reopen.textContent = "Open workflow";
    reopen.addEventListener("click", () => {
      selectAppliance(plan.applianceId);
      modelInput.value = plan.model;
      identifyModel(plan.model);
      if (!state.device) { showToast("This model is no longer available.", "error"); return; }
      state.symptomId = plan.symptomId;
      state.guideOutcome = plan.outcome;
      state.identitySource = plan.identitySource ?? "Saved model";
      const key = activeGuideKey();
      for (let i=observations.length-1;i>=0;i--) if (observations[i].key===key) observations.splice(i,1);
      (plan.observations??[]).forEach((note)=>observations.push({...note,key}));
      state.checkedSteps[activeGuideKey()] = plan.checks.flatMap((check, index) => check.checked ? [index] : []);
      setScreen("diagnose");
      renderGuide();
      setStep(4);
    });
    const exportButton = document.createElement("button");
    exportButton.type = "button"; exportButton.className = "button button-quiet";
    exportButton.textContent = "Download summary";
    exportButton.addEventListener("click", () => exportRepairSummary(plan));
    const packetButton = document.createElement("button");
    packetButton.type="button"; packetButton.className="button button-quiet"; packetButton.textContent="Export repair case";
    packetButton.addEventListener("click",()=>downloadCase(plan));
    article.append(reopen, exportButton, packetButton);
    container.append(article);
  });
  container.querySelectorAll("[data-delete-plan]").forEach((button) => button.addEventListener("click", () => {
    state.plans = state.plans.filter((plan) => plan.id !== button.dataset.deletePlan);
    persist(STORAGE_KEY, state.plans);
    renderSaved();
    renderLogSummary();
    showToast("Repair guide removed from this device.");
  }));
  container.querySelectorAll("[data-outcome-plan]").forEach((select) => select.addEventListener("change", () => {
    const plan = state.plans.find((item) => item.id === select.dataset.outcomePlan);
    if (!plan) return;
    plan.outcome = select.value;
    persist(STORAGE_KEY, state.plans);
    showToast("Progress updated.");
  }));
  container.querySelectorAll("[data-plan-id]").forEach((checkbox) => checkbox.addEventListener("change", () => {
    const plan = state.plans.find((item) => item.id === checkbox.dataset.planId);
    const check = plan?.checks[Number(checkbox.dataset.checkIndex)];
    if (!check) return;
    check.checked = checkbox.checked;
    persist(STORAGE_KEY, state.plans);
    checkbox.closest(".saved-check").classList.toggle("checked", checkbox.checked);
  }));
}


function setRepairSearch() {
  const location = $("#repair-location").value.trim();
  if (!location) {
    $("#repair-location").focus();
    showToast("Enter a city or postal code to find repair resources.", "error");
    return;
  }
  const query = encodeURIComponent(`repair cafe appliance repair ${location}`);
  window.open(`https://www.openstreetmap.org/search?query=${query}`, "_blank", "noopener,noreferrer");
}

async function loadOcrLibrary() {
  if (window.Tesseract) return window.Tesseract;
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load the optional OCR engine."));
    document.head.append(script);
  });
  if (!window.Tesseract) throw new Error("OCR engine did not initialize.");
  return window.Tesseract;
}

async function scanLabel(file) {
  if (!file || !file.type.startsWith("image/")) {
    showToast("Choose an image file of the model label.", "error");
    return;
  }
  if (state.photoUrl) URL.revokeObjectURL(state.photoUrl);
  state.photoUrl = URL.createObjectURL(file);
  const uploadTitle = $("#upload-title");
  const uploadSubtitle = $("#upload-subtitle");
  const uploadAction = $("#upload-action");
  uploadTitle.textContent = file.name;
  uploadSubtitle.textContent = "Preparing a private, in-browser scan…";
  uploadAction.textContent = "Reading…";
  $("#upload-zone").classList.add("scanning");
  try {
    const tesseract = await loadOcrLibrary();
    const worker = await tesseract.createWorker("eng");
    let result;
    try {
      result = await worker.recognize(file);
    } finally {
      await worker.terminate();
    }
    const text = result.data.text ?? "";
    const modelMatch = text.match(/\b[A-Z]{0,3}[\s-]*\d{2,5}[A-Z0-9-]*\b/i);
    if (modelMatch) {
      const match = modelMatch[0].trim();
      modelInput.value = match;
      identifyModel(match, "Browser label scan · user confirmation required");
      uploadSubtitle.textContent = `Found label text “${match}”. Check the model number before continuing.`;
      showToast("Label scanned. Please verify the model number.");
    } else {
      uploadSubtitle.textContent = "No model number detected. Type it in above; the photo stays on this device.";
      showToast("No model number found. Try a clearer photo or type it in.", "error");
    }
  } catch (error) {
    uploadSubtitle.textContent = "Could not scan this image. You can still type the model number above.";
    showToast(error.message || "Label scan failed. Please type the model number.", "error");
  } finally {
    $("#upload-zone").classList.remove("scanning");
    uploadAction.textContent = "Choose another ↗";
  }
}

async function scanDemoLabel() {
  const button = $("#try-demo-label");
  button.disabled = true;
  try {
    const response = await fetch("./assets/demo-model-label.png");
    if (!response.ok) throw new Error("Could not load the sample label image.");
    const image = await response.blob();
    const file = new File([image], "fix-it-seance-demo-label.png", { type: image.type || "image/png" });
    await scanLabel(file);
  } catch (error) {
    showToast(error.message || "Could not open the sample label.", "error");
  } finally {
    button.disabled = false;
  }
}

function startDemoModel(model) {
  modelInput.value = model;
  identifyModel(model);
  modelResult.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

$("#model-select").addEventListener("change", (event) => {
  modelInput.value = event.target.value;
  identifyModel(event.target.value, "Model picker");
});
identifyButton.addEventListener("click", () => identifyModel(modelInput.value));
$("#wick-ai-form").addEventListener("submit", askWick);
modelInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") identifyModel(modelInput.value);
});
modelInput.addEventListener("input", () => {
  $("#clear-model").hidden = !modelInput.value;
  state.device = null;
  continueButton.disabled = true;
  modelResult.hidden = true;
});
$("#clear-model").addEventListener("click", () => {
  modelInput.value = "";
  state.device = null;
  continueButton.disabled = true;
  modelResult.hidden = true;
  $("#clear-model").hidden = true;
  modelInput.focus();
});
$$("[data-appliance]").forEach((button) => button.addEventListener("click", () => selectAppliance(button.dataset.appliance)));
$("#continue-appliance-button").addEventListener("click", () => {
  if (!state.applianceId) return;
  setStep(2);
});
uploadInput.addEventListener("change", () => scanLabel(uploadInput.files?.[0]));
$("#try-demo-label").addEventListener("click", scanDemoLabel);
$("#back-to-appliance-button").addEventListener("click", () => setStep(1));
continueButton.addEventListener("click", () => {
  if (!state.device) return;
  state.symptomId = null;
  state.guideOutcome = "In progress";
  $("#show-guide-button").disabled = true;
  $("#selected-device-label").textContent = `${state.device.name} · ${state.device.model} · Choose the closest match.`;
  renderSymptoms();
  setStep(3);
  window.scrollTo({ top: $("#workflow-title").getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
});
$("#back-to-device").addEventListener("click", () => { setStep(2); });
$("#show-guide-button").addEventListener("click", () => {
  renderGuide();
  setStep(4);
  startAutomation();
});
$("#back-to-symptom").addEventListener("click", () => {
  setStep(3);
  renderSymptoms();
  if (state.symptomId) {
    const index = getSymptoms(state.applianceId).findIndex((symptom) => symptom.id === state.symptomId);
    const option = $$(".symptom-option")[index];
    if (option) {
      option.classList.add("selected");
      option.setAttribute("aria-pressed", "true");
    }
    $("#show-guide-button").disabled = false;
  }
});
$("#bot-fixed").addEventListener("click", () => {
  if (safetyStops.has(activeGuideKey())) { setBotMessage("A safety concern was recorded. Ask a qualified technician to confirm it is safe before using it again.", "stop"); return; }
  stopAutomation("You marked this fixed. Save your result below.");
  state.guideOutcome = "Fixed";
  setBotMessage("Great — you marked it fixed. Save this result to your repair log. If the problem returns, stop and check the official manual.", "fixed");
});
$("#bot-still-happening").addEventListener("click", () => {
  if (safetyStops.has(activeGuideKey())) { setBotMessage("You reported a safety concern. Leave the appliance off and get qualified help.", "stop"); return; }
  state.guideOutcome = "In progress";
  syncAutomationUi();
  setBotMessage("Thanks for checking. Continue one step at a time, and stop if a safety warning appears.", "in-progress");
});
$("#bot-stop").addEventListener("click", () => {
  stopAutomation("Guided run stopped because you marked this unsafe. Leave the appliance off and get qualified help.");
  state.guideOutcome = "Needs a technician";
  safetyStops.add(activeGuideKey());
  syncAutomationUi();
  setBotMessage("Good call stopping. Leave it off, unplug only if safe, and get qualified help. Save this outcome in your repair log.", "stop");
});
$("#save-plan-button").addEventListener("click", savePlan);
$("#automation-start").addEventListener("click", startAutomation);
$("#automation-pause").addEventListener("click", () => {
  if (!state.automation.running) return;
  state.automation.paused = !state.automation.paused;
  if (state.automation.paused) window.clearTimeout(state.automation.timer);
  syncAutomationUi();
  $("#automation-status").textContent = state.automation.paused
    ? "Run paused. Resume when you’re ready, or stop if anything feels unsafe."
    : "Run resumed. Wick is waiting for your confirmation at each check.";
  if (!state.automation.paused) runAutomationStep();
});
$("#automation-stop").addEventListener("click", () => stopAutomation());
$("#find-repair-button").addEventListener("click", setRepairSearch);
$("#repair-location").addEventListener("keydown", (event) => {
  if (event.key === "Enter") setRepairSearch();
});
$$("[data-screen]").forEach((button) => button.addEventListener("click", () => setScreen(button.dataset.screen)));
$("#menu-button").addEventListener("click", () => {
  const open = $(".main-nav").classList.toggle("menu-open");
  $("#menu-button").setAttribute("aria-expanded", String(open));
});



renderLogSummary();

renderModelHints();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {
    showToast("Offline caching could not be enabled in this browser.", "error");
  }));
}



const SUGGESTIONS_KEY = "wickworks-appliance-suggestions-v1";
function getSuggestions() {
  try {
    const entries = JSON.parse(localStorage.getItem(SUGGESTIONS_KEY) ?? "[]");
    return Array.isArray(entries) ? entries.filter((entry) => typeof entry?.appliance === "string" && typeof entry?.detail === "string") : [];
  } catch { return []; }
}
function renderSuggestions() {
  const entries = getSuggestions();
  const list = $("#suggestion-list");
  list.replaceChildren();
  entries.forEach((entry, index) => {
    const row = document.createElement("li");
    const copy = document.createElement("span");
    copy.textContent = `${entry.appliance}: ${entry.detail}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "text-button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove suggestion for ${entry.appliance}`);
    remove.addEventListener("click", () => {
      const remaining = getSuggestions();
      remaining.splice(index, 1);
      if (persist(SUGGESTIONS_KEY, remaining)) renderSuggestions();
    });
    row.append(copy, remove);
    list.append(row);
  });
  $("#export-suggestions").disabled = entries.length === 0;
}
$("#suggestion-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const appliance = $("#suggestion-appliance").value.trim();
  const detail = $("#suggestion-detail").value.trim();
  if (!appliance || !detail) { $("#suggestion-status").textContent = "Enter an appliance name and a short suggestion."; return; }
  const entries = getSuggestions();
  if (entries.length >= 20) { $("#suggestion-status").textContent = "You have 20 saved suggestions. Download or remove some before adding more."; return; }
  entries.push({ appliance: appliance.slice(0,80), detail: detail.slice(0,600), createdAt: new Date().toISOString() });
  if (!persist(SUGGESTIONS_KEY, entries)) return;
  event.target.reset();
  $("#suggestion-status").textContent = "Suggestion saved on this device. Download it when you’re ready to share.";
  renderSuggestions();
});
$("#export-suggestions").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(getSuggestions(), null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "wickworks-appliance-suggestions.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
renderSuggestions();

function returnToAppliances(showSuggestion = false) {
  stopAutomation("Choose an appliance to start again.");
  state.device = null;
  state.symptomId = null;
  state.applianceId = null;
  state.guideOutcome = "In progress";
  state.checkedSteps = {};
  $$(".appliance-option").forEach((button) => { button.classList.remove("selected"); button.setAttribute("aria-pressed", "false"); });
  $("#continue-appliance-button").disabled = true;
  $("#support-badge-name").textContent = "Coffee maker · Table fan · Blender";
  $("#hero-appliance-image").src = APPLIANCES[0].image;
  setScreen("diagnose");
  setStep(1);
  $(".appliance-suggestions").open = showSuggestion;
  if (showSuggestion) $("#suggestion-appliance").focus();
  else $(".appliance-option").focus({ preventScroll: true });
}
$("#new-repair-button").addEventListener("click", () => returnToAppliances());
$("#suggest-next-button").addEventListener("click", () => returnToAppliances(true));


const observations = [];
let observationRequest;
$("#observation-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!state.device || !state.symptomId) return;
  const key = activeGuideKey();
  const question = $("#observation-input").value.trim();
  if (!question) return;
  const result = $("#observation-result");
  const submit = $("#observation-submit");
  observationRequest?.abort();
  const controller = new AbortController(); observationRequest = controller;
  submit.disabled = true; result.dataset.loading = "true";
  result.textContent = "Wick is checking your observation…";
  try {
    const response = await apiRequest("decision", { method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
      body: JSON.stringify({ applianceId:state.applianceId,deviceModel:state.device.model,symptomId:state.symptomId,question,history:observations.filter(note=>note.key===key).slice(-6).map(({question,action})=>({question,action})),completed:state.checkedSteps[key]??[],stopped:state.guideOutcome === "Needs a technician" }) });
    const data = await response.json();
    if (key !== activeGuideKey() || controller.signal.aborted) return;
    if (!response.ok) throw new Error(data.error || "Wick is unavailable.");
    observations.push({key,question,action:data.action,message:data.message,source:data.source,createdAt:new Date().toISOString()});
    renderCaseEvidence();
    result.textContent = `${data.action === "stop" ? "Stop here" : data.action === "clarify" ? "One question first" : "Next approved check"}: ${data.message}`;
    if (data.action === "stop") { $("#bot-stop").click(); }
    else if (data.action === "continue") {
      if (state.guideOutcome === "Needs a technician") return;
      state.automation.running = true; state.automation.paused = false; state.automation.index = data.stepIndex;
      syncAutomationUi(); runAutomationStep();
    } else { state.automation.paused = true; window.clearTimeout(state.automation.timer); syncAutomationUi(); $("#observation-input").focus(); }
  } catch(error) { if (!controller.signal.aborted && key === activeGuideKey()) result.textContent = `${error.message} Do not continue if you are unsure.`; }
  finally { if (observationRequest === controller) { submit.disabled=false; result.dataset.loading="false"; } }
});
function exportRepairSummary(plan) {
  if (!plan) return;
  const notes = plan.observations ?? observations.filter((item) => item.key === `${plan.deviceId}:${plan.symptomId}`);
  const text = ["WickWorks — technician handoff", "Fictional profile; not a diagnosis or manufacturer-verified repair record.",
    `Created: ${plan.createdAt}`, `Appliance: ${plan.applianceName}`, `Model: ${plan.model}`, `Issue: ${plan.symptomTitle}`, `Outcome reported by user: ${plan.outcome}`,
    "", "Checks recorded by user:", ...plan.checks.map((check) => `${check.checked ? "[x]" : "[ ]"} ${check.title}`),
    "", "Observations and recommendations:", ...notes.map((note) => `${note.question} → ${note.action}: ${note.message}`),
    "", `Model identification: ${plan.identitySource ?? "Not recorded"}`, `Manual link (user supplied, not verified by app): ${plan.manualLink ?? "None"}`,
    "", "No internal inspection or physical repair was performed by WickWorks. Confirm the exact model and consult its official manual."].join("\n");
  const url = URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
  const link = document.createElement("a"); link.href=url; link.download=`wickworks-${plan.model}-summary.txt`; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("#export-summary-button").addEventListener("click",()=>exportRepairSummary(createPlan()));


function renderCaseEvidence() {
  if (!state.device) return;
  const notes = observations.filter((note)=>note.key===activeGuideKey());
  $("#case-identity").textContent = `${state.device.model} · ${state.identitySource}`;
  $("#case-progress").textContent = `${(state.checkedSteps[activeGuideKey()]??[]).length} of ${getGuide(state.applianceId,state.symptomId).steps.length} checks recorded on this device`;
  const list=$("#case-events"); list.replaceChildren();
  notes.forEach((note)=>{
    const row=document.createElement("li");
    const source=note.source==='groq'?'Groq + approved catalog':note.source==='safety-rule'?'Local safety rule':note.source==='imported-unverified'?'Imported note · unverified':'Catalog rule';
    row.textContent=`${source} → ${note.action}: ${note.question}`;
    list.append(row);
  });
  $("#case-empty").hidden=notes.length>0;
}
function downloadCase(plan) {
  if(!plan)return;
  const url=URL.createObjectURL(new Blob([encodeCase(plan)],{type:"application/json"}));
  const link=document.createElement("a");link.href=url;link.download=`wickworks-${plan.model}-case.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("#export-case-button").addEventListener("click",()=>downloadCase(createPlan()));
$("#import-case-input").addEventListener("change",async(event)=>{
  const file=event.target.files?.[0];if(!file)return;
  try{
    if(file.size>100000)throw new Error("Choose a case smaller than 100 KB.");
    const plan=decodeCase(await file.text());
    plan.id=crypto.randomUUID();plan.createdAt=new Date().toISOString();plan.applianceName=findAppliance(plan.applianceId).name;
    state.plans.unshift(plan);
    if(!persist(STORAGE_KEY,state.plans)){state.plans.shift();return;}
    renderLogSummary();setScreen("saved");showToast("Case imported as unverified notes. Open it to review.");
  }catch(error){showToast(error.message || "Could not import this case.","error");}
  finally{event.target.value="";}
});
