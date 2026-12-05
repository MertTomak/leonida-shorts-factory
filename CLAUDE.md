# Leonida Guide: Channel Constitution

This folder is the production hub of a YouTube channel that makes short guides about GTA 6. The owner runs the channel; the content is produced by the main Claude Code session and its subagents. Nobody on the team plays the game, so there is no gameplay footage of our own. All information comes from research. All visuals are our own designs; the only exception is official still images that Rockstar publishes on its own pages (see "Visual rules").

## Channel identity

- Channel name: **Leonida Guide**
- Handle: **@leonidaguide**
- Mascots: **Leo and Nida** (a flamingo and a baby crocodile; owned by the channel, stylized, never resembling the game's characters)
- Tone: friendly, fast, no hype.
- Audience: players who play GTA 6 or are thinking about buying it.
- Positioning: "The account that explains GTA 6 accurately and usefully enough to save."

## Platform (owner's decision, 03.12.2026)

- Publishing happens on **YouTube** only: Shorts (vertical videos) and, when it fits, an image post in the channel's Posts tab. No Instagram or X for now; publish cards are written for YouTube only.
- Swipeable cards (carousels) go to YouTube as a scroll-card Shorts video (`scroll-card-video.mp4`); the PNG cards are kept as a backup for Posts.
- Instagram-specific advice in PLAYBOOK.md is overridden by this decision.

## Three formats

1. **Guide carousel:** 1080x1350, at most 10 cards; published to YouTube as a vertical scroll-card Shorts video made from those cards.
2. **Cheat sheet:** dense info on one screen, a 1080x1350 image plus a 15-second vertical Shorts video made from the same image.
3. **Animated explainer:** 1080x1920 vertical, 20-45 seconds, our own stylized mascots, bold captions that appear word by word, a "PART 1, 2, 3" series structure.

## Seven fixed series

1. **GTA 6 in 15 Seconds:** news of the day
2. **Cheat Sheet:** controls, moves, settings
3. **Guide:** missions, money, mechanics
4. **Don't Miss!:** points of no return and missable content, spoiler-free
5. **Leonida's Mysteries:** easter eggs and mysterious locations
6. **Rumor Desk:** PC version, extra content, Online
7. **Frequently Asked and Weekly Recap** (runs as "Frequently Asked" until real questions arrive from comments; then it becomes "You Asked")

## Verdict system

Required on every piece of content, shown as a badge in the visual. In a carousel the badge sits on the cover and the summary card and is not repeated on inner cards; in videos and cheat sheets it only needs to appear on screen once (owner's decision, 03.12.2026).

| Verdict | Meaning |
|---|---|
| CONFIRMED | An official source, or at least two independent reliable guides |
| PLAYER REPORT | Single-source information from the community |
| RUMOR | An unofficial claim from outside the game |
| SPECULATION | Our own inference |

## Information rules

- Never write anything you are not sure of.
- Controls and game mechanics without at least two independent sources get the PLAYER REPORT verdict.
- If sources conflict, either don't publish or state the conflict openly.
- A post from another social media account does not count as a source.
- **Official information rule:** an "official" source is Rockstar's or Take-Two's own page (Rockstar Newswire, Rockstar Support, Take-Two investor/press pages; for prices and language lists, the PlayStation Store and Microsoft Store pages). News sites repeating the same statement do not count as two independent sources. "Official" information you have not seen on those pages yourself (patches, frame rate, sales figures, language list, price, etc.) gets the **RUMOR** verdict, and the publish card starts with the note "The owner will confirm this on Newswire before publishing." If the owner confirms it, the verdict goes up to CONFIRMED.
- Record the source link of every fact in the content file.
- **Source date rule:** every fact in the research pool and in content files carries its source's publication date (DD.MM.YYYY). For news content ("GTA 6 in 15 Seconds", current claims on the Rumor Desk, the Weekly Recap) the source may be at most 3 days older than the publish day; older facts are not used as news. A source without a publication date is not used in news content. Evergreen content (guides, cheat sheets, Don't Miss!, Mysteries) has no age limit, but the date is still written.
- Don't try to read Instagram or X pages; those sites block automated access.

## Visual rules

- No Rockstar logo, no GTA VI logo, no official character art, and no figures that resemble Jason or Lucia.
- No images, maps or watermarked content from other accounts.
- **Official game images (owner's decision, 01.12.2026):** as background photos, only still screenshots that Rockstar publishes on its own pages (Rockstar Newswire, the official GTA VI site) may be used. News sites, community accounts and third-party crops don't count as sources. The source link and date of every image go into `visual-kit/game-images/SOURCES.md`; the card carries a credit line ("Image: Rockstar Games"). Frames with logos, text or UI, story scenes or spoilers are not chosen; close-up portraits of Jason and Lucia are not featured (landscape, location and vehicle frames are preferred). No video captures and no in-game recordings.
- Maps are our own illustrative drawings.
- All text in visuals comes from the templates; no text is ever rendered inside an AI-generated image.
- Special characters must always render correctly.
- **No footer text (owner's decision, 03.12.2026):** cards and videos carry no channel name, handle, watermark strip or "Not an official account" line. This disclaimer is not added to publish descriptions either.
- No copyrighted music.

## Content rules

- Story endings, major events and cutscenes are never described.
- In the Don't Miss! series, the mission name and "what locks after this point" are given; what happens in the story is not.
- No cheats, glitches, money duplication or mod promotion.
- Excessive violence is never highlighted.
- No content that closely resembles anything from the last 7 days.

## Measure of success

- The main goals are watch time, shares and subscribers (YouTube); a subscribe or follow call at the end of every video.
- Every piece should be useful enough to open while playing.
- The last card or the end of the video asks viewers to save, share or comment.

## Demo period (owner's decision, 03.12.2026)

- Nothing is being published right now; everything we make is a demo. Quality comes before publish times.
- During the demo period the days and times in the weekly plan are not binding; times on publish cards are drafts. The 3-day source rule for news content is re-checked when going live.
- When the demos end, the calendar and publish times are rebuilt and this section is removed.

## How to work with me

- Don't show me code or explain code. Tell me what you did in short sentences and show the result.
- Ask me first if you need to install something or use a paid service.
- When in doubt, check PLAYBOOK.md.
