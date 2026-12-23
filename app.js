(() => {
  "use strict";
  const C = window.FYA_CONFIG;
  if (!C) return;
  const state = { task: null, budget: "free", access: "chat", privacy: "public", needsFile: false, lastRequest: null, installPrompt: null };
  const byId = (id) => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  };
  const safeLink = (label, url, className) => {
    const a = el("a", className || "", label);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  };
  const setText = (selector, text) => document.querySelectorAll(selector).forEach((node) => { node.textContent = text; });
  setText("[data-last-updated]", C.lastUpdated);
  document.querySelectorAll("[data-last-updated]").forEach((node) => {
    if (node.tagName.toLowerCase() === "time") node.dateTime = C.lastUpdatedISO;
  });

  function renderTaskChoices() {
    const grid = byId("task-grid");
    C.categories.forEach((cat) => {
      const button = el("button", "task-choice");
      button.type = "button";
      button.dataset.task = cat.id;
      button.setAttribute("aria-pressed", "false");
      button.appendChild(el("span", "task-symbol", cat.short));
      button.appendChild(el("span", "task-name", cat.label));
      button.addEventListener("click", () => {
        state.task = cat.id;
        if (cat.id === "documents") { state.needsFile = true; byId("needs-file").checked = true; }
        grid.querySelectorAll(".task-choice").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      });
      grid.appendChild(button);
    });
  }
  function makeRadios(containerId, name, choices, defaultValue, onChange) {
    const container = byId(containerId);
    choices.forEach((choice) => {
      const label = el("label", "choice-chip");
      const input = document.createElement("input");
      input.type = "radio"; input.name = name; input.value = choice.id;
      input.checked = choice.id === defaultValue;
      input.addEventListener("change", () => { if (input.checked) onChange(choice.id); });
      label.append(input, el("span", "", choice.label));
      container.appendChild(label);
    });
  }
  function renderControls() {
    makeRadios("budget-options", "budget", C.budgetChoices, state.budget, (v) => { state.budget = v; });
    makeRadios("access-options", "access", C.accessChoices, state.access, (v) => { state.access = v; if (v === "api" && state.budget === "free") { state.budget = "api"; document.querySelector('input[name="budget"][value="api"]').checked = true; } });
    makeRadios("privacy-options", "privacy", C.privacyChoices, state.privacy, (v) => { state.privacy = v; });
    byId("needs-file").addEventListener("change", (event) => { state.needsFile = event.target.checked; });
  }

  const TASK_RULES = [
    ["japanese", /[\u3040-\u30ff\u4e00-\u9faf]|\b(japanese|keigo|nihongo)\b/i],
    ["coding", /\b(code|coding|debug|bug|website|web page|html|css|javascript|python|script|app|software|program|repository|repo|api)\b/i],
    ["data", /\b(data|spreadsheet|excel|csv|table|chart|graph|numbers|dataset|formula|dashboard)\b/i],
    ["visual", /\b(image|illustration|logo|visual|poster|photo|graphic|draw|picture|design concept)\b/i],
    ["research", /\b(research|compare|comparison|source|citation|cite|evidence|latest|current|fact.?check|investigate|find out)\b/i],
    ["documents", /\b(pdf|document|report|meeting notes|brief|handout|proposal|resume|cv|slides|presentation|worksheet|file|form)\b/i],
    ["writing", /\b(write|writing|rewrite|edit|email|letter|story|article|draft|proofread|tone|copy)\b/i],
    ["learning", /\b(explain|learn|understand|teach|study|lesson|beginner|quiz|practice|why does)\b/i]
  ];
  const SENSITIVE_RULE = /\b(confidential|sensitive|private|patient|medical|health record|financial record|payroll|passport|password|secret|client names?|customer data|personal data|account number|internal only)\b/i;
  const OUTPUT_RULES = [
    ["PDF", /\bpdf\b/i], ["DOCX or editable document", /\b(docx|word document|editable document)\b/i],
    ["slides", /\b(slides|presentation|powerpoint|deck)\b/i], ["spreadsheet or table", /\b(spreadsheet|excel|csv|table)\b/i],
    ["code", /\b(code|script|website|web page|app)\b/i], ["image or visual", /\b(image|illustration|logo|poster|visual)\b/i]
  ];
  function detectTask(text) {
    let best = { id: "learning", hits: 0 };
    TASK_RULES.forEach(([id, re]) => {
      const matches = text.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"));
      const hits = matches ? matches.length : 0;
      if (hits > best.hits) best = { id, hits };
    });
    return best.hits ? best.id : "learning";
  }
  function detectOutput(text, task) {
    for (const [label, re] of OUTPUT_RULES) if (re.test(text)) return label;
    const cat = C.categories.find((x) => x.id === task);
    return cat ? cat.format : "a useful, clearly structured answer";
  }
  function detectLanguage(text) {
    return /[\u3040-\u30ff\u4e00-\u9faf]/.test(text) ? "Japanese" : "not specified";
  }
  function detectComplexity(text) {
    const count = (text.match(/\b(then|after that|from .* to|end.to.end|step by step|multi.step|workflow|several|multiple|complete|automate|automatically)\b/gi) || []).length;
    return count >= 2 ? "multi-step" : count === 1 ? "some steps" : "one main task";
  }
  function missingDetails(text, audience, constraints, task) {
    const gaps = [];
    if (!audience.trim() && !/\b(for|audience|reader|customer|team|student|client|myself|me)\b/i.test(text)) gaps.push("who will read or use the result");
    if (!/\b(two pages|one page|\d+\s*(page|word|bullet|minute|slide)|short|brief|long|length|format|pdf|docx|slides|table|chart|email|list)\b/i.test(text)) gaps.push("the output format or length");
    if (!/\b(plain language|formal|friendly|professional|warm|concise|tone|style|voice)\b/i.test(text)) gaps.push("the tone or reading level");
    if ((task === "research" || /\b(facts?|research|latest|current|compare)\b/i.test(text)) && !/\b(cite|citations?|sources?|links?|evidence|verify|official)\b/i.test(text)) gaps.push("how sources or factual claims should be checked");
    if (!constraints.trim() && !/\b(must|must not|avoid|include|exclude|keep|don't|do not|preserve|deadline|due)\b/i.test(text)) gaps.push("any must-keep details or boundaries");
    return gaps;
  }
  function getCategory(id) { return C.categories.find((cat) => cat.id === id) || C.categories[0]; }
  function matchTools(request) {
    if (request.privacy === "sensitive") return [];
    const pool = C.tools.filter((tool) => tool.interface === request.access);
    return pool.map((tool) => {
      let score = (tool.fit[request.task] || 1) * 3;
      const reasons = [];
      if ((tool.fit[request.task] || 0) >= 4) reasons.push("strong task fit in this guide’s editorial map");
      if (request.needsFile && tool.fileInput && tool.fileOutput) { score += 3; reasons.push("a file-capable workflow is documented"); }
      if (request.budget === "free") {
        if (tool.freeTier) { score += 2; reasons.push("a free app route exists, with plan limits"); }
        if (tool.freeTry) { score += 2; reasons.push("the web chat can be tried without API setup"); }
        if (tool.interface === "api") score -= 1;
      }
      if (request.budget === "subscription" && tool.interface === "chat") { score += 1; reasons.push("you can check whether your existing plan includes it"); }
      if (request.budget === "api" && tool.interface === "api") { score += 2; reasons.push("you said pay-per-use/API is acceptable"); }
      if (request.language === "Japanese" && tool.japaneseSpecialist) { score += 12; reasons.push("the model is specifically positioned for Japanese-language work"); }
      if (request.task === "japanese" && tool.id === "sakana-chat") { score += 6; reasons.push("Sakana Chat offers Namazu, a Japanese-specialized model"); }
      if (request.task === "documents" && tool.id === "sakana-chat") { score += 2; reasons.push("Sakana Chat documents PDF/Office inputs and generated downloadable artifacts"); }
      if (request.complexity === "multi-step" && (tool.id === "sakana-chat" || tool.id === "fugu-api")) { score += 2; reasons.push("the product is positioned for multi-step or orchestration work"); }
      if (request.output === "PDF" && tool.id === "sakana-chat") { score += 1; reasons.push("the web app documents PDF input and file workflows; export must be checked"); }
      return { tool, score, reasons };
    }).sort((a, b) => b.score - a.score);
  }
  function selectedModel(tool, request) {
    if (tool.id === "sakana-chat") {
      if (request.task === "japanese" || request.language === "Japanese") return "Sakana Namazu — Japanese-specialized";
      if (request.complexity === "multi-step" || ["documents", "data", "coding", "research"].includes(request.task)) return "Sakana Fugu — check the current model/version in the chat picker";
      return "Choose Fugu Max or Namazu in the current model picker";
    }
    return (tool.modelFor && tool.modelFor[request.task]) || tool.model;
  }
  function formatBudget(tool) {
    if (tool.id === "fugu-api" || tool.id === "namazu-api") return tool.budgetNote;
    return tool.budgetNote;
  }
  function makeSafetyNotice(level) {
    if (level === "sensitive") return "No one-click provider recommendation for confidential or regulated input. Use your organisation-approved tool, or describe the task without the sensitive details.";
    if (level === "internal") return "Check your organisation’s policy and the exact account’s data settings before uploading internal files.";
    return "Try with a made-up or non-sensitive sample first. When you open a provider, that provider’s own terms apply.";
  }
  function showMatch(target, request, mode) {
    const ranked = matchTools(request);
    const root = byId(target);
    root.replaceChildren();
    if (request.privacy === "sensitive") {
      const box = el("div", "sensitive-result");
      box.appendChild(el("span", "result-label", "DATA CHECK FIRST"));
      box.appendChild(el("h3", "match-title", "Use only a service approved for this data."));
      box.appendChild(el("p", "match-description", makeSafetyNotice(request.privacy)));
      const list = el("ul", "match-reason");
      ["Remove names, identifiers, and private source material from your brief.", "For an approved product, verify the contract, region, retention, access, and any model-routing terms.", "This guide does not certify any provider as suitable for regulated data."].forEach((item) => list.appendChild(el("li", "", item)));
      box.appendChild(list);
      root.appendChild(box);
      return null;
    }
    if (!ranked.length) {
      root.appendChild(el("p", "match-description", "No matching route is available for those choices. Try a chat-app route or update your access preference."));
      return null;
    }
    const primary = ranked[0];
    const tool = primary.tool;
    const card = el("div", "match-card");
    const head = el("div", "match-head");
    const info = el("div", "");
    info.appendChild(el("p", "match-provider", tool.provider + " · " + tool.product));
    const matchTitle = el("h3", "match-title", mode === "deep" ? "Best starting point for this brief" : "A good first tool to try");
    if (mode === "quick") matchTitle.id = "quick-result-title";
    info.appendChild(matchTitle);
    info.appendChild(el("span", "model-suggestion", selectedModel(tool, request)));
    head.appendChild(info);
    head.appendChild(el("span", "match-badge", request.access === "api" ? "API / DEVELOPER ROUTE" : request.budget === "free" ? "FREE-FIRST SHORTLIST" : "TASK-LED MATCH"));
    card.appendChild(head);
    card.appendChild(el("p", "match-description", tool.description));
    const why = el("ul", "match-reason");
    const reasons = primary.reasons.slice(0, 3);
    if (!reasons.length) reasons.push("this option matches the selected task and access type");
    reasons.forEach((reason) => why.appendChild(el("li", "", reason)));
    card.appendChild(why);
    card.appendChild(el("p", "match-caution", formatBudget(tool)));
    if (request.needsFile) {
      const warn = el("p", "match-warning", tool.officialFileNote || "Confirm that this product and plan can create and export the required file type before relying on it.");
      card.appendChild(warn);
    }
    if (request.privacy === "internal") card.appendChild(el("p", "match-warning", makeSafetyNotice("internal")));
    const actions = el("div", "match-links");
    actions.appendChild(safeLink("Open " + tool.product + " ↗", tool.link));
    actions.appendChild(safeLink("Check source ↗", tool.sourceLink, "secondary-link"));
    card.appendChild(actions);
    const alternatives = ranked.slice(1, 3);
    if (alternatives.length) {
      const altWrap = el("div", "alt-matches");
      altWrap.appendChild(el("h4", "", "Other routes to compare"));
      alternatives.forEach(({ tool: alt }) => {
        const row = el("div", "alt-match");
        row.appendChild(el("span", "", alt.provider + " · " + alt.product));
        row.appendChild(el("span", "", selectedModel(alt, request)));
        altWrap.appendChild(row);
      });
      card.appendChild(altWrap);
    }
    root.appendChild(card);
    return tool;
  }
  function buildRequest(task, text, audience, constraints) {
    const language = detectLanguage(text);
    const complexity = detectComplexity(text);
    return {
      task,
      text,
      audience: audience || "",
      constraints: constraints || "",
      output: detectOutput(text, task),
      language,
      complexity,
      privacy: state.privacy,
      budget: state.budget,
      access: state.access,
      needsFile: state.needsFile || task === "documents" || /\b(create|make|export|download|generate)\b/i.test(text) && /\b(pdf|docx|file|document|slides|presentation)\b/i.test(text)
    };
  }
  function buildPrompt(request) {
    const roleMap = {
      documents: "document and file assistant", writing: "writing and editing assistant", research: "research assistant",
      coding: "software assistant", data: "data analysis assistant", visual: "visual concept assistant",
      learning: "patient tutor", japanese: "Japanese-language business writing assistant"
    };
    const role = roleMap[request.task] || "practical project assistant";
    const audience = request.audience.trim() || "Ask who will read or use the result if that would change the answer.";
    const constraints = request.constraints.trim() || "Ask about must-keep details, boundaries, and tone if they are important.";
    const sourceRule = request.task === "research" ? "Use reliable, current sources when needed. Link or name the sources for factual claims; separate evidence from interpretation." : "Do not invent facts, quotes, data, or sources. Mark assumptions and uncertainty.";
    const fileRule = request.needsFile ? "Create the requested file format if this app supports it. If it cannot export that format, say so and provide clean, export-ready content with the simplest next step." : "Return the result in a format I can use directly.";
    return [
      "ROLE\nAct as a " + role + ".",
      "GOAL\n" + request.text.trim(),
      "CONTEXT\nAudience: " + audience + "\nLanguage: " + request.language + "\nWork type: " + getCategory(request.task).fit + ".",
      "DELIVERABLE\nCreate " + request.output + ". " + fileRule,
      "CONSTRAINTS\n" + constraints,
      "WORKING METHOD\nIf a missing detail could change the result, ask up to three focused questions before proceeding. Keep useful details from the source material. Organize the answer for the intended audience.",
      "QUALITY CHECK\n" + sourceRule + " Before finishing, check that the output follows the requested format, covers the goal, and clearly flags anything I should verify."
    ].join("\n\n");
  }
  function analysisSummary(request, tool, gaps, sensitiveFlag) {
    const panel = el("div", "");
    panel.appendChild(el("h4", "", "What I picked up"));
    const summary = el("ul", "");
    summary.appendChild(el("li", "", "Main job: " + getCategory(request.task).fit + "."));
    summary.appendChild(el("li", "", "Likely output: " + request.output + "."));
    summary.appendChild(el("li", "", "Workflow: " + request.complexity + (request.needsFile ? "; file creation is part of the request." : ".")));
    summary.appendChild(el("li", "", "Language: " + request.language + "."));
    panel.appendChild(summary);
    panel.appendChild(el("h4", "", "Details to add if they matter"));
    const gapText = gaps.length ? gaps.map((g) => "Add " + g + ".").join(" ") : "The brief includes useful direction. You can still add examples or boundaries if the first result misses the mark.";
    panel.appendChild(el("p", "", gapText));
    panel.appendChild(el("div", "analysis-rec", ""));
    const rec = panel.querySelector(".analysis-rec");
    rec.appendChild(el("h4", "", "Where to start"));
    if (request.privacy === "sensitive") {
      rec.appendChild(el("p", "analysis-callout", makeSafetyNotice("sensitive")));
    } else if (tool) {
      rec.appendChild(el("p", "", tool.provider + " · " + tool.product + " — " + selectedModel(tool, request) + "."));
      rec.appendChild(el("p", "", tool.budgetNote));
      if (request.needsFile) rec.appendChild(el("p", "analysis-callout", tool.officialFileNote || "Verify file creation and export support for your exact format."));
    }
    if (request.privacy === "internal") rec.appendChild(el("p", "analysis-callout", makeSafetyNotice("internal")));
    if (sensitiveFlag && request.privacy === "public") rec.appendChild(el("p", "analysis-callout", "I spotted words that can indicate sensitive work. This is only a keyword warning; use a made-up brief or change the privacy setting before sharing any source material."));
    return panel;
  }
  function runQuick() {
    if (!state.task) {
      byId("result-state").textContent = "CHOOSE A TASK FIRST";
      byId("task-grid").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const request = buildRequest(state.task, getCategory(state.task).label, "", "");
    state.lastRequest = request;
    byId("result-state").textContent = request.privacy === "sensitive" ? "DATA CHECK FIRST" : "MATCH READY";
    showMatch("quick-result-content", request, "quick");
    byId("quick-result").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function runDeep(event) {
    event.preventDefault();
    const text = byId("deep-brief").value.trim();
    if (!text) { byId("deep-brief").focus(); return; }
    const task = detectTask(text);
    const audience = byId("deep-audience").value.trim();
    const constraints = byId("deep-constraints").value.trim();
    state.budget = byId("deep-budget").value;
    state.access = byId("deep-access").value;
    state.privacy = byId("deep-privacy").value;
    if (state.access === "api" && state.budget === "free") state.budget = "api";
    const request = buildRequest(task, text, audience, constraints);
    const possibleSensitive = SENSITIVE_RULE.test(text);
    const gaps = missingDetails(text, audience, constraints, task);
    const tool = matchTools(request)[0]?.tool || null;
    state.lastRequest = request;
    byId("analysis-summary").replaceChildren(analysisSummary(request, tool, gaps, possibleSensitive));
    byId("generated-prompt").value = buildPrompt(request);
    byId("copy-status").textContent = "The prompt draft is assembled on this page. Edit it before copying.";
    byId("deep-output-title").textContent = request.privacy === "sensitive" ? "Pause before sharing this brief." : "Your work, made clearer.";
    byId("analysis-badge").textContent = request.privacy === "sensitive" ? "PRIVACY CHECK FIRST" : "LOCAL RULES · NO MODEL CALL";
    byId("deep-output").hidden = false;
    byId("deep-output").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  async function copyPrompt() {
    const output = byId("generated-prompt");
    const status = byId("copy-status");
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = "Copied. Paste it into the AI tool you chose.";
    } catch (e) {
      output.focus(); output.select();
      const ok = document.execCommand("copy");
      status.textContent = ok ? "Copied. Paste it into the AI tool you chose." : "Select the text and copy it using your device’s copy command.";
    }
  }
  function renderModels() {
    const grid = byId("model-grid");
    C.tools.forEach((tool) => {
      const card = el("article", "model-card");
      const top = el("div", "model-card-top");
      top.appendChild(el("span", "model-provider", tool.provider));
      top.appendChild(el("span", "model-type", tool.interface === "api" ? "API / PAY PER USE" : "CHAT WORKSPACE"));
      card.appendChild(top);
      card.appendChild(el("h3", "", tool.product));
      card.appendChild(el("p", "model-line", tool.model));
      card.appendChild(el("p", "", tool.description));
      card.appendChild(el("p", "", tool.officialFileNote));
      card.appendChild(el("p", "model-cost", tool.budgetNote));
      const links = el("div", "model-links");
      links.appendChild(safeLink("Open product ↗", tool.link));
      links.appendChild(safeLink("Read source ↗", tool.sourceLink));
      card.appendChild(links);
      grid.appendChild(card);
    });
  }
  function renderPrivacy() {
    const list = byId("privacy-list");
    C.privacy.forEach((item, index) => {
      const details = document.createElement("details");
      details.className = "privacy-entry";
      if (index === 0) details.open = true;
      const summary = document.createElement("summary");
      const title = el("span", "");
      title.appendChild(el("span", "privacy-entry-title", item.provider));
      title.appendChild(el("span", "privacy-entry-subtitle", item.subtitle));
      summary.appendChild(title);
      details.appendChild(summary);
      const body = el("div", "privacy-body");
      body.appendChild(el("p", "", item.text));
      const links = el("div", "privacy-links");
      item.links.forEach((link) => links.appendChild(safeLink(link.label + " ↗", link.url)));
      body.appendChild(links);
      details.appendChild(body);
      list.appendChild(details);
    });
  }
  function renderReleases() {
    const list = byId("release-list");
    C.releases.forEach((item) => {
      const row = el("article", "release-row");
      row.appendChild(el("time", "release-date", item.date));
      row.appendChild(el("div", "release-provider", item.provider));
      const copy = el("div", "release-copy");
      copy.appendChild(el("h3", "", item.title));
      copy.appendChild(el("p", "", item.note));
      row.appendChild(copy);
      row.appendChild(safeLink(item.linkLabel + " ↗", item.url, "release-link"));
      list.appendChild(row);
    });
  }
  function installHandling() {
    const dialog = byId("install-dialog");
    const button = byId("install-button");
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      state.installPrompt = event;
      button.querySelector("span").textContent = "Install app";
    });
    window.addEventListener("appinstalled", () => {
      state.installPrompt = null;
      button.querySelector("span").textContent = "Installed";
    });
    button.addEventListener("click", async () => {
      if (state.installPrompt) {
        state.installPrompt.prompt();
        await state.installPrompt.userChoice;
        state.installPrompt = null;
      } else if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        alert("Publish this site over HTTPS, then use your browser’s Add to Home Screen or Install App option.");
      }
    });
  }
  function menuHandling() {
    const toggle = byId("menu-toggle");
    const nav = byId("site-nav");
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
    });
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
      nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Open navigation");
    }));
  }
  function onlineStatus() {
    const status = byId("offline-status");
    const update = () => { status.textContent = navigator.onLine ? "App shell available offline after first visit" : "Offline · local matcher still works"; };
    window.addEventListener("online", update); window.addEventListener("offline", update); update();
  }
  function registerWorker() {
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
    }
  }

  renderTaskChoices();
  renderControls();
  renderModels();
  renderPrivacy();
  renderReleases();
  byId("quick-submit").addEventListener("click", runQuick);
  byId("deep-form").addEventListener("submit", runDeep);
  byId("copy-prompt").addEventListener("click", copyPrompt);
  installHandling(); menuHandling(); onlineStatus(); registerWorker();
})();