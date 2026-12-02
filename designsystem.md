# Circolis design system (Design B)

This is the visual language of the Circolis prototype's B pages (`*-b.html`). It is written so a designer or developer can build a new screen that fits without opening the CSS.

- **Source of truth:** `assets/ds-b.css` (styles, scoped to `body.ds-b`) and `assets/ds-b.js` (shell, motion, theme). If this document and the CSS disagree, the CSS wins. Please update this file when you change it.
- **Working rules for editing B pages:** `assets/DESIGN-B.md`.

---

## 1. Principles

1. **Calm, crafted, data first.** The product handles dense regulatory data. Every screen should feel quiet and hand-made: few colours, fine lines, precise figures.
2. **Panels, not boxes.** White panels sit on a soft neutral page. Never put a box inside a box. Inside a panel, group with a divided grid (one outer border, hairlines between cells) or with spacing.
3. **Edges explain structure.** Panels, inputs, secondary buttons and choice tiles carry a thin, translucent ink border. Tables have a clear header band and lighter row lines. No heavy shadows, no grey washes.
4. **One meaning per colour.** Green is the main action and "done". Amber is "needs attention". Red is "returned or error". Violet is AI. Everything else is ink and grey.
5. **Selection is neutral.** Selected and current states use ink text, a grey fill or an ink underline. No pastel washes, no thick rings, no coloured top stripes.
6. **Only required information.** No subtitles under page or section titles, no side notes, no demo chrome on the page.
7. **Same rhythm everywhere.** Every page title starts in exactly the same place.
8. **Motion explains, never decorates.** Things rise in, figures count up and charts draw themselves once, as they enter view. All of it switches off for reduced motion.

---

## 2. Colour

Every colour is a token. Never hard-code a hex value in a component, because it will break dark mode.

Borders, lines and tints are **one ink colour at different opacities**, built from `--b-a` (an RGB triplet). This keeps every line the same hue in both themes.

### 2.1 Surfaces and text

| Token | Light | Dark | Use |
|---|---|---|---|
| `--b-page` | `#f4f4f2` | `#0a0e0c` | Page background (soft neutral) |
| `--b-panel` | `#ffffff` | `#121915` | Panels, menus, drawers, inputs |
| `--b-ink` | `#14201a` | `#edf2ee` | Titles, key figures, selected text, ink fills |
| `--b-text` | `#2a2f2c` | `#d3dbd6` | Body text |
| `--b-sub` | `#4b5563` | `#a3ada7` | Secondary text, labels, table headers |
| `--b-faint` | `#6b7280` | `#808a84` | Meta, units, captions, axis labels |
| `--b-on-ink` | `#ffffff` | `#0d1210` | Text on an ink or green fill |
| `--b-a` | `20, 32, 26` | `226, 236, 230` | Base for all translucent lines and tints |

Body text is never lighter than `--b-sub`. Light-grey body text is not used.

### 2.2 Lines and tints (ink at opacity)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--b-bd` | 12% | 11% | Panel and element border |
| `--b-bd-2` | 20% | 19% | Inputs, buttons, table-header bottom line |
| `--b-line` | 7% | 7% | Row separators, dividers inside a panel |
| `--b-head` | 2.5% | 3.5% | Table header band, disabled input |
| `--b-hover` | 3.5% | 5% | Hover background |
| `--b-track` | 7% | 9% | Bar and ring tracks, neutral pills, selected chips |
| (inline) | 6% | 6% | Selected list item or nav item background |
| (inline) | 32% | 32% | Hover border on inputs and buttons |

### 2.3 Meaning colours

| Token | Light | Dark | Meaning |
|---|---|---|---|
| `--b-green` / `--b-green-h` | `#2f7a52` / `#276846` | `#4fb37f` / `#63c391` | Main action (and its hover), done, approved, "you" |
| `--b-green-soft` | `#e8f3ec` | green at 14% | Done and approved pill background |
| `--b-amber` / `--b-amber-soft` | `#b07000` / `#fbf0db` | `#e0a43c` / amber at 14% | Needs attention, submitted, gap |
| `--b-red` / `--b-red-soft` | `#c0392b` / `#fbe9e7` | `#ef7b6c` / red at 14% | Returned, error, destructive |
| `--b-violet` / `--b-violet-line` | `#6d4fd0` / `#d4c9f5` | `#a68cf0` / violet at 40% | AI (always outline or edge, never a fill) |

Text selection: `#dcebe2` in light, green at 30% in dark.

**Where green may appear:** the one primary button in an area, done and approved marks, the "you" tag, gauges and progress rings that measure completion, and the "down" delta for emissions. Nowhere else.

### 2.4 Chart categories

| Token | Light | Dark |
|---|---|---|
| `--cat1` (blue) | `#2f5f93` | `#7fa9dc` |
| `--cat2` (ochre) | `#c98a2b` | `#e2aa5a` |
| `--cat3` (green) | `#4e9a72` | `#6cc596` |

Status charts use meaning colours instead: approved `--b-green`, submitted `--b-amber`, returned `--b-red`, to do ink at 12%.

---

## 3. Typography

- **Text:** Geist (400, 500, 600, 700), falling back to Inter, Segoe UI, system-ui.
- **Codes and figures:** Geist Mono (400, 500), falling back to JetBrains Mono, Consolas.
- Body letter-spacing is -0.003em. Font features `ss01` and `cv11` are on.
- All figures use `font-variant-numeric: tabular-nums`. Numbers are formatted en-GB (`12,345.6`).
- Sentence case everywhere. Table headers are not uppercase.
- Mono is for codes (`E1-6`, IRO ids, step numbers), aligned figures in legends and tables, small uppercase menu labels and chart axes.

### 3.1 Scale

| Role | Size / line height | Weight | Tracking | Colour |
|---|---|---|---|---|
| Page title (h1) | 38px / 1.12 (28px under 760px) | 600 | -0.035em | ink |
| Section title, numbered (h2) | 24px / 1.25 | 600 | -0.02em | ink |
| Dashboard section title | 20px | 600 | -0.015em | ink |
| Panel title (`.card-h h2`) | 16px | 600 | -0.01em | ink |
| Small panel title (`.bd-p h3`) | 14px | 600 | — | ink |
| KPI value | 32px / 1.1 | 600 | -0.025em | ink |
| Figure-strip value | 30px / 1.1 | 600 | -0.02em | ink |
| Mini-strip value | 18px | 600 | -0.01em | ink |
| Body | 14px / 1.55 | 400 | — | text |
| Controls, nav, tabs | 13.5px | 500 | — | sub, ink when active |
| Table cells | 13px | 400 (500 for `strong`) | — | text |
| Field label | 12.5px | 500 | — | sub |
| Eyebrow | 12px | 500 | 0.02em | sub |
| Table header | 12px | 600 | — | sub |
| Meta, captions | 11–12px | 400 | — | faint |
| Mono label (menus) | 10.5px, uppercase | 500 | 0.06em | faint |
| Section number (mono) | 11.5–12px | 500 | 0.04–0.05em | faint |

Units inside a figure (`tCO2e`, `%`) are set smaller in `--b-faint`, for example `<b>1,240<small>tCO2e</small></b>`.

---

## 4. Space, shape and depth

### 4.1 Layout rhythm

| Item | Value |
|---|---|
| Page container | max 1240px, 24px top, 48px bottom (20 / 40 under 760px) |
| Page head to first block | 20px |
| Default gap between page sections | 16px |
| Gap between dashboard sections | 32px |
| Numbered stage sections | 40px above; content indented 44px under the section number |
| Grid gap between panels | 20px |
| Form grid | 20px rows, 24px columns; 6px label to field |
| Panel padding | 22px 24px (`.card`), 20px 22px (`.bd-p`) |
| Table cells | 13px 14px; first and last cell 22px from the panel edge |
| Table header cells | 11px 14px |

### 4.2 Corner radius

| Token / value | Use |
|---|---|
| `--b-r` 18px | Panels, figure strips, KPI band, AI band |
| 16px | Sidebar context card |
| 12px | Banners, divided grids inside a panel, popover menus, tooltips |
| 10–11px | Choice tiles, kanban cards, question chips, list rows in the sidebar |
| 9px / 6px | Segmented control outer / inner |
| `--b-rc` 8px | Buttons, inputs, selects, icon buttons |
| 7px | Organisation monogram |
| 999px | Pills, badges, chips, status tags |

### 4.3 Lines

- All borders are 1px.
- **3px left edge** is the only accent: banners (coloured by meaning), the AI panel (violet), a row with a gap (amber, drawn in on reveal) and "my" kanban card (green).
- **2px ink bar** marks the active tab, the current stepper item and the current sidebar item (2.5px). It slides between items.
- Dividers inside a group use `--b-line`. Outer edges use `--b-bd`.

### 4.4 Elevation

Panels have **no shadow**. Shadows are kept for things that float above the page:

- Profile menu: `0 16px 40px rgba(0,0,0,.12)`.
- Organisation popover: `0 1px 2px` ink at 4% plus `0 16px 40px` ink at 10%.
- The top bar is translucent instead of shadowed: page colour at 84% with a 12px blur.

---

## 5. Motion

One easing curve for everything: `--b-ease: cubic-bezier(.22, .8, .2, 1)`.

| Pattern | How | Timing |
|---|---|---|
| Reveal | Add `data-reveal`. The block rises 18px and fades in when 8% is in view. | 0.9s, plus 90ms per `--d` step |
| Row stagger | Automatic inside a revealed block (table rows, list items, cards; first 24) | 0.6s rise, 45ms apart |
| Count-up | `data-b-num="123"` (add `data-dec="1"` for decimals) | 1.1s, ease-out cubic |
| Stage change | The new stage rises 10px | 0.5s |
| Gauge (half circle) | Stroke draws to value | 1.4s, 0.2s delay |
| Rings | Stroke draws | 1.3s, 80ms apart |
| Donut | Segments draw in turn | 1.3s, 150ms apart |
| Stacked and horizontal bars | Widths grow | 1.1s, 90ms apart |
| Monthly columns | Grow from the baseline | 0.9s, 55ms apart |
| Tick marks in check circles | Path draws | 0.6s |
| Sliding indicators (tabs, stepper, nav) | Transform and width | 0.4–0.45s |
| Hover | Colour, background, border | 0.2s |
| Arrow icons on hover | Nudge right 2–3px | 0.25s |
| Theme switch | Every colour cross-fades | 0.35s |
| Attention ping | Amber dot pulses (needs attention only) | 1.8s loop |
| "Today" marker | Ink dot pulses | 2s loop |

With `prefers-reduced-motion: reduce`, every reveal, draw, stagger and ping is turned off and final values are shown at once.

---

## 6. Layout and shell

### 6.1 App shell (from 961px wide)

The app is a **floating workspace**: a 316px left column on the page background, then the content.

- **Icon rail (52px):** logo at the top, then Home, Reporting, Metrics, Audit, Who does what, Settings and AI (violet icon), with the profile avatar at the bottom.
  - Icons are 42px squares with a 13px radius, in `--b-sub`.
  - Hover gives a grey fill. The current icon is a white tile with a border.
  - Each icon shows an ink tooltip on hover.
- **Context panel:** a white card (16px radius) filling the column height. It shows the reporting steps or the Settings list.
  - Each step has a 24px check circle:
    - **Done:** green soft fill with a green tick.
    - **Current or in progress:** an ink ring.
    - **To do:** a grey ring with a mono number.
    - **Locked:** the row at 50% opacity.
  - Under the title, the step's status is shown in 11px `--b-faint`.
  - Sub-items hang from a 1px tree line.
  - The current item has a 6% ink fill and a weight of 600.
- **Progress card** at the foot of the panel: a 46px green ring (done / total), the next step, and a 32px round ink "go" button.
- **Second-level items** (Settings pages; Checks and Approvals under Data collection) carry their icon. They hang from a 1px line, and the current one is marked by a 3px ink bar on that line, not a fill. The bar slides to the current item, and a faint bar follows the pointer.
- **When the panel shows:** only on pages that belong to it, meaning the reporting steps with their sub-pages, and the Settings pages.
  - On every other page (dashboard, audit trail, who does what, metrics) only the 52px icon rail shows, and the content takes the width.
  - The Reporting or Settings icon opens the panel there as a flyout over the page. A click outside, Escape, or the same icon closes it.
- **Under 960px**, the column becomes a 300px drawer.

### 6.2 Top bar

- Sticky and translucent (page colour at 84% with a blur). No bottom border.
- A 1.5px ink line along its bottom edge shows reading progress.
- **Breadcrumb:** it starts with the organisation, shown as a 24px ink monogram (for example "K") and the short name. Hovering it shows the full name, the year and the legal basis.
- **Right side:** the AI button (violet outline), the icon buttons and the theme toggle (36px, moon or sun).

### 6.3 Profile menu

- A 280px panel with a 12px radius that opens beside the avatar. It is the **only** place for:
  - who is signed in, with their roles and the scope of each role;
  - demo controls: switch person, and example or blank state.
- Group labels are 10.5px uppercase mono in `--b-faint`.

### 6.4 Page head

1. **Eyebrow** (12px, `--b-sub`, at least 22px tall). It can hold small inline items such as the year or a status tag.
2. **h1** (38px), 8px below.
3. **Nothing else:** no subtitle or description line. Page-level facts (who prepares, who approves, history) sit to the right of the title, bottom-aligned, in one bordered group with dividers.

---

## 7. Components

Every component below already exists in `ds-b.css`. Reuse it rather than restyling.

### Panel `.card`
- White, 1px `--b-bd`, 18px radius, padding 22px 24px, no shadow.
- `.card.pad-0` is for content that runs to the edge, such as tables.
- The header `.card-h` holds a 16px h2 on the left and actions on the right.
- A selected or current panel only darkens its border (ink at 50%).

### Figure strip `.b-figs`, `.bd-kpi`, `.bd-strip`, `.g4`
- One bordered panel split into cells by `--b-line` hairlines. Never use separate boxes.
- Each cell has a label (12.5px sub) above the value (30–32px ink, tabular), with an optional line underneath (12.5px sub, a delta pill or a mini bar).
- On narrow screens it reflows to 2 columns, then 1, and the dividers switch from vertical to horizontal.

### Table `.tbl` (inside `.card.pad-0`)
- **Header:** a band in `--b-head` with a 1px top line and a stronger `--b-bd-2` bottom line. 12px, 600, `--b-sub`, sentence case.
- **Rows:** 13px with `--b-line` separators and no line on the last row. Hover fills `--b-hover`.
- First and last cells sit 22px in from the panel edge. Key cell text is `strong` (500, ink).
- **Density:** cells have 9px top and bottom padding. A one-line row is about 38px, and a row with a grey second line is about 52px.
- **Second lines:** add a grey second line (`.sub`) only when it carries real information, such as "formerly …" or a changed parent. Never use it to restate what the layout already shows.
- **Short values stay on one line:** dates, codes, names and countries don't wrap. Give the main text column a minimum width and keep headers short ("Code", not "Company code"), so the table fits its card without sideways scrolling.
- **Automatic help:** `ds-b.js` (tblDense) tries each short column on one line and keeps that only when the table gets shorter.
- Sticky headers are opaque and keep their bottom line.
- Numeric columns are right-aligned and tabular. A total row is 600 ink with no separator.

### Buttons
| Class | Look | Rule |
|---|---|---|
| `.btn.primary` | Solid green, `--b-on-ink` text, 600. A trailing arrow nudges right on hover. | One per area |
| `.btn` | Transparent with a 1px `--b-bd-2` border and ink text. Hover gives a grey fill and a darker border. | Secondary actions |
| `.btn.ghost` | No border; a grey fill on hover | Quiet actions |
| `.btn.ai` | Violet-line outline that turns full violet on hover | Anything that calls the assistant |
| `.btn.danger` | Red text | Destructive |
| `.btn.sm` | Padding 6px 11px | Dense rows |

- Every button has an 8px radius and padding of 8px 14px.
- A disabled primary button is a grey track with faint text, not a faded green.
- When the user's role cannot act, the button sits at 55% opacity.

### Inputs `.input`, `.select`, `textarea.input`
- White, 1px `--b-bd-2`, 8px radius, padding 9px 12px, 13.5px ink.
- Hover darkens the border. **Focus is an ink border with no ring or glow.**
- Disabled inputs use the `--b-head` fill with normal text colour (still readable).
- The label sits above (12.5px, 500, `--b-sub`).
- **Inline-edit text** (for example a rationale typed in a table) is borderless until hover. It gets an ink border on focus, autosaves, and shows a short green "Saved".

### Tabs (view switches)
- `.tabs`, `.sub-seg` and `.seg-t[role=tablist]` are underline tabs: 13.5px sub text, ink and 600 when active, 24–26px apart, on a 1px `--b-bd` baseline.
- The 2px ink bar slides between tabs.
- Counts appear in a small mono pill (track fill), amber when they need action.

### Segmented control (small choices)
- A `.seg-t` without a tablist role, or a `.seg`. It is an outlined group: 1px `--b-bd-2`, 9px radius, 3px padding.
- The selected option is **filled ink** with `--b-on-ink` text. It is used for small toggles such as units, periods or Example / Blank.

### Choice tiles `.radio-card`
- A transparent tile with a 1px `--b-bd-2` border, a 10px radius and a radio dot on the left.
- **Selected:** the border turns ink and the dot fills to a thick ink ring. No background colour.

### Chips `.chip`
- Pills with a 1px `--b-bd-2` border.
- **Pressed:** a track-grey fill, ink text, 600 and no border.

### Switch
- The checked state is ink, not green.

### Status
| Element | States |
|---|---|
| `.state.k-approved` | Green soft fill, green text |
| `.state.k-submitted` | Amber soft fill, amber text |
| `.state.k-returned` | Red soft fill, red text |
| `.state.k-draft`, `k-ready`, `k-none` and any other | Track-grey fill, text colour; grey dot or ring |
| `.badge.ok` / `.badge.warn` / `.badge.bad` | Soft green / amber / red; 11.5px, 500 |
| `.b-st` | Outlined pill with a small dot. `.ok` is green soft; `.warn` is amber soft with a pulsing dot. |
| `.delta.down` / `.delta.up` | Green / amber pill with an arrow (for emissions, down is good) |

These pills are the **only** soft-tinted elements in the system.

### Banner `.banner`
- A white panel with a 1px border and a 12px radius, with padding of 14px 18px.
- The 3px left edge shows the meaning: green `ok`, amber `warn`, red `bad`, ink `info`, grey default.
- It is never a tinted background.

### AI
- **AI panel / AI band:** a white panel with a violet-line border and a 3px violet left edge (a gradient on the dashboard band).
- **Icon tile:** violet at 10% behind a violet icon.
- **Tag:** an outlined violet pill.
- **Suggested questions:** outlined rows that turn violet on hover, with the arrow nudging right.
- **Ask box:** a dashed `--b-bd-2` field on the hover fill, with a violet icon.
- AI text is written from the computed figures shown on the page. Key numbers are bold ink.

### Stepper (multi-stage pages)
- Sticky under the top bar on a translucent page background.
- Items are 13px and have a mono number in a 22px circle:
  - **Current:** ink ring.
  - **Done:** green soft fill.
  - **Needs attention:** amber ring.
- A small status line sits under each label. A 2px ink bar slides under the current item.
- Each stage section opens with its **mono number** (`01`) in a 44px gutter, then a 24px h2 and a `.b-st` status pill.

### Divided list rows (assignment grid, checklists)
- One bordered panel with a header band (12px sub), then rows split by `--b-line` that turn grey on hover.
- A row with a gap shows the amber 3px left edge.
- Small square marks (32px, 8px radius, 1px inset border, mono letter) identify sections.
- A key-value block inside a panel is a list of `kv` rows with dividers, not a nested box.

### Evidence ledger (row-level work)
- Each row has a status circle (grey ring, then amber ring when partial, then green tick), the item (mono id above a 13.5px description), a drop zone, and an inline rationale field.
- **Drop zone:** dashed `--b-bd-2`, 10px radius. It turns ink on hover or drag-over.
- **Attached file:** an outlined chip with a remove button that turns red on hover.
- **Header progress:** a segmented bar of 9px × 18px cells (track, amber at 55% for partial, green for done).

### Split view (work console)
Use it for any page where people work through a list: data collection, and a disclosure's datapoints.
- **Left:** a compact list. Each row has a code or number, a one-line title, a short preview, a thin progress bar, and a count or "Your turn" tag for what waits for the viewer.
  - The selected row has a 6% ink fill and a 2.5px ink bar on its left edge.
  - The arrow keys (and J/K on the datapoint page) move the selection.
- **Right:** the selected item, with its header, figures and actions:
  - the rows waiting for the viewer come first;
  - actions sit on each row: the row's main action is an outlined green button, and "Approve all ready" is the one solid one;
  - on the datapoint page, the answer (or the form) comes straight under the question, labelled "Answer" or "Your answer", then the status and actions, then one line saying who edits it.
- **Scrolling:** both panes are sticky below the top bar and scroll on their own, with a height of `100vh − top bar − 24px`. The page itself hardly scrolls.
- **Under 1100px:** the two panes stack.
- **Lists:** don't let a list grow the page; put it in a pane.

### Kanban
- Columns are transparent with a border and an 18px radius. Cards are white, with a border and a 10px radius, and lift 1px on hover.
- Waiting cards are dashed and transparent. "Mine" carries a 3px green left edge.

### Menus and popovers
- A white panel with a border and a 12px radius, 6px padding, and items with an 8px radius on a grey hover.
- The selected item gets the grey hover fill.

### Toast
- Uses the base style in light mode. In dark mode it inverts to a light fill (`#edf2ee`) with dark text.

---

## 8. Data visualisation

**Rules**
- Charts show only real prototype data, such as collection statuses, the E1-6 totals and the reporting calendar dates.
- In a blank start, label them **Example figures**. Label any illustrative split, for example a monthly split of an annual total, as illustrative. The parts must still add up to the reported total.
- Show emissions only to roles that may open Calculations or Report.
- Every chart has a legend (9–10px rounded squares with 12px labels) or direct labels. Figures in legends use mono.

| Chart | Spec |
|---|---|
| **Gauge** (half circle) | 112 × 64px, 10px stroke, track `--b-track`, value green, round caps. An 18px figure and an 8.5px uppercase caption sit inside. |
| **Readiness rings** | 68px. A 2.6-unit stroke on a 36-unit viewBox (about 5px), which must stay inside the viewBox or the ring is clipped flat. Ink while in progress, green when complete. 13.5px % centred in the ring, then the name and owner avatar below. Three to a row. Clickable, with a grey hover. |
| **Donut** | 128px with a 6px stroke and segments in `--cat1..3`. The total (20px) and unit sit in the hole, with the legend beside it. |
| **Stacked status bars** | 12px tall, 4px radius, 2px gaps between segments. Grid of name (112px), bar, then a mono count (82px). |
| **Horizontal bars** | 8px tall in ink on an ink-6% track, with a mono value on the right. |
| **Monthly columns** | Stacked `--cat1` / `--cat2`, dashed gridlines (`3 4`, `--b-line`), mono axis labels at 10.5px. Hovering dims the other months. |
| **Tooltip** | An ink panel with a 12px radius and on-ink text at 12px. Series rows have colour keys and tabular values, with the total under a divider. |
| **Timeline** | A 2px axis with the done part in ink. Milestones are 14px dots: green when past, amber ring when soon, ink ring when upcoming. Labels alternate above and below. "Today" is a dashed ink line with an ink pill label and a pulsing dot. Under 760px it becomes a vertical list. |
| **Mini bar** | 6px, inside KPI cells |

---

## 9. Dark mode

- `html.b-dark` switches the theme. The choice is stored in `localStorage` as `b-theme` and applied by a preload script before first paint, so there is no flash.
- **Every `--b-*` token flips.** The shared base tokens (`--bg`, `--surface`, `--ink`, `--brand`, `--ok`, `--ai` and so on) are pointed at dark values, so older components follow.
- Soft fills become the meaning colour at 14% opacity instead of pastel hex.
- Selected tiles and banners that the base styles paint white become `--b-hover` with an ink border.
- Avatars are slightly desaturated and images sit at 92% opacity.
- The data-heavy screens are the reason this exists: check every new component in both themes.

---

## 10. Responsive

| Breakpoint | Change |
|---|---|
| ≤ 1180px | The KPI band goes to 2 columns. Two- and three-up panel grids stack. |
| ≤ 1100px | The stage indent is removed. List-row headers hide and rows become cards with inline labels. The AI band stacks. Strips go to 2 columns. The ledger becomes stacked rows. |
| ≤ 960px | The sidebar becomes a 300px drawer. |
| ≤ 760px | The h1 drops to 28px and the page padding to 28 / 56. Tabs and stepper scroll sideways without a scrollbar. Forms and tiles go to one column. The timeline becomes a list. |

There must be no sideways page scroll at any width down to 390px (`document.documentElement.scrollWidth - innerWidth` must be 0).

---

## 11. Content rules

- Use British English and sentence case.
- No subtitles, helper paragraphs or side notes unless the user needs them to act.
- Codes appear exactly as the regulation writes them (`E1-6`), in mono.
- Use en-GB number formatting. Units are small and faint after the figure.
- Spell out role names in full (for example "Company administrator", not "Ad").

---

## 12. Do and don't

| Do | Don't |
|---|---|
| Use white panels on the soft page with 1px translucent ink borders | Use grey cards on a grey page, or heavy drop shadows |
| Use one divided grid for a group of figures | Use boxes inside boxes |
| Use one green button per area | Use green for selection, tabs, headers or decoration |
| Show selection with ink text, a grey fill or an ink underline | Use pastel-green washes, thick rings or coloured top stripes |
| Use a 3px left edge for a banner's meaning | Use tinted banner backgrounds |
| Use a violet outline for AI | Use solid violet fills |
| Use tabular, mono-aligned figures | Use proportional numbers in columns |
| Draw charts from real data, labelled when they are examples | Use placeholder or empty chart boxes |
| Use motion once, on entry, respecting reduced motion | Use looping decoration (only the attention and "today" pings loop) |
| Use tokens for every colour | Hard-code `#fff`, `#f3f4f6` or pastel hex |

---

## 13. Using it in code

- Add `class="ds-b"` to `<body>` and `data-page="<name>"` for page-specific rules.
- Load `assets/ds-b.css` after `styles.css`, and `assets/ds-b.js` after `app.js`.
- Add the theme preload in `<head>`: read `localStorage['b-theme']` and add `b-dark` to `<html>`.
- Put page-only styling in a `<style>` block in that page, with every selector prefixed `body.ds-b[data-page="<name>"]`. Shared changes go in `ds-b.css` only.
- **Hooks provided by `ds-b.js`:**
  - `data-reveal` and `--d` for staggered entry;
  - `data-b-num` and `data-dec` for count-ups;
  - the `.in` class, which CSS uses to start chart animations;
  - `DSB.toB(url)`, which keeps navigation on B pages.
