# Foresee — Pre-build approval (v4)

A standalone implementation of the Foresee pre-build approval sheet: the design tokens, type pairing, home-page wireframe, and the working "Foresee Ten" situational rating widget, built for design sign-off before the real app is built.

This is a static site — no build step, no framework, no dependencies. It's a plain-HTML/CSS/JS rebuild of the original Claude Design canvas file (`Foresee - Pre-build Approval V4.dc.html`), with the proprietary canvas runtime replaced by a small vanilla-JS component.

## Contents

- `index.html` — the five approval sections: Tokens, Type pairing, Home wireframe, The Foresee Ten, Three flags before I build
- `css/styles.css` — design tokens as CSS custom properties, layout, and type
- `js/app.js` — the interactive "Foresee Ten" widget: picking a "Watching with" situation re-weights ten quality dimensions and animates the stars and headline score to match

## Viewing locally

Open `index.html` directly in a browser, or serve the folder with any static file server, e.g.:

```bash
npx serve .
```

## What this is not

This is the approval sheet only — the design system and the one working component it demos. The home-page wireframe (nav, filter bar, content rails) is intentionally still an ASCII mockup, not built UI: it's pending sign-off along with the three open flags listed in the sheet.
