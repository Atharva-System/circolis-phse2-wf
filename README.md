# Circolis Phase 2 · clickable prototype

A static, clickable prototype of the Circolis ESG reporting platform for the Howden pilot. It follows the five-step flow from organisation to report, then the audit trail. All data is invented ("Kestrel Insurance Group" stands in for Howden).

## How to view it

Open `index.html` in a browser, or serve the folder with any static web server. No build step is needed. The demo guide on `index.html` explains how to walk through the flow.

## Design B (A/B test)

Open `index-b.html`: a landing page with one sign-in and two ways in.

- **Company workspace:** pick a person; each role lands on its own pages.
- **Circolis platform:** the list of customer companies.

Every B page has a Design A | B switch and a light/dark theme. The design rules are in `assets/DESIGN-B.md`. The earlier demo guide is `guide-b.html`.

## Branches

| Branch | Contents |
|---|---|
| `main` | The product screens only. Use this branch to review or host the flow. |
| `dev` | Every file, including internal working pages. |
| `latest` | Everything in `dev` plus Design B: a `-b.html` version of every page, the sign-in landing page and the platform console. |

## Notes

- Each step starts blank and opens when the step before it is done. "See an example in progress" fills every step with sample data.
- "Reset demo" (in the menu under the user's name) clears your clicks. They are kept only in your browser.
