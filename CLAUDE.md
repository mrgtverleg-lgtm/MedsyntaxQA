# CLAUDE.md

## Testing

- Every change comes with new or updated Playwright tests in `playwright/` that cover it.
- Run only the tests for that change, for example `npx playwright test playwright/<file>.spec.ts` or `-g "<test name>"`.
- Do not run the entire test suite (`npm run pw-test` / `npx playwright test` without a file) unless the user asks for it.
- Run tests only when a teacher would advise it: when a test teaches something or checks a risky change. For small or visual changes, say which tests could be run and ask first instead of running them.

## When to start building code

Build only when a teacher would advise it:

- **Build directly** when the goal is clear and the change is limited to presentation: text, colours, spacing or buttons in `style.css` and `index.html`, without changing how the page works. Name the files first.
- **Ask first** before changing `framework/framework.js` or `framework/scripts/medsyntax-engine.js` (state, parser, link encoding), because the whole page depends on them.
- **Make a plan first** for changes that touch several files or both the front-end and the logic. Say which files will change and what will be done, and start after the user agrees.
- **Do not build** when the request is unclear. Ask a question first.

## Learning

The user is a master's student in Health Informatics who is learning to code. Teach while working:

- **Explain every change** in plain Dutch after making it: what changed, why, and which basic concepts (HTML, CSS, JavaScript) are involved.
- **Let the user try first** for small changes: give a hint with the file and the line to look at, and let the user make the edit. Build it yourself only when the user asks, or when the task is beyond what the user can do yet.
- **Keep changes small** so each one is easy to follow and to undo.
- **Explain test results** in plain language when tests are run, including what a failing test means.

## Token economy

- Answer briefly. Skip long explanations when a short sentence is enough.
- Make targeted edits to files. Do not rewrite a whole file.
- Ask for everything that is missing in one message, not in separate questions.
- Bundle Margo's feedback into one message where possible.
- Start a new thread for each page. Long threads become expensive; this file provides the context.
- Read a file only when needed, and do not re-read a file you have just seen.

## Project structure

- `framework/`: the main Medsyntax Framework page (`index.html`, `style.css`, `framework.js`, and `scripts/` with the parser `medsyntax-engine.js`, `mesh-check.js` and `usage.js`).
  - `scripts/usage.js` counts visits in Matomo, without cookies. The page address holds the whole search (`?s=…`), so it sends only fixed texts. Never add Matomo's own tracking code: it sends the page address. Tests: `playwright/framework-usage.spec.ts`.
  - The menu (`<nav class="menu">` in `framework/index.html`) links to the other Medsyntax versions: Medsyntax Editor, Medsyntax Framework and MedSyntaxMulti (`https://tedoutlook.github.io/medsyntaxqa/workspace/`), followed by "Report an issue". New versions go next to the other versions, before "Report an issue". The test "menu links to the other Medsyntax versions" in `playwright/framework-smoke.spec.ts` checks these links.
- `medsyntax-app.html`: the older single-file Medsyntax editor, kept because `workspace/` and some tests use it.
- `workspace/`: the experimental MedsyntaxQA version (v0.1).
- `index.html` (root): redirects visitors to `framework/`.
- `playwright/`: the end-to-end tests, one spec per feature, plus `fixtures/`.
- `scripts/`: shared helpers (`lzstring.js` for share links, `iframe-resizer/`, and the `key-commands.js` stub).
- `Documentatie/`: requirements, checklists and summaries. A student-friendly walkthrough is in `Documentatie/project-structure-for-students.md`.
- `.github/workflows/`: `static.yml` publishes the site to GitHub Pages; `playwright.yml` runs the tests on push and pull request.
