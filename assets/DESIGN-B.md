# Design B: one design system for every page

Design B is being A/B tested against the current prototype. Every page has a B version, `<name>-b.html`, that runs the same logic and data as the A page. The A pages, `app.js` page logic and data files are never changed for B.

- **Shared styles:** `assets/ds-b.css`, scoped to `body.ds-b`.
- **Shared behaviour:** `assets/ds-b.js`. It handles the shell (icon rail, context panel, progress card), the A/B and theme switches, link rewriting to B pages, reveal-on-scroll, staggered rows, count-ups and sliding tab underlines.

## Principles

1. **Calm, crafted, data first.** The pages should look hand-made, not generated.
2. **Panels, not boxes.** White panels sit on the soft neutral page. Never put a box inside a box: inside a panel, group with a divided grid (one border round the group, hairlines between cells) or with spacing.
3. **Edges explain structure.** Panels, inputs, secondary buttons and choice tiles carry a thin translucent ink border. Tables have a clear header band and lighter row lines.
4. **One meaning per colour.**
   - Green: the main action (one solid button per area), done or approved marks, and the "you" tag.
   - Amber: needs attention.
   - Red: returned or error.
   - Violet: AI, always as an outline or edge, never a fill.
   - Selected states are neutral (ink text, a grey pill or an ink underline). No pastel washes, no thick rings, no coloured top stripes.
5. **Only required information.** No subtitles under page or section titles, and no side notes or demo chrome on the page. Demo controls (switch person, example or blank state) live only in the profile menu.
6. **Same rhythm everywhere.** Every page title sits in the same place: a 1240px container with 40px top padding, an eyebrow line (12px), then the h1 (38px).

## Tokens (use these; never hard-code colours)

| Token | Use |
|---|---|
| `--b-page` | Page background (soft neutral) |
| `--b-panel` | Panel surface (white in light, dark green-grey in dark) |
| `--b-ink` | Titles and key text |
| `--b-text` | Body text |
| `--b-sub` | Secondary text |
| `--b-faint` | Labels and meta |
| `--b-bd` | Panel and element border |
| `--b-bd-2` | Input and table-header line |
| `--b-line` | Row separator |
| `--b-head` | Table header band |
| `--b-hover` | Hover background |
| `--b-track` | Bar and ring track |
| `--b-green`, `--b-green-soft` | Main action and done |
| `--b-amber`, `--b-amber-soft` | Attention |
| `--b-red`, `--b-red-soft` | Returned or error |
| `--b-violet`, `--b-violet-line` | AI |
| `--cat1`, `--cat2`, `--cat3` | Chart categories |
| `--b-r` (18px), `--b-rc` (8px) | Panel and control corner radius |
| `--font` (Geist), `--b-mono` (Geist Mono) | Type. Use mono for codes (E1-6, IRO ids) and aligned figures. |

All tokens flip in dark mode (`html.b-dark`). Anything hard-coded (#fff, #f3f4f6, pastel hex) breaks dark mode.

## Components (already styled in ds-b.css; reuse them)

- **Panel:** `.card` (padding 22px 24px; `.card.pad-0` for tables flush to the edge). The header is `.card-h` with an h2 of 16px.
- **Table:** `.tbl` inside a `.card.pad-0`. The first and last cells get 22px side padding, the header is a band, and rows highlight on hover.
- **Buttons:**
  - `.btn.primary`: green, one per area.
  - `.btn`: outlined.
  - `.btn.ghost`: quiet.
  - `.btn.ai`: violet outline.
- **Tabs:** `.tabs`, `.seg-t[role=tablist]` and `.sub-seg` are underline tabs; ds-b.js adds the sliding bar.
- **Choice toggles:** a `.seg-t` that is not a tablist is an outlined segmented control, with the selected option filled ink.
- **Inputs:** `.input` and `.select` are outlined, 8px radius, with the label above at 12.5px in `--b-sub`.
- **Status:** `.badge.ok`, `.badge.warn` and `.state.k-*` are the only soft-tinted pills.
- **Figure strip:** one bordered panel with hairline dividers (see `.b-figs`, `.bd-kpi`, `.ap-tiles`).
- **Motion:**
  - Add `data-reveal` to blocks that should rise in (ds-b.js observes static blocks).
  - Rows inside a revealed block get a stagger automatically.
  - Use `data-b-num="123"` for a count-up.
  - Honour `prefers-reduced-motion`.

## How to fix a page

1. Put page-specific fixes in that page's B file only: a `<style>` block just before `</head>`, with every selector prefixed `body.ds-b[data-page="<page>"]`. Small markup changes in the B file are fine; logic changes are not.
2. Do not edit `ds-b.css`, `ds-b.js`, `app.js`, data files or any A page. If a fix belongs in the shared system, write it up as a proposal instead.
3. Check light and dark, the example state, and widths of 1440px and 390px (no sideways scroll; `document.documentElement.scrollWidth - innerWidth` must be 0).

To screenshot pages, use Playwright:
- **Run it:** `NODE_PATH="$(npm root -g)" node script.js`.
- **Example state:** open `dashboard-b.html`, click `.bx-me .sb-user`, then `.sb-menu [data-demo]`. The state is kept in localStorage per browser context.
- **Dark mode:** click `.b-theme`.
