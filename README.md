# Compass & Ink

A website that understands the job you want to do and points you to the right AI tool, the right plan for your budget, and a better way to ask it.

Built as a static site (HTML, CSS, JavaScript and JSON), so it runs free on GitHub Pages with no server.

## Project structure

```
compass-ink/
├── index.html            Page layout and the five tabs
├── assets/
│   ├── style.css         Look and feel (colours at the top)
│   └── app.js            Advisor logic and rendering (no need to edit for content)
└── data/
    └── models.json       ALL the content: tools, scores, prices, privacy, news, lessons
```

## Run it on your computer

Browsers block loading the data file when you double-click `index.html`, so run a small local server:

```bash
cd compass-ink
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## Publish on GitHub Pages

1. Create a new repository on GitHub, for example `compass-ink`. Set it to **Public** (GitHub Pages is free for public repos).
2. Upload the contents of the `compass-ink` folder (drag and drop on the repository page works) and commit.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. After a minute your site is live at `https://YOUR-USERNAME.github.io/compass-ink/`.

## Editing without coding

Almost everything is in `data/models.json`. On GitHub, open that file and click the pencil icon. Then:

| I want to... | Where | What to do |
|---|---|---|
| Update a price or limit | `models` → the tool | Change `price_note` |
| Change what a tool is good at | `models` → the tool | Edit `best_for`, `strengths`, `watch_out` |
| Re-score a tool | `models` → `scores` | Numbers 0 to 5 per task type (0 = poor, 5 = excellent) |
| Mark a tool as checked | `models` → the tool | Set `"verified": true` |
| Add a new tool | `models` | Copy an existing block, give it a new `id`, fill the fields |
| Change privacy info | `models` → `privacy` | Set `level` (0 to 5) and `notes` |
| Add news | `news` | Copy a block, change `date`, `tag`, `title`, `text` |
| Add or change a lesson | `lessons` | Copy a block, change `title`, `paragraphs`, `try` |
| Change a prompt template | `categories` → `template` | Use `{task}` where the visitor's text goes, and `[brackets]` for things they should fill in |
| Add a new task type | `categories` | Add an entry with `id`, `label`, `short`, `keywords`, `template`, `why`, then add a score for it in each model |

Commit the change and the site updates in about a minute.

### Score guide

- `5` = best in class for that task
- `4` = very good
- `3` = adequate
- `2` = weak
- `1` = poor, avoid for that task

### Adding a model: template

```json
{
  "id": "unique-short-id",
  "name": "Public name",
  "provider": "Company",
  "tier": "free | low | mid | high",
  "verified": false,
  "best_for": "One plain sentence.",
  "why_pick": "Two or three plain sentences explaining when to choose it.",
  "strengths": ["...", "..."],
  "watch_out": ["...", "..."],
  "privacy": { "level": 3, "notes": "Plain-language summary of the data policy." },
  "price_note": "Short price summary. Check the official site.",
  "url": "https://official-site.example",
  "scores": { "writing": 3, "code": 3, "research": 3, "documents": 3, "images": 3, "analysis": 3, "learning": 3, "brainstorm": 3, "conversation": 3 }
}
```

The `scores` object must contain all nine categories: `writing`, `code`, `research`, `documents`, `images`, `analysis`, `learning`, `brainstorm`, `conversation`.

## Important: check the facts before publishing

- Model names, prices, usage limits and privacy terms change often. The entries marked `"verified": false` (ChatGPT, Gemini, Perplexity, Mistral, DeepSeek and the two Sakana AI entries) still need to be checked against each company's official page.
- The two Sakana AI entries (Namazu and Fugu Max 2.0) are placeholders. Confirm their names, availability, capabilities and terms before publishing.
- The example news items are marked `"example": true`. Replace or delete them.
- Review the privacy notes against each company's current policy. They are a summary, not legal advice.

## How the advisor decides

1. It reads the description and matches keywords to nine task types (writing, code, research, documents, images, data, learning, ideas, everyday advice).
2. It adds weight for the extra answers: "needs latest information", uploaded files.
3. It filters tools by the budget chosen.
4. For confidential material, it keeps only tools with privacy level 4 or higher.
5. It scores each tool against the detected task types and picks the best match, the cheapest tool that is nearly as good, and two alternatives.
6. It shows a stronger version of the visitor's prompt, built from the matching template.

Everything runs in the visitor's browser. Their text is never sent anywhere, and the site uses no cookies or tracking.

## Roadmap (see CONCEPT.md)

- Phase 2: a real AI router, so the visitor's request is understood in full sentences, not only by keywords.
- Phase 3: a scheduled GitHub Action that reads AI company blogs and proposes news items for you to approve.
