# AGENTS.md

Rules for coding agents (Claude Code, Codex, Cursor, …) and people editing this deck. Read it before
changing a slide. Explicit instructions from the person you are working with override this file.

## What this is

An animated 1920×1080 slide deck for the CMU MSE Studio end-of-project presentation (CMU × eParts),
built with React, Vite and the Stageshow kit. Live at https://deckv2.arj.fyi.

| Path | What it is |
|---|---|
| `src/deck.tsx` | The slide list (`SLIDES`), the cover, ruled lists, keyboard navigation |
| `src/scenes.tsx` | Scenes that show the running software (pipeline, routing, gates, PR, PIMS) and the datasheet |
| `src/concepts.tsx` | Scenes that illustrate a claim or decision, drawn without chrome |
| `src/deck.css` | Every deck and scene style: tokens at the top, then one block per scene |
| `src/kit/` | Stageshow kit. Use its parts; don't edit them to restyle one slide |
| `inline.py` | Folds `dist/` into the single-file `deck.html` |
| `shoot.mjs`, `fonts.mjs` | Screenshot every slide; measure the smallest rendered text |

## The design language

The test: hide the heading, and you can still tell whether a slide shows **source evidence**, a
**system action**, or a **team decision**. Each has its own form. Never give them the same treatment.

### Three forms

1. **Paper: supplier material.** Cream (`--cream`, `#efe8d8`), dark ink, a fine table. Only for what
   came from a supplier (datasheets). When paper appears, the audience knows it is source evidence.
2. **Window: the running system.** A kit `Window` only where the software itself is the subject
   (console, review screen, terminal, pull request, PIMS). No decorative sidebars or filler nav.
3. **Ruled: the team's claims and decisions.** Type on graphite, fine horizontal rules, aligned
   columns, tabular numbers. No window, no traffic-light dots, no rounded cards. Agenda, results,
   decisions, reflection and the threshold lines all use this form.

### Color carries meaning, nothing is decorative

| Token | Use |
|---|---|
| `--graphite` `#1d1e20` | The surface. Flat, no gradients, no glow |
| `--white` `#f2ede4` | The team's voice: headings, claims, figures |
| `--mute`, `--faint` | Secondary text, labels, sources |
| `--cream` | Supplier paper, and values that travelled from it |
| `--amber` `#e0a43a` | A value that needs human judgment (review, not in document, the weak result) |
| `--red` `#e06a5a` | An error or a wrong value |
| kit success green | Only on done marks inside software windows |

There is no permanent accent color. Don't add teal, purple, blue or gradients.

### Type

- One sans family (Inter / system). Monospace only inside code and terminals.
- **Every piece of text renders at 20px or more** on the 1920×1080 canvas: copy, sources, page
  numbers, and the UI text inside scenes. Scenes are scaled up by the slide, so a 13px label inside a
  640-wide split scene renders at about 21px. Check with `fonts.mjs`; never ship below 20px.
- Numbers use tabular figures (`font-feature-settings: "tnum"`), aligned right in columns.
- Headlines: 60px, sentence case, a claim rather than a topic ("Keep the auto-accept line at 0.85").
- Kicker above the headline: `NN · Section`, uppercase, `--mute`, with a 1px rule under it.

### Layouts (`layout` on a slide)

| Layout | When | Scene area |
|---|---|---|
| `cover`, `close` | First and last slide | None. Partnership largest, one rule, names at equal weight |
| `split` | Headline and paragraph left, one scene right | 640-wide stage, `left: 800px` |
| `full` | The subject needs the width (a gap, a threshold, the review screen) | 1100-wide stage under the headline |
| `ruled` | A list of claims: `rows: [title, detail, figure]` | None |

Let the subject decide the layout. Don't make three slides in a row the same composition.

### Motion follows the evidence

Every animation shows something that happens in the project, and loops with a visible reset:

- A value **moves** from the supplier's sheet into its catalog field.
- A threshold **shifts** and changes which values reach a reviewer.
- A missing value **stays blank** until a person fills it.
- A number rolls (`Count`) only when the figure really changes.

No motion for decoration. Use the kit's `Stage` script (`a.set`, `a.wait`, `a.move`, `a.click`).
Mark cursor targets with `data-target` and measure them with `rect()`; never hard-code positions.
Give each scene a `poster`: the frame that tells the story alone.

## Content rules

- **Every figure comes from the eParts project repository** and the slide's `src` line names the file it
  came from. Don't invent numbers. Illustrative content (example values a reviewer types, schematic
  dots) must not look like a measurement; the figures under it stay real.
- Don't put client catalog data, credentials or internal URLs on a slide. The site and repo are public.
- Team names on the cover: full names, equal weight.

## Adding or changing a slide

1. Pick the form (paper, window, ruled) from what the slide is about, then the layout.
2. Add an entry to `SLIDES` in `src/deck.tsx` with `k`, `h`, optional `p`, `layout`, `scene` or
   `rows`, and `src`.
3. A new scene goes in `concepts.tsx` (no chrome) or `scenes.tsx` (a window), spread `look` into its
   `Stage`, and gets its own CSS block in `deck.css` using the tokens above.
4. Verify, then rebuild the single file:

```sh
npm run dev                                     # watch it at the printed address
npx vite preview --port 4317 &                  # after npm run build, for the checks
SP=/tmp/shots node shoot.mjs 1 21 6500          # screenshots of slides 1–21 into $SP
node fonts.mjs                                  # smallest rendered text per slide: every line ≥ 20px
npm run build                                   # writes dist/ and deck.html
```

5. Push to `main`. GitHub Actions (`.github/workflows/deploy.yml`) builds and deploys to Cloudflare.

## Don'ts

- No teal or any other decorative accent. No glow, no gradient backgrounds.
- No traffic lights, sidebars or windows on concept or decision slides.
- No text under 20px rendered, anywhere.
- Don't edit `src/kit/` to restyle one slide. Override with a scoped class in `deck.css`.
- Don't reuse the same headline-left, window-right composition for consecutive slides.
