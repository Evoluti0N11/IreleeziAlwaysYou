# Compass & Ink

Tell us the job. We point you to the right AI tool, the right plan for your budget, a better prompt, and the privacy facts you need.

A static website: HTML, CSS, JavaScript and one JSON data file. It runs free on GitHub Pages, needs no server, and never sends what visitors type anywhere.

## What the site does

| Tab | What it is for |
|---|---|
| **Pick** → Quick | Tap a task such as "Write a PDF", "Create a picture" or "Edit a video". You are sent to the best tool for it, with a runner-up and a ready prompt. |
| **Pick** → Deep | Describe the idea in detail. The site compares the tools, shows a chart of which is best for which part, explains why the second choice is a good backup, and writes the prompt. |
| **Tools** | Every tool in plain words, with scores per task, privacy level, and the date it was last checked. Filter by type. |
| **Learn** | Eleven lessons on how AI models are trained, tokens, context windows, knowledge cutoffs, hallucinations, specialist tools, plans and prompts. |
| **Privacy** | Six golden rules, and for each tool: whether it trains on your data, where it is processed, how long it is kept, and which data types are OK. Every claim is cited to an official source. |
| **Updates** | Last-checked dates, what is currently known for each tool, and news. |

## Project structure

```
compass-ink/
├── index.html          Layout: five tabs, mobile bottom bar
├── assets/
│   ├── style.css       Design system (colours at the top of the file)
│   └── app.js          Routing, scoring, charts, prompt writer. Rarely needs editing.
└── data/
    └── models.json     ALL the content: tools, scores, privacy, sources, lessons, news
```

## Run it on your computer

Browsers block loading `models.json` if you double-click `index.html`. Use a local server:

```bash
cd compass-ink
python -m http.server 8000
```

Open http://localhost:8000 and test on your phone by opening your computer's address on the same Wi-Fi (for example http://192.168.1.20:8000).

## Publish on GitHub Pages

1. Create a repository, for example `compass-ink`, set to **Public**.
2. Upload the files inside the `compass-ink` folder (drag and drop works) and commit.
3. Open **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. The site is live at `https://YOUR-USERNAME.github.io/compass-ink/` after about a minute.

## Editing without coding

Open `data/models.json` on GitHub and click the pencil icon.

| I want to... | Edit this | Notes |
|---|---|---|
| Change a price or plan | `models` → `price_note` | Short text |
| Re-score a tool | `models` → `scores` | 0 to 5 for each task id. Missing task = 0 |
| Change what a tool is good at | `best_for`, `why_pick`, `strengths`, `watch_out` | Plain English, one idea per item |
| Update privacy facts | `privacy` → `training`, `location`, `retention`, `notes` | Keep it to what the official policy says |
| Add or change a source | `sources` (top of file) and the tool's `privacy.sources` list | Each source gets a number automatically |
| Mark a tool as checked | `verified: true` and set `last_checked` | Removes the "to be verified" label |
| Update what is known | `latest_known` | Shown on the Updates tab |
| Add a tool | copy a block in `models`, change `id`, fill the fields | `group` decides which filter shows it |
| Add a lesson | copy a block in `lessons` | `paragraphs`, optional `example`, optional `try` |
| Add news | copy a block in `news` | Remove the `"example": true` items when real news exists |
| Change a prompt template | `categories` → `template` | `{task}` is where the visitor's text goes; `[brackets]` are things to fill in |
| Add a new quick task | `quick_tasks` | `id`, `icon`, `label`, and an existing `category` |

Commit the change and the site updates within a minute.

### Score guide

- 5 best in class, 4 very good, 3 adequate, 2 weak, 1 poor.

### Privacy levels

- 0 unknown or not verified yet
- 1 high concern: its policy or data location should make you cautious
- 2 be careful
- 3 standard protections, check the settings
- 4 strong controls, business plans are safer still
- 5 strongest controls

`ok_for` lists the information types a tool is suitable for: `public`, `personal`, `confidential`. The Deep Pick filters out tools without strong controls when the information is confidential.

## Before you publish: the verification checklist

This version was prepared without live browsing, so please check the following:

1. **Each link in `sources`.** They point to the official pages I expect to exist, but some paths may have moved. Open each one and fix any that fail.
2. **Each tool's name, plan and price.** Model names change often. Entries marked `"verified": false` need checking.
3. **Each `last_checked` date.** Update it to the date you verify the tool.
4. **Privacy summaries.** Compare each one against the current policy. The summaries are plain-language guides, not legal advice.
5. **Sakana AI entries** (Namazu and Fugu Max 2.0) are placeholders. Confirm names, availability and terms, or remove them.
6. **News.** Replace the example items with real, dated stories.

## How the Deep Pick reasons

1. It reads the description and matches it against thirteen task types: writing, code, research, documents, spreadsheets, pictures, video, audio, design, data, learning, ideas and advice.
2. It adds weight for the extra choices: needs latest information, uploaded files.
3. It filters tools by budget, and for confidential information keeps only tools with strong privacy controls.
4. It scores each remaining tool for each task type and averages the result.
5. It ranks them: best match first, second best next, plus the cheapest tool that is nearly as strong.
6. It explains each choice with the specific parts where that tool is stronger or weaker, and builds a prompt in the right structure for that tool.

Everything runs in the visitor's browser. The site uses no cookies, no analytics and no accounts.

## Roadmap

- **Phase 2:** a real AI router that understands full sentences. It needs a small serverless function to keep an API key private, as a key cannot sit in public GitHub Pages code.
- **Phase 3:** a scheduled GitHub Action that reads AI company blogs and proposes news and price updates for you to approve.
