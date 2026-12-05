# Leonida Shorts Factory

[![CI](https://github.com/MertTomak/leonida-shorts-factory/actions/workflows/ci.yml/badge.svg)](https://github.com/MertTomak/leonida-shorts-factory/actions/workflows/ci.yml)

A multi-agent content pipeline built on Claude Code. Eight subagents research, plan, write, render, package and review short vertical videos about GTA 6. Every piece goes through a review loop, and a human approves it before anything is published. A local dashboard called "Agents Office" shows which agent is working on what.

The pipeline ran for a YouTube Shorts channel ("Leonida Guide"). It was stopped in December 2026, after YouTube removed one of the videos under its policy on AI-generated content. The code is published here as a working example of agent orchestration, not as a running channel.

> Not affiliated with, endorsed by or connected to Rockstar Games or Take-Two Interactive. "GTA", "Grand Theft Auto" and related names belong to their owners. This repository contains no game assets.

## How it works

```
             weekly                         daily (skill: daily-production)
 strategy-director ──► 02-plan ──┐
                                 ▼
 news-scout ──► 01-research ──► main session (editor in chief)
                                 │
                                 ├─► scriptwriter ──► 03-scripts
                                 ├─► designer ──────► 04-production/output  (Remotion render)
                                 ├─► packager ──────► publish-card.md
                                 ├─► reviewer ──► APPROVE / FIX ──┐
                                 │        ▲                       │ FIX: back to the named agent,
                                 │        └───────────────────────┘ at most 2 rounds
                                 └─► publisher-analyst ──► 05-awaiting-approval
                                                              │
                                                   human approval (owner)
                                                              ▼
                                                        06-published
```

- **Main session as orchestrator.** The `daily-production` skill (`.claude/skills/daily-production/SKILL.md`) turns the main Claude Code session into an editor in chief. It only delegates: it never writes, renders or reviews content itself.
- **Eight specialised subagents** (`.claude/agents/`), each with its own tool list and model tier:

  | Agent | Model | Job |
  |---|---|---|
  | strategy-director | opus | Weekly 7-day content calendar |
  | news-scout | haiku | Daily research pool, every fact labeled and dated |
  | scriptwriter | sonnet | Carousel, cheat sheet and animation scripts |
  | designer | sonnet | Script → JSON → Remotion render, then checks the output |
  | packager | haiku | YouTube title, description, hashtags, pinned comment |
  | reviewer | sonnet | Checks every piece against the rules, returns APPROVE or FIX |
  | publisher-analyst | haiku | Moves approved pieces, archives, builds performance tables |
  | reference-analyst | sonnet | Turns reference material into template rules |

- **Review loop with a hard limit.** A FIX goes back to the agent the reviewer names, with the reason. After two failed rounds the piece is dropped and reported, so the loop can't run forever.
- **Human in the loop.** Agents never upload anything. Approved pieces wait in `05-awaiting-approval/` until the owner decides.
- **Verdict system.** Every fact carries one of four labels, and the label is rendered as a badge on the video:

  | Verdict | Meaning |
  |---|---|
  | CONFIRMED | An official source, or at least two independent reliable guides |
  | PLAYER REPORT | Single-source community information |
  | RUMOR | An unofficial claim |
  | SPECULATION | The pipeline's own inference |

  Rules such as "official means Rockstar's or Take-Two's own page" and "news sources may be at most 3 days old" live in `CLAUDE.md`, and the reviewer enforces them.

- **Knowledge base (RAG) as the agents' memory.** The companion repository [leonida-knowledge-base](https://github.com/MertTomak/leonida-knowledge-base) stores every verified fact as a claim with sources, dates and a verdict computed by rules. It's connected as an MCP server (`.mcp.json`, expects both repositories side by side). The News Scout searches it before researching and adds what it verifies, the Scriptwriter takes facts only from it and cites claim ids, and the Reviewer checks every fact against it.

- **Agents Office dashboard** (`dashboard/`). Claude Code hooks (`.claude/settings.json`, `.claude/hooks/log-event.mjs`) log every subagent start/stop and tool call to `dashboard/events/*.jsonl`. The orchestrator writes progress to `dashboard/status.json` with `dashboard/status.mjs`. `dashboard/server.mjs` serves both to a single-page office view in which each agent has its own room.

## Repository layout

| Path | Contents |
|---|---|
| `CLAUDE.md` | The "constitution": formats, series, verdict and information rules, visual and content rules |
| `PLAYBOOK.md` | Longer strategy notes and the reviewer checklist (condensed from the original) |
| `.claude/agents/`, `.claude/skills/` | Subagent definitions and the daily orchestration skill |
| `.claude/hooks/`, `.claude/settings.json` | Event logging for the dashboard |
| `04-production/` | Remotion 4 + React Three Fiber project that renders every format (see its `PRODUCTION.md`) |
| `brand/`, `visual-kit/` | Design tokens, fonts (OFL), button icons, mascots and the illustrative map |
| `dashboard/` | Agents Office |
| `07-reports/quality-bar.md` | Template rules derived by the reference-analyst |
| `01-research` … `06-published`, `references/` | Working folders; their contents are kept out of the repository |

## Formats

All rendered by `04-production/scripts/produce.mjs` from a JSON file:

- **Guide carousel**: up to 10 cards at 1080×1350, plus a vertical scroll-card Shorts video.
- **Cheat sheet**: one dense 1080×1350 card plus a 15-second Shorts video.
- **Animated explainer**: 1080×1920, 20-45 s, word-by-word captions, either 3D mascots or the flat "illustration" style.
- **Map list**: a neon list over an illustrative map.

The mascots (Leo the flamingo and Nida the baby crocodile) and the map are original drawings. No game logos, characters or screenshots are included.

## Running it

Requirements: macOS (rendering uses `sips`, and the optional voiceover uses `say` and `ffmpeg`), Node 24 and Claude Code.

```bash
cd 04-production
npm i
npm run dev        # Remotion Studio
node scripts/produce.mjs cheat examples/fight-cheat.json output/demo/cheat --no-music
```

Dashboard:

```bash
node dashboard/server.mjs    # http://localhost:8200
```

Daily pipeline: open the folder in Claude Code and run the `daily-production` skill.

### Tests and CI

Every push and pull request runs [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

- **Templates:** type check, lint, and a render smoke test (`npm run smoke` in `04-production`). The smoke test renders the example carousel, both cheat sheets, the illustration catalogs and a map-list frame on Linux with headless Chrome. The templates check their own layout while rendering (text overflow, a sticker over a mascot's head, buttons running off the card), so a layout regression fails CI, not just a crash. The rendered images are attached to the run.
- **Agents Office:** the Claude Code event hook writes a dashboard event, the status helper updates `status.json`, and the dashboard server answers `/health` and `/data`.

The knowledge base has its own CI with an eval gate (see [leonida-knowledge-base](https://github.com/MertTomak/leonida-knowledge-base)).

### Not included

- **Music and sound effects.** `brand/music` and `brand/sfx` explain the expected files. Without them, videos render silently with a warning.
- **Official game screenshots.** The original pipeline could use still images from Rockstar's own pages as backgrounds. They are not redistributed here; `visual-kit/game-images/SOURCES.md` lists where they came from.
- **Produced content, research files and reference screenshots.**

## Notes

- The project was originally written in Turkish and translated to English for this repository, code identifiers included. The long strategy documents were condensed rather than translated line by line.
- The voiceover uses the English macOS voice "Samantha". For Turkish content, change `VOICE` in `04-production/scripts/synthesizeVoice.mjs` to a Turkish voice and set `LOCALE` in `src/brand/tokens.ts` to `tr-TR`.
- License: MIT (see [LICENSE](LICENSE)) for the code, documents and drawings in this repository. The fonts in `brand/fonts` keep their SIL Open Font License, and the Remotion starter template keeps its own MIT notice (`04-production/LICENSE.md`). Remotion itself is not MIT: it has its own license, and some companies need a paid company license: https://www.remotion.dev/license
