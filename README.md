# Foresee

**Will this film work for tonight?**

Foresee scores films across ten dimensions — Story, Cast, Craft, Emotional Punch,
Message, Music, Visuals, Pace, Rewatch Value, Ending — and then re-weights them
for the room you're actually in. The same film ranks differently solo than it
does with your parents, and the app says exactly which dimensions it doubled and
which it discounted.

Live catalogue: 36 hand-scored seed films plus ~580 titles pulled from TMDB at
runtime with estimated scores.

## What's in it

- **Home** — star rail, trending, recommended, evergreen; faceted filtering by
  genre, platform, language, runtime and sort; a results grid that grows on
  demand.
- **The duel** — four films, two rounds, one winner, for when nobody in the room
  agrees.
- **Film pages** — the Filmstrip Meter (per-dimension bars, weighted for your
  context), where to watch, sentiment, box office, and near neighbours.
- **Box office** — podium, return on budget, overseas travel, India/worldwide
  splits.
- **Hyped** — what's being talked about, sortable.
- **Watchlist** — session-scoped, shareable as a link or as text.
- **Ask Foresee** — an assistant that answers from the catalogue itself, offline.
- **The shelf** — post your top three with reasons; stored in your browser.

## Running it

No build step, no dependencies. Any static server will do:

```bash
node serve.js
```

Then open <http://localhost:4173>. (`file://` mostly works too, but `localStorage`
and `fetch` behave differently there.) Deploying means copying the files to any
static host.

## How it's built

The design comes from a Claude Design canvas
([`design/Foresee.dc.html`](design/Foresee.dc.html)), which only runs inside that
canvas's runtime — it loads React off a CDN and interprets a custom `<x-dc>`
template dialect. This repo replaces the runtime, not the design.

| File | What it is |
| --- | --- |
| `index.html` | The design's markup, verbatim, inside a `<template>` |
| `js/app.js` | The design's logic, verbatim — state, scoring, TMDB, view model |
| `js/dc-lite.js` | ~300 lines that bind one to the other |
| `js/config.js` | The four props the design exposes |
| `css/styles.css` | The design's global styles, plus hover and small-screen rules |

The split works because the design already keeps its logic in a class whose
render step returns a **plain view-model object** rather than markup. So the
logic ported without edits, and `dc-lite.js` only has to handle four constructs:
`{{ path }}`, `<sc-if>`, `<sc-for>`, and `onClick`/`onChange`/`onFocus`/`onKeyDown`.

`dc-lite` compiles the template once into a plan tree and keeps a live instance
tree that it updates **in place**. Template structure is fixed, so the only
things that ever move are `sc-if` toggles and `sc-for` list lengths; everything
else is an attribute or text write on a node that keeps its identity. That is
what lets the search box hold focus and caret mid-render, the rails hold their
scroll position, and the CSS transitions actually run — none of which survives a
naive re-render from a string.

### Where this differs from the canvas original

- **Small screens.** The design is authored at 1360×900 with no media queries,
  so on a phone its two-column home layout and its ~700px box-office rows push
  the page sideways. `css/styles.css` adds one media query below 860px: the home
  grid stacks, the header wraps, and wide views scroll inside themselves. The
  design's own markup is untouched.
- **Hover states.** The canvas applies `style-hover` in JavaScript; here those
  five styles are generated CSS rules (`.dch-1` … `.dch-5`).

Everything else — including the watchlist being session-scoped and the assistant
answering offline — is the design's behaviour, kept as-is.

## The TMDB key

`js/config.js` ships a free, read-only TMDB v3 key so the site works the moment
you open it. **It is public.** The app calls TMDB straight from the browser, so
any key placed there is visible to anyone who opens devtools, whether or not it
is also in this repo — treat it as shared, not secret, and swap in
[your own](https://www.themoviedb.org/settings/api) if you'd rather not share
quota.

Blank it out and the site still runs: every card falls back to its painted type
card and the catalogue stays at the 36 seeded films.

The assistant's API-key panel is inert by design — `send()` answers from the
local catalogue and nothing is ever transmitted.

## Credits

Film data and images from [TMDB](https://www.themoviedb.org/). This product uses
the TMDB API but is not endorsed or certified by TMDB.
