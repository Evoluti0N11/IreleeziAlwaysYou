# Compass & Ink: concept

## The one-line idea

Tell us the job. We point you to the right AI, the right plan for your money, and a better way to ask it.

## The problem

Most people pick an AI tool by brand, or use the same one for everything. That wastes money on premium models for simple tasks, sends sensitive data to tools with weak privacy controls, and produces disappointing results because the request was vague. Few people know that the way they phrase a request changes the quality of the answer more than the tool does.

## Who it is for

People who use AI at work or at home, and who feel they are missing out. They are not engineers. They are not stupid either: they are busy, and they want to understand enough to make good choices. The site treats them as capable adults who are learning.

## Positioning

Not a directory of every AI, and not a news feed. It is a **decision tool plus a teacher**: it answers "which one, and how do I ask?" and explains why, so the visitor can make the choice next time without us.

## Creative direction

The look is **editorial, not techy**: paper and ink, an old navigator's chart, one rust accent and one moss green. Most AI sites use purple gradients and glowing chatboxes. This one looks like a well-made field guide, because the visitor is being guided, not sold to.

- **Typography:** Fraunces (a characterful serif) for headlines, Instrument Sans for reading, JetBrains Mono for prompts, so the prompts look like things to copy.
- **Signature element:** a compass rose in the hero, with the needle pointing to the advice. The metaphor carries through: "north" is the right tool.
- **Layout:** the advisor is a "desk" card with a hard drop shadow, like a printed form. The result is a dossier with a moss rule on the left.
- **Tone of voice:** calm, plain, a little warm. No hype words such as "revolutionary" or "unlock". Explain once, clearly, then trust the reader.
- **Avoid:** generic card grids of logos, stock robots, and purple-blue gradients.

## Information structure

| Tab | Job it does | Visitor's question |
|---|---|---|
| Advisor | Routes the request | "What should I use for this?" |
| Models | Plain directory with scores | "What is this tool actually good at?" |
| Learn | Short lessons with weak/strong examples | "Why does my prompt not work?" |
| Privacy | Golden rules and a level per tool | "Is it safe to paste this?" |
| News | Changes in models, prices and rules | "What changed since I last looked?" |

## How the advisor reasons (phase 1)

1. **Understand the task.** Keywords map the description to nine task types.
2. **Add context.** Budget, privacy sensitivity, need for live information, uploaded files.
3. **Filter.** Budget first. Confidential material is restricted to tools with strong privacy controls.
4. **Score.** Each tool's scores for the detected task types are combined. Personal-data use slightly penalises weak-privacy tools.
5. **Save money.** If a cheaper tool is nearly as good, it is recommended, with the reason.
6. **Teach.** A stronger prompt is built from a template for the task type, with the visitor's own words inside it, and the lesson explains why it is better.

Phase 1 is deliberately rule-based. It is free, private, fast, and fully editable by a non-developer. Its weakness is that it understands keywords, not meaning.

## Roadmap

**Phase 2: real understanding.** Replace the keyword step with a call to a small, inexpensive language model. The model reads the full description and returns the task type, the sensitivity and the constraints as structured data. The rest of the engine stays the same. This needs an API key, so it must sit behind a small serverless function (for example Cloudflare Workers) because a key cannot be placed in public GitHub Pages code.

**Phase 3: news that keeps itself current.** A scheduled GitHub Action reads the RSS feeds and blogs of the AI companies, uses the model from phase 2 to summarise each item, and opens a pull request that edits `data/models.json`. You approve it with one click.

**Phase 4: the prompt coach.** A short interactive exercise where the visitor rewrites a weak prompt and gets feedback. Good for the Learn tab.

**Later, if useful:** a comparison view for two tools, a printable one-page cheat sheet per task type, and affiliate or sponsored placements. Any sponsored content must be clearly labelled, and must never change the scores.

## Privacy of the site itself

The site has no tracking, no cookies, no accounts and no analytics in phase 1. Text typed into the advisor never leaves the browser. Keep it this way: it is part of the promise the site makes to its visitors.

## Open questions for the owner

1. Name: is "Compass & Ink" right, or do you prefer another name or language?
2. Languages: English only, or also Spanish and Portuguese? (The structure supports translation files.)
3. Sakana AI: please confirm the exact names of Namazu and Fugu Max 2.0 and where they are available, so the entries can be completed.
4. Monetisation: none, donations, affiliate links, or a paid premium report?
5. Target audience: general public, students, small businesses, or professionals in a specific field?
6. Do you want phase 2 (real AI routing) now? It needs a small backend and an API key, plus a monthly cost.
