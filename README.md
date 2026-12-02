# Circolis Phase 2 · clickable prototype

A static, clickable prototype of the Circolis ESG reporting platform for the Howden pilot. It follows the five-step flow from organisation to report, then the audit trail. All data is invented ("Kestrel Insurance Group" stands in for Howden).

## How to view it

Open `index.html` in a browser, or serve the folder with any static web server. No build step is needed. The demo guide on `index.html` explains how to walk through the flow.

## Design B (A/B test)

Open `index-b.html`: a landing page with one sign-in and two ways in.

- **Company workspace:** pick a person; each role lands on its own pages.
- **Circolis platform:** the list of customer companies.

Every B page has a Design A | B switch and a light/dark theme. The design rules are in `assets/DESIGN-B.md`. The earlier demo guide is `guide-b.html`.

## Hosting (Netlify, private)

Every address shows the access-code page (`/code`) until the right code is entered. The check runs on Netlify's servers (`netlify/edge-functions/gate.js`), so pages, scripts and files are not served without it. After the code, `/` opens the landing page (`index-b.html`).

1. In Netlify, choose Add new site, then Import an existing project, and pick this repository and the `latest` branch. Leave the build command empty; the publish directory is `.`.
2. In Site configuration, then Environment variables, add `ACCESS_CODE` with the code you share. Then redeploy.
3. To change the code, edit `ACCESS_CODE` and redeploy. Everyone has to enter the new code. Access lasts 7 days per browser, and `/code?out` signs a browser out.

The code never goes in the files or on GitHub. Without `ACCESS_CODE` the site serves nothing.

## Branches

| Branch | Contents |
|---|---|
| `main` | The product screens only. Use this branch to review or host the flow. |
| `dev` | Every file, including internal working pages. |
| `latest` | Everything in `dev` plus Design B: a `-b.html` version of every page, the sign-in landing page and the platform console. |

## Notes

- Each step starts blank and opens when the step before it is done. "See an example in progress" fills every step with sample data.
- "Reset demo" (in the menu under the user's name) clears your clicks. They are kept only in your browser.
