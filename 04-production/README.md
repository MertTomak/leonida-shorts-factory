# 04-production

The Remotion 4 project that renders every Leonida Guide format: guide carousels, cheat sheets, animated explainers (3D or illustration style) and neon map list Shorts.

The full manual is in [PRODUCTION.md](PRODUCTION.md). Quick start:

```bash
. ~/.nvm/nvm.sh && nvm use 24     # Node 24 is required
npm i
npm run dev                       # Remotion Studio preview
node scripts/produce.mjs carousel examples/guide-carousel-sample.json output/demo/carousel --no-music
node scripts/produce.mjs cheat examples/fight-cheat.json output/demo/cheat --no-music
node scripts/produce.mjs animation examples/fight-animation.json output/demo/animation --no-music
node scripts/produce.mjs list examples/map-list.json output/demo/list --no-music
```

Rendering uses macOS `sips` to downsize game images, and macOS `say` plus `ffmpeg` for the optional voiceover.

The project started from the Remotion + React Three Fiber template (MIT, see [LICENSE.md](LICENSE.md)). Remotion itself has its own license; some companies need a paid company license: https://github.com/remotion-dev/remotion/blob/main/LICENSE.md
