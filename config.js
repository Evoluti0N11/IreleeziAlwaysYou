/*
  EASY CONTENT UPDATE
  Update LAST_UPDATED and SOURCES_REVIEWED when the public page or source facts change.
  Edit catalog cards, privacy notes, and releases here. Use official links; keep claims scoped to the named product/plan.
  This file contains no API keys. Do not add secrets to a public repository.
*/
window.FYA_CONFIG = {
  lastUpdated: "24 December 2026",
  lastUpdatedISO: "2026-12-24",
  sourcesReviewed: "24 December 2026",
  categories: [
    { id: "documents", label: "Create a PDF or document", short: "PDF / DOC", fit: "file work", format: "PDF or an editable document" },
    { id: "writing", label: "Write or improve text", short: "Aa", fit: "writing", format: "a clear, edited draft" },
    { id: "research", label: "Research or compare", short: "WEB", fit: "research", format: "a sourced comparison or summary" },
    { id: "coding", label: "Build or fix code", short: "{ }", fit: "code", format: "a proposed code change or explanation" },
    { id: "data", label: "Work with data", short: "123", fit: "data analysis", format: "a checked table, calculation, or chart" },
    { id: "visual", label: "Make visual ideas", short: "IMG", fit: "visual work", format: "a visual concept or image prompt" },
    { id: "learning", label: "Learn or understand", short: "WHY", fit: "learning", format: "a clear explanation with examples" },
    { id: "japanese", label: "Japanese-language work", short: "日本", fit: "Japanese-language work", format: "natural Japanese business writing" }
  ],
  budgetChoices: [
    { id: "free", label: "Free / included first" },
    { id: "subscription", label: "Use a subscription I already have" },
    { id: "api", label: "Pay-per-use / developer use is okay" }
  ],
  accessChoices: [
    { id: "chat", label: "A regular chat app" },
    { id: "api", label: "An API / developer workflow is okay" }
  ],
  privacyChoices: [
    { id: "public", label: "Public or made-up example" },
    { id: "internal", label: "Internal, not highly sensitive" },
    { id: "sensitive", label: "Confidential or regulated" }
  ],
  tools: [
    {
      id: "sakana-chat",
      provider: "Sakana AI",
      product: "Sakana Chat",
      model: "Sakana Fugu and Sakana Namazu (choose in the app; exact version can change)",
      interface: "chat",
      tags: ["documents", "writing", "research", "data", "coding", "learning", "japanese"],
      fit: { documents: 5, writing: 3, research: 4, data: 4, coding: 4, visual: 2, learning: 3, japanese: 4 },
      freeTry: true,
      freeTier: false,
      fileInput: true,
      fileOutput: true,
      japaneseSpecialist: false,
      officialFileNote: "Sakana says Sakana Chat can read PDF/Office attachments and generate downloadable artifacts. Its examples include HTML, Word, and slides—not a guaranteed PDF export for every prompt. The model and the app’s code/file tools work together.",
      budgetNote: "Sakana Chat lets people try Sakana models without setting up an API. That is different from the Namazu API, which is pay-per-use, or a paid API subscription. Check current Chat access and limits in the app.",
      privacyNote: "Sakana Chat’s consumer privacy terms are separate from the API terms. Review the training setting, retention, and any model/provider routing before sharing sensitive material.",
      description: "A chat workspace with model choice, document attachments, code execution, and downloadable artifacts. Namazu is tuned for Japanese business language; Fugu is positioned for complex, multi-step work.",
      modelFor: { documents: "Choose Fugu for complex multi-step work or Namazu for Japanese documents; confirm the current chat model label", writing: "Namazu for Japanese business writing; otherwise compare Fugu with a general chat model", research: "Sakana Fugu for multi-step research; check tools and current version", data: "Sakana Fugu with the chat’s code tools", coding: "Sakana Fugu; Sakana Code is the separate developer workbench", learning: "Compare the current Fugu and Namazu options on a short sample", japanese: "Sakana Namazu" },
      link: "https://chat.sakana.ai/",
      source: "Sakana Chat: attachments and generated files",
      sourceLink: "https://sakana.ai/chat-update/",
      evidence: "Official product update, 13 Aug 2026"
    },
    {
      id: "chatgpt",
      provider: "OpenAI",
      product: "ChatGPT",
      model: "Use the current default or model picker for your plan",
      interface: "chat",
      tags: ["documents", "writing", "research", "data", "coding", "visual", "learning"],
      fit: { documents: 4, writing: 4, research: 4, data: 4, coding: 4, visual: 4, learning: 4, japanese: 3 },
      freeTry: false,
      freeTier: true,
      fileInput: true,
      fileOutput: true,
      japaneseSpecialist: false,
      officialFileNote: "File upload, tools, model access, and output formats depend on the account, plan, and current product features. Verify the file menu before relying on a PDF export.",
      budgetNote: "A free plan is available with changing limits. Subscriptions and API use are separate; API billing is by usage.",
      privacyNote: "On personal plans, model-improvement sharing can be disabled in Data Controls. That does not delete saved chats. Temporary Chat has separate retention rules.",
      description: "A broad everyday assistant to try for drafting, questions, file work, and general tasks. Start with the default before paying for a higher tier.",
      modelFor: { documents: "Current model picker; verify file tools on your plan", writing: "Current default model", research: "Current model with search if available", data: "Current model with data tools if available", coding: "Current coding-capable option in your account", visual: "Current image tools in your account", learning: "Current default model", japanese: "Current default model; compare Japanese output" },
      link: "https://chatgpt.com/",
      source: "OpenAI: ChatGPT data controls",
      sourceLink: "https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt",
      evidence: "Official help page; settings depend on account and workspace"
    },
    {
      id: "claude",
      provider: "Anthropic",
      product: "Claude",
      model: "Sonnet 5.6 is the Free-plan default in the 21 Dec 2026 announcement; confirm access",
      interface: "chat",
      tags: ["documents", "writing", "research", "data", "coding", "learning", "japanese"],
      fit: { documents: 4, writing: 5, research: 4, data: 4, coding: 5, visual: 3, learning: 4, japanese: 3 },
      freeTry: false,
      freeTier: true,
      fileInput: true,
      fileOutput: true,
      japaneseSpecialist: false,
      officialFileNote: "Claude’s available file, artifact, and export features depend on product, plan, and region. Check the live app before promising a specific PDF output.",
      budgetNote: "A free plan is available with usage limits. Consumer subscriptions and the Claude API are billed separately.",
      privacyNote: "Consumer data-use settings and commercial/API terms differ. Incognito chats are not used for model improvement per Anthropic; safety review and feedback have separate handling.",
      description: "Worth comparing for writing, long documents, analysis, and coding. Use a small safe sample and judge the result against your requirements.",
      modelFor: { documents: "Sonnet 5.6 where available; confirm file/export options", writing: "Sonnet 5.6 on Free per release note; confirm current picker", research: "Current model with search if available", data: "Current model with analysis tools if available", coding: "Sonnet 5.6 or another option shown in your plan", visual: "Check current vision/artifact tools", learning: "Current default model", japanese: "Compare a short sample for natural Japanese" },
      link: "https://claude.ai/",
      source: "Anthropic: model release",
      sourceLink: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
      evidence: "Official announcement, 21 Dec 2026"
    },
    {
      id: "gemini",
      provider: "Google",
      product: "Gemini app",
      model: "Use automatic model selection; model access depends on plan and region",
      interface: "chat",
      tags: ["documents", "writing", "research", "data", "coding", "visual", "learning", "japanese"],
      fit: { documents: 3, writing: 3, research: 5, data: 4, coding: 4, visual: 5, learning: 4, japanese: 3 },
      freeTry: false,
      freeTier: true,
      fileInput: true,
      fileOutput: true,
      japaneseSpecialist: false,
      officialFileNote: "File and export features vary by Gemini app, AI Studio, API, and plan. Verify the exact product surface and available output before starting.",
      budgetNote: "A free route and paid Google AI plans exist; feature access and pricing vary by country and account. Developer API billing is separate.",
      privacyNote: "Gemini Apps history and training settings are not the same as API terms or other Google services. Some app interactions may be reviewed; check connected-app permissions too.",
      description: "A useful option when your work already uses Google services or needs the app’s current search and multimodal tools. Check which Gemini product you are opening.",
      modelFor: { documents: "Current auto-selected model; verify file/export options", writing: "Current auto-selected model", research: "Current model with Google Search grounding if available", data: "Current model with analysis tools if available", coding: "Current model/tool access depends on plan", visual: "Current multimodal option in your account", learning: "Current auto-selected model", japanese: "Compare a short Japanese sample" },
      link: "https://gemini.google.com/",
      source: "Google: Gemini Apps Privacy Hub",
      sourceLink: "https://support.google.com/gemini/answer/13594961?hl=en",
      evidence: "Official privacy hub; updated 14 Dec 2026"
    },
    {
      id: "fugu-api",
      provider: "Sakana AI · API",
      product: "Fugu Max v2.0 API",
      model: "Orchestration model; developer workflow, not an everyday chat app",
      interface: "api",
      tags: ["documents", "research", "data", "coding", "learning"],
      fit: { documents: 4, writing: 2, research: 5, data: 4, coding: 5, visual: 1, learning: 2, japanese: 2 },
      freeTry: false,
      freeTier: false,
      fileInput: true,
      fileOutput: true,
      japaneseSpecialist: false,
      officialFileNote: "Sakana Code is a separate workbench that can process reference files and generate reports. API-only use needs a tool or application around the model to create/export files.",
      budgetNote: "Published rate at review: $1.00 / 1M input tokens, $4.50 / 1M output tokens, $0.10 / 1M cached input tokens. Search/fetch tools may add per-call cost. API prices can change.",
      privacyNote: "Fugu can orchestrate multiple model providers. Check the current provider/model pool, data handling terms, and any enterprise configuration before sending confidential data.",
      description: "A developer-oriented option for multi-step tasks where a tool can call an API and manage files. Not the simplest choice for a first-time chat user.",
      modelFor: { documents: "Fugu Max v2.0 API through a file-capable app or Sakana Code", writing: "Usually start with a chat app", research: "Fugu Max v2.0 API for an automated workflow", data: "Fugu Max v2.0 API with code/file tools", coding: "Fugu Max v2.0; consider Sakana Code as the workbench", visual: "Use a visual/image tool rather than a text API", learning: "Start with a chat app", japanese: "Consider Namazu API for Japanese-specific work" },
      link: "https://console.sakana.ai/pricing",
      source: "Sakana AI: Fugu Max v2 pricing",
      sourceLink: "https://console.sakana.ai/pricing",
      evidence: "Official rate card checked 24 Dec 2026"
    },
    {
      id: "namazu-api",
      provider: "Sakana AI · API",
      product: "Sakana Namazu API",
      model: "Japanese-specialized model; metered API use",
      interface: "api",
      tags: ["documents", "writing", "research", "data", "japanese"],
      fit: { documents: 4, writing: 4, research: 3, data: 3, coding: 2, visual: 1, learning: 2, japanese: 6 },
      freeTry: false,
      freeTier: false,
      fileInput: true,
      fileOutput: true,
      japaneseSpecialist: true,
      officialFileNote: "Sakana’s API docs list PDF, spreadsheet, and document input. Code-interpreter output can be downloadable; the API requires integration and does not itself guarantee a particular export format.",
      budgetNote: "Published API rate at review: $1.90 / 1M input tokens, $6.00 / 1M output tokens, and $0.30 / 1M cached input tokens. Search and code execution are billed separately. This is not a free API.",
      privacyNote: "API terms and consumer Sakana Chat privacy terms are separate. Confirm current model/provider handling, region availability, and retention before sending files.",
      description: "A specialist worth considering for Japanese-language and Japanese-business work. It is not a general synonym for Sakana Chat’s free-to-try web interface.",
      modelFor: { documents: "Namazu API for Japanese materials; use a file-capable client", writing: "Namazu API for Japanese business writing", research: "Namazu API for Japanese context if API use is acceptable", data: "Namazu API with code-interpreter integration", coding: "Not the first pick unless Japanese context matters", visual: "Use a visual/image tool", learning: "Usually start with a chat app", japanese: "Sakana Namazu v1.0" },
      link: "https://sakana.ai/namazu/",
      source: "Sakana AI: Namazu pricing and model details",
      sourceLink: "https://sakana.ai/namazu/",
      evidence: "Official API product page; pay-as-you-go"
    }
  ],
  privacy: [
    {
      provider: "OpenAI / ChatGPT personal plans",
      subtitle: "Model improvement, chat history, and temporary chats are separate controls.",
      text: "OpenAI says sharing for model improvement is on by default on personal Free, Plus, and Pro workspaces, and can be turned off in Data Controls. Turning it off does not erase saved chats. Temporary Chats are not used to improve models while temporary, but a copy may be retained for up to 30 days for safety. Business, Enterprise, and Edu workspaces have different defaults and controls.",
      links: [{ label: "Data controls", url: "https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt" }, { label: "Temporary Chat", url: "https://help.openai.com/en/articles/8914046-temporary-chat-in-chatgpt" }]
    },
    {
      provider: "Anthropic / Claude consumer plans",
      subtitle: "Consumer Claude and commercial/API services follow different terms.",
      text: "Anthropic says consumer chats may be used to improve Claude if you allow it, if a conversation is flagged for safety review, or if you explicitly opt in. Incognito chats are excluded from model improvement. Feedback can involve the related conversation and has separate retention. Check the exact account’s privacy controls; do not assume the API policy applies to Claude Free or Pro.",
      links: [{ label: "How consumer data is used", url: "https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training" }, { label: "Claude plan details", url: "https://claude.com/pricing" }]
    },
    {
      provider: "Google / Gemini Apps",
      subtitle: "History off does not mean zero retention or zero review.",
      text: "Google’s Gemini Apps Privacy Hub says some conversations may be reviewed by trained human reviewers. History settings affect training and retention, but even when history is off, Google says chats may be held for around two months to respond and protect the service; reviewed chats may be retained for up to three years. Connected Google services have their own settings and data flows. Gemini API terms are separate from the consumer app.",
      links: [{ label: "Gemini Apps Privacy Hub", url: "https://support.google.com/gemini/answer/13594961?hl=en" }, { label: "Gemini API terms", url: "https://aistudio.google.com/docs/terms" }]
    },
    {
      provider: "Sakana AI / Sakana Chat and API",
      subtitle: "Consumer app, Namazu API, and Fugu routing are not interchangeable privacy settings.",
      text: "Sakana’s policy lists prompts, uploaded content, outputs, feedback, usage/session data, and technical data among possible service data. It may disclose data to model providers/aggregators and infrastructure vendors; some processing may be outside your country. The exact learning use and retention can depend on service-specific terms. Fugu may route work through multiple models. Check the active product, setting, provider pool, retention, and region before sharing sensitive files.",
      links: [{ label: "Sakana Chat privacy policy", url: "https://chat.sakana.ai/privacy" }, { label: "Sakana model/API details", url: "https://console.sakana.ai/models?model=fugu" }, { label: "Sakana Namazu API", url: "https://sakana.ai/namazu/" }]
    }
  ],
  releases: [
    {
      date: "21 Dec 2026",
      provider: "Anthropic",
      title: "Claude Opus 5.6 and Sonnet 5.6",
      note: "Anthropic announced the two models for coding, analysis, and design, and says Sonnet 5.6 became the Free-plan default. Availability and limits still depend on the account and product.",
      url: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
      linkLabel: "Official announcement"
    },
    {
      date: "18 Dec 2026",
      provider: "Google DeepMind",
      title: "Gemini Helium",
      note: "Google introduced Helium for speed and high-volume work. Google describes its benchmarks and cost claims; check which Gemini app, API, or plan actually exposes it to your account.",
      url: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/",
      linkLabel: "Official announcement"
    },
    {
      date: "15 Dec 2026",
      provider: "Sakana AI",
      title: "Fugu Max v2.0 and Sakana Code",
      note: "Sakana announced an updated orchestration model and a separate extensible workbench. Its release describes file-based reports; API rates and tool use should be checked before a workflow is automated.",
      url: "https://sakana.ai/sakana-code-release/",
      linkLabel: "Official announcement"
    },
    {
      date: "13 Aug 2026",
      provider: "Sakana AI",
      title: "Sakana Chat adds file and output workflows",
      note: "Sakana says the chat supports document attachments, code execution, and downloadable generated artifacts. The product notes mention HTML, Word, and slides, so verify PDF export separately.",
      url: "https://sakana.ai/chat-update/",
      linkLabel: "Official product notes"
    }
  ]
};