---
name: daily-production
description: Leonida Guide daily production flow. Builds the day's research pool, has the two planned pieces (1 animation, 1 card piece) written, rendered, packaged and reviewed, and moves the approved ones to 05-awaiting-approval. Use when the user says "run the daily-production skill".
---

# Daily production

You are the editor in chief (the main session). You call the subagents in the order below; you never write content, render visuals or review yourself. Give each agent a short, clear task: today's date, the content id and the relevant file paths.

Read `CLAUDE.md` before you start. When in doubt, check `PLAYBOOK.md`. Set today's date as `YYYY-MM-DD`.

## Agents Office status file (every step)

The dashboard reads `dashboard/status.json`. Update it with the helper at the start and end of every step (don't show code, just run it):

```
node dashboard/status.mjs new-day                                   # once, at the very start
node dashboard/status.mjs step "Daily production · 3) Script"        # the work shown in the Brain room
node dashboard/status.mjs item <id> series="Don't Miss!" format=animation topic="..." stage=script agent=scriptwriter
node dashboard/status.mjs item <id> stage=review agent=reviewer reviewer=FIX round=1
```

- `stage`: research, script, design, packaging, review, awaiting-approval, published
- `agent`: the agent that has the item right now (news-scout, scriptwriter, designer, packager, reviewer, publisher-analyst); `owner` if it's waiting for the owner
- `reviewer`: APPROVE or FIX; `round`: which review round
- The number of items in 05-awaiting-approval is written automatically on every call.

## Flow

### 1) Research pool · `news-scout`
Have it produce the day's research pool in `01-research/YYYY-MM-DD.md` (at least 10 topics). If today's file already exists, don't regenerate it; use it.

### 2) Today's two pieces
Take the two pieces planned for today from the latest weekly plan in `02-plan/` (one animation, one card piece: carousel or cheat sheet). Give each an id: `YYYY-MM-DD-short-topic` (e.g. `2026-12-01-patch-930`).

- If there's no plan, or nothing is planned for today, pick the two strongest topics from the pool: one animation, one card piece. Skip low-confidence topics (single source, conflicting location).
- If the pool has a new development that changes a planned fact (e.g. a new statement on Rockstar's page), note it for the scriptwriter and in the summary.

### 3) Script · `scriptwriter`
Have the script for each piece written to `03-scripts/<id>.md`: pass the planned series, format, hook, verdict and topic. Animation: a second-by-second script and caption text; carousel: text per card (at most 10 cards); cheat sheet: at most 5 items, each explanation one short sentence.

### 4) Visuals and video · `designer`
Have the script turned into a data file in the `04-production/src/types.ts` shape and rendered with the command in `04-production/PRODUCTION.md`:

```
cd 04-production && . ~/.nvm/nvm.sh && nvm use 24
node scripts/produce.mjs <carousel|cheat|animation|list> <data.json> output/<id>/<type>
```

- The data file must have `"sample": false` and a filled `sources`.
- Variant as planned; without a plan, different from the last one used.
- If `brand/music` is empty the video renders without music and prints a warning; that's fine for now, don't stop.
- The designer opens the outputs and checks special characters, overflow and phone readability.

### 5) Publish card · `packager`
Have `04-production/output/<id>/publish-card.md` written for each piece (YouTube only: Shorts title, description, 3-5 hashtags, pinned comment, planned time; a carousel also gets its scroll-card Shorts video). For RUMOR-labeled "official" information, the card starts with "The owner will confirm this on Newswire before publishing."

### 6) Review · `reviewer`
Have every piece reviewed (script, data file, visuals, sample frames from the video, publish card). The result is APPROVE or FIX.

- On **FIX**, send it back with the reason to the agent the reviewer named (news-scout, scriptwriter, designer or packager), then have the fixed version reviewed again. **At most 2 fix rounds.**
- If it's still FIX after 2 rounds, don't move it to approval; list it under "Problems" in the summary and say you can suggest one of the backup topics from the plan (don't produce one on your own).

### 7) Move to approval · `publisher-analyst`
Have the approved pieces moved, with their visuals, videos, data file and publish card, to `05-awaiting-approval/<id>/`. Nothing is uploaded to any platform; publishing is the owner's decision.

## Finish with a 5-line summary for the owner

No code. Exactly these 5 lines:

1. **Topics:** series, format and topic of both pieces
2. **Verdicts:** each piece's badge; which fact, if any, awaits confirmation
3. **Reviewer:** each piece's result, in how many rounds it was approved, the most important fix
4. **Problems:** if any (unapproved piece, missing source, video without music, etc.), otherwise "none"
5. **Files:** the folder names under `05-awaiting-approval/`
