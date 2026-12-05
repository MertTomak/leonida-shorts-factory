# Playbook: GTA 6 Content Factory with Claude Agents

This is the design document the whole system was built from (version 2.1, 30.11.2026). Claude Code reads it whenever CLAUDE.md doesn't settle a question. This public version is a condensed English edition. It leaves out the analysis of other creators' posts, account setup steps, monetization notes and the step-by-step setup prompts. Where it disagrees with CLAUDE.md, CLAUDE.md wins (it holds the newer owner decisions).

This project is not affiliated with Rockstar Games or Take-Two Interactive.

---

## 1. The idea in one table

| Topic | Short answer |
|---|---|
| What are we building? | A GTA 6 guide channel that uses no gameplay footage. Three formats: guide carousels, one-screen "cheat sheets" and animated explainers with our own mascots. Production is done by 8 Claude agents. |
| Why no gameplay footage? | Nobody on the team plays the game. And the most-saved content in this niche is not footage anyway: it's one-screen infographics and stylized animation. Low copyright risk, high originality. |
| How many agents? | **8 roles:** News Scout, Reference Analyst, Strategy Director, Scriptwriter, Designer, Packager, Reviewer, Publisher-Analyst. Can be reduced to 5 at the start. |
| Which models? | Haiku for repetitive work, Sonnet for writing, design and review, Opus for the weekly strategy. |
| Main metric | **Saves + shares.** Useful content gets saved and shared far more than it gets liked. |
| What makes it different | The four-verdict accuracy system and the two-source rule, a clean design system, channel-owned mascots. |
| Top 3 risks | Wrong information (risk number one, since nobody plays the game), mass-produced content that looks templated, brand and copyright (logos, character look-alikes, other people's images). |

---

## 2. The agent team: 8 roles

Each agent runs in its own context with its own model. The core principle: **the agent that produces is never the agent that reviews.** Since nobody plays the game, the Reviewer's fact check matters more here than anywhere.

| # | Agent | Model | When | Job | Output |
|---|---|---|---|---|---|
| 1 | **News Scout** (`news-scout`) | Haiku | Every morning | Scans official announcements, guide sites and news sites. Adds a verdict and a source to every fact; for controls and mechanics it records how many independent sources it found. | Daily research pool (10 ideas) |
| 2 | **Reference Analyst** (`reference-analyst`) | Sonnet | Weekly | Studies reference screenshots and our own stats: which hook, format and design worked? | Weekly learning note |
| 3 | **Strategy Director** (`strategy-director`) | Opus | Weekly (Sunday) | Builds the 7-day calendar: series, format, topic, hook and test. | 7-day calendar |
| 4 | **Scriptwriter** (`scriptwriter`) | Sonnet | Daily | Writes carousel card text, cheat sheet items, animation scripts and voiceover lines. | Script files |
| 5 | **Designer** (`designer`) | Sonnet | Daily | Renders cards, cheat sheets and animations with the Remotion templates. Checks special characters and overflow. | PNG cards, MP4 |
| 6 | **Packager** (`packager`) | Haiku | Daily | Writes the title, description, 3-5 hashtags, pinned comment and suggested publish time. | Publish card |
| 7 | **Reviewer** (`reviewer`) | Sonnet | Every piece | Checks accuracy, the two-source rule, the verdict, spoilers, logos and look-alikes, typos in visuals and repetition risk (section 7). | APPROVE or FIX |
| 8 | **Publisher-Analyst** (`publisher-analyst`) | Haiku | On publish, then after 24 and 72 h | Phase 1: moves approved content to the approval folder. Phase 2: uploads. Turns stats screenshots into a table. | Performance table |

**Editor in chief (main session):** Claude Code itself. It starts the daily flow, calls the agents in order and gives the owner a summary.

**The owner:** doesn't need to play the game. About 10 minutes a day of final approval and scheduling, plus dropping stats screenshots into a folder once a week.

**Daily flow:** News Scout → Scriptwriter → Designer → Packager → Reviewer (a FIX goes back to the relevant agent, at most 2 rounds) → owner's final approval → Publisher-Analyst.

**Weekly flow:** Publisher-Analyst's performance data → Reference Analyst → Strategy Director → next week's plan (the News Scout and Scriptwriter follow it).

The daily flow is packaged as the `daily-production` skill in `.claude/skills/`.

### Starter mode: 5 agents

| Starter agent | Combines | Model |
|---|---|---|
| Researcher | News Scout + Reference Analyst | Haiku (Sonnet for the weekly analysis) |
| Strategist | Strategy Director | Opus (weekly) |
| Writer | Scriptwriter + Packager | Sonnet |
| Designer | Designer | Sonnet |
| Reviewer | Reviewer (always separate) | Sonnet |

---

## 3. Folder layout

| Folder | Contents |
|---|---|
| PLAYBOOK.md | This document. |
| brand | Brand guide, colors, fonts and royalty-free music (`brand/music`). |
| visual-kit | Mascots, button icons, the illustrative Leonida map, backgrounds. |
| references | Reference screenshots, one subfolder per post (not in this repository). |
| 01-research | The News Scout's daily, labeled lists with source links. |
| 02-plan | The Strategy Director's weekly calendars. |
| 03-scripts | Card text, cheat sheet items, animation scripts. |
| 04-production | The Remotion project and its templates. |
| 05-awaiting-approval | Finished visuals, videos and publish cards. The only folder the owner checks. |
| 06-published | Archive of published content. |
| 07-reports | Performance tables, stats screenshots and learning notes. |
| dashboard | The Agents Office dashboard, event log and status file (section 8). |

---

## 4. Production stack

- **Remotion:** renders carousel cards and cheat sheets as stills (PNG), and animations and scroll-card videos as video. Needs Node.js. Free for individuals; check the Remotion license for company use.
- **3D scenes:** low-poly city, road, palms and mascots generated in code with Remotion's React Three Fiber integration. No separate 3D tool or AI video service.
- **Kinetic captions:** bold, outlined text that appears word by word, synced to the voiceover if there is one, otherwise to the music.
- **Voiceover (optional):** the free built-in macOS `say` voices.
- **Music:** royalty-free libraries only (for example the YouTube Audio Library).
- **AI image generator (optional):** may be used for background illustrations, but text is never rendered inside the image. Text always comes from the template.

### Image sources: how safe?

| Source | Assessment | Risk |
|---|---|---|
| A · Our own design system | Main source: template cards, icons, typography. Original and consistent. | Low |
| B · Our own mascots and scenes | The base of the animations. Must not resemble the game's characters. | Low |
| C · Our own illustrative map | For mystery and location content. A simplified drawing, not a copy of the game's map. | Low |
| D · Stylized AI illustration without text | For backgrounds and mood. Must not imitate the game's characters; no text inside. | Medium |
| E · Official screenshots | Only still images from Rockstar's own pages, as background photos. Source log and credit line required; no frames with logos, readable text, UI, story scenes or character close-ups. | Medium |
| F · Other accounts' images and maps | **Never.** Copyright and originality penalties. | High |
| G · Realistic AI "gameplay" | **Never.** Looks like a fake leak. | High |

### Getting facts right without playing

| Source layer | Example | Used for |
|---|---|---|
| 1 · Official | Rockstar Newswire, Rockstar Support, Take-Two announcements | CONFIRMED facts |
| 2 · Large guide sites | Guide sections of big gaming sites, thorough wikis | Controls, missions, locations. CONFIRMED with two independent sources. |
| 3 · Community | Forum and community posts (via search results) | PLAYER REPORT if single-source |
| 4 · Local sites | Reliable regional tech and gaming sites | Region-specific facts: price, language support |

- Controls and mechanics: two independent sources = CONFIRMED, one = PLAYER REPORT. If sources conflict, don't publish, or make a "reports differ" card.
- Another account's post is not a source; go to that account's source.
- Every content file keeps its source links. The Reviewer checks them.

---

## 5. Content strategy

### 5.1 Positioning

> **"The account that explains GTA 6 accurately and usefully enough to save."**
> The promises: **accurate** (verdict, source, two-source rule) and **useful** (something you open while playing).

### 5.2 The four-verdict accuracy system

| Badge | When | On screen |
|---|---|---|
| CONFIRMED (green) | An official source, or two independent reliable guides. | Green badge and the source name. |
| PLAYER REPORT (blue) | Single-source info from the community. | Blue badge and an "awaiting verification" note. |
| RUMOR (yellow) | An unofficial claim from outside the game (PC date, extra content). | Yellow badge and a "not official" note. |
| SPECULATION (orange) | Our own inference. | Orange badge and a one-sentence reason. |

### 5.3 Three formats

| Format | Size | For |
|---|---|---|
| Guide carousel | 1080×1350, at most 10 cards | Step-by-step guides, comparisons, mysteries |
| Cheat sheet | One 1080×1350 image plus a 15-second vertical video | Controls, moves, settings: "save it, check it while playing" |
| Animated explainer | 1080×1920, 20-45 sec | Missables, points of no return, news, rumors: topics with emotion |

The same research can become three packages (for example fight moves as a carousel, a cheat sheet and a "3 most useful moves" animation), but each package must offer something different, not the same content three times.

### 5.4 Format anatomy

| Format | Structure |
|---|---|
| Carousel | **Card 1:** cover (series label, giant heading, promise, verdict badge). **Card 2:** the basics or "why it matters". **Cards 3-8:** one topic per card, same layout (category label, heading, PS5/Xbox table, tip box). **Card 9:** a one-screen summary, the card worth saving. **Card 10:** the call (save, send to a friend, comment question). Every card has a counter and a progress bar. |
| Cheat sheet | Heading and promise on top. At most 6 numbered items in the middle, each with button icons and one sentence. "Basic controls" and "Tips" boxes at the bottom, verdict badge in the corner. The video version flashes "SAVE" in the first second, runs 15 seconds (moving background, slow zoom) with music. |
| Animation | **0-1.5 s:** series label and a giant hook ("NO WAY BACK!") with a visual metaphor (barrier, countdown). **1.5-6 s:** "WHY IT MATTERS?". **6-35 s:** numbered steps 01, 02, 03, each with its own illustration card. **Last 3-5 s:** summary, "follow for part 2" and a comment question. Kinetic word-by-word captions throughout. |

### 5.5 Hook patterns

- "No way back: do these before [mission]."
- "Save this: every fight move on one screen."
- "The game doesn't tell you this."
- "Is this rumor true? We checked the source."
- "3 things to do in your first hour."
- "The fastest money, no cheats."
- "5 places in Leonida most players never see."
- "PS5 and Xbox: same move, different button."
- "The most asked question in the comments: here's the answer."

### 5.6 Avoiding the "mass-produced content" penalty

YouTube treats videos that look templated and repeat with small changes as "inauthentic content", and can demonetize the **whole channel**. An agent-driven system is the most exposed to this. So:

- Every piece must offer new information or a new arrangement.
- At least 3-4 template variants rotate.
- Voiceover and caption sentences are never reused. The Reviewer compares every piece with the last 7 days.
- Other accounts' content is never translated and reposted. Facts are verified at the source and told with our own design.
- Proof of originality: our own design system, our own mascots and the verdict system.

### 5.7 Measurement and learning loop

The main metrics are saves and shares. The Publisher-Analyst collects views, likes, comments, shares and saves 24 and 72 hours after each publish and computes the save/like ratio. Every Sunday the Reference Analyst comments on the best 3 and worst 3 pieces, and the Strategy Director plans the next week around them.

Three questions at the end of each week: Which piece was saved the most? Which hook held the first seconds best? What did the Reviewer fix most often? The answer to the third becomes a new rule in CLAUDE.md.

---

## 6. Model budget

- On a Pro plan, Claude and Claude Code share the same usage limits (a 5-hour session limit and a weekly limit). Subagent requests count too.
- Opus burns the limit faster, so it is only used for the weekly strategy. The main session stays on Sonnet.
- Building the design system and templates is the most expensive work, but it happens once. After that, daily production only feeds new text into templates. Rendering happens locally and doesn't touch the Claude limit.
- If an `ANTHROPIC_API_KEY` environment variable is set, Claude Code bills the API instead of the subscription. Make sure it isn't set before setup.

---

## 7. Reviewer checklist

The Reviewer checks every piece against this list before publishing. If even one item fails, the result is FIX.

| Check | Why |
|---|---|
| Does every fact have a source, and is the verdict right? | The channel's promise is accuracy. |
| Are controls and mechanics verified by at least two independent sources? If not, is there a PLAYER REPORT verdict? | Risk number one, since nobody plays the game. |
| Was another account's post used as a source? | Accounts copy each other and carry each other's mistakes. |
| Any story spoilers, endings or cutscene descriptions? | Don't Miss! only names the mission and what locks. |
| Any cheats, glitches, money duplication or mod promotion? | Against platform rules and on Rockstar's takedown list. |
| A Rockstar or GTA VI logo, official character art, or a figure resembling Jason or Lucia? | Brand and copyright risk. |
| Another account's image, map or watermarked content? | Copyright and originality penalty. |
| Does all text in the visuals come from the template? Any typos, broken characters or overflow? | Errors destroy trust. |
| If realistic AI voice or imagery is used, does the publish card carry an AI-disclosure note? | Platforms require disclosure. |
| Any copyrighted music? | Copyright claims and lost revenue. |
| Too similar to anything from the last 7 days? | Inauthentic content risk. |
| Are the counter, verdict badge and call card in place? (Since 03.12.2026 the visuals carry no watermark strip or "Not an official account" line.) | Brand consistency. |

---

## 8. Agents Office: watching the agents live

A local dashboard (isometric rooms, a task list and recent events) shows the agents at work. Setup happens after the daily skill is ready.

### 8.1 How it works

| Layer | What it does |
|---|---|
| 1 · Event log (hooks) | Claude Code hooks write one line to the event file when a subagent starts or stops and on every tool use: which agent, when, what it did. The hooks run async and never slow the agents down (`.claude/hooks/log-event.mjs`). |
| 2 · Status file | The daily skill writes the status of every piece to one file at each step: which stage, which agent has it, the Reviewer's verdict, which round. |
| 3 · Dashboard | The page reads both files every 2 seconds. Rooms and characters come alive, the task list updates. |

### 8.2 Rooms

| Room | Agent | Shows |
|---|---|---|
| Brain (center) | Main session (editor in chief) | The running instruction and the next step |
| Newsroom | News Scout | Today's topics and source count |
| Planning | Strategy Director | Weekly plan and today's content |
| Analysis | Reference Analyst | Latest reports and the best piece |
| Script | Scriptwriter | Texts written |
| Studio | Designer | Rendered cards and videos, export status |
| Packaging | Packager | Publish cards ready |
| Quality | Reviewer | APPROVE and FIX counts, the latest fix reason |
| Publishing | Publisher-Analyst | Items moved to approval, collected stats |
| Approval Desk | The owner | "Waiting for you" counter (05-awaiting-approval) |

### 8.3 Limits

- The dashboard only watches. It never starts or stops agents; approval and publishing stay with the owner.
- When Claude Code isn't running, the dashboard shows the last state.
- The dashboard can't know how much of the plan's usage limit is left.
- It only opens on the local machine, on a local address, and isn't reachable from outside.
