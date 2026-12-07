# eParts final presentation deck

Animated slide deck for the CMU MSE Studio end-of-project presentation (CMU × eParts). Live at https://deckv2.arj.fyi.

```sh
npm install
npm run dev     # present from the dev server; ← / → or space to move, F for fullscreen
npm run build   # also writes deck.html, a single self-contained file
```

Deploy: `cp deck.html site/index.html && wrangler deploy` (config in `wrangler.jsonc`).

`src/kit/` is the Stageshow React kit (MIT, see `src/kit/LICENSE`).
