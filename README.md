# Medsyntax

Medsyntax is a syntax assistant for (medical) search engine queries, with a scope-driven editor. It helps you write, check and share search strategies for databases such as PubMed, Embase, Ovid and EBSCO.

- **Live Framework:** https://mrgtverleg-lgtm.github.io/MedsyntaxQA/framework/
- **Version:** 1.0 (Framework is in development; see [FEATURES.md](FEATURES.md) for the current status)

## What is in this repository

| Folder or file | What it is |
|---|---|
| `framework/` | The Medsyntax Framework page (main product). |
| `medsyntax-app.html` | The older single-file Medsyntax editor. |
| `workspace/` | MedsyntaxQA (Query Augmentation), an experimental version v0.1. |
| `index.html` | Entry page: sends visitors to `framework/`. |
| `playwright/` | End-to-end tests. |
| `scripts/` | Shared helpers (LZString, iframe-resizer). |
| `Documentatie/` | Requirements, checklists and design notes. |

For a full overview, see [Documentatie/CLAUDE.md](Documentatie/CLAUDE.md) (technical) or [Documentatie/project-structure-for-students.md](Documentatie/project-structure-for-students.md) (introduction).

## Usage

1. Open the Framework page.
2. **Choose a framework:** pick a mnemonic such as PICO, PICOS, SPIDER or ECLIPSE (eight are built in), or start without a framework and name your own concepts.
3. **Build your search:** fill in the boxes. Medsyntax combines them with `AND`, `OR` or `NOT`, checks the syntax and shows the full query.
4. **Check and copy:** read the syntax warnings, then use the copy buttons for the query or a share link.

Shared links contain the whole search (`?s=…`), so a link opens the same search for someone else. Your own mnemonics are saved in your browser only; use *Copy as JSON* and *Import JSON* to move them.

## Development

### Requirements

- A modern browser (Chrome, Firefox, Edge or Safari).
- [Node.js](https://nodejs.org/) (LTS) and npm, for the tests.
- Python 3, for a local web server (optional).

### Install

```bash
npm install
npx playwright install chromium
```

### Run the site locally

From the repository root, start a local server:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080/framework/ in your browser.

Opening `index.html` directly from the file system also works, except that saving custom mnemonics does not work reliably in some browsers.

### Run the tests

Run only the tests for the part you changed:

```bash
npx playwright test playwright/framework-smoke.spec.ts
npx playwright test playwright/framework-smoke.spec.ts -g "<test name>"
```

To run the whole suite, use `npm run pw-test`. Other npm scripts:

| Command | What it does |
|---|---|
| `npm run pw-test` | Runs the whole test suite. |
| `npm run pw-test-ui` | Runs the tests in a visible browser window. |
| `npm run pw-codegen` | Records browser actions as Playwright test code. |

Tests also run automatically on every push and pull request (see `.github/workflows/playwright.yml`).

### Publishing

The site is published with GitHub Pages from the `main` branch (see `.github/workflows/static.yml`). Changes on other branches are not published until they are merged into `main`.

### Contributing

- Every change comes with new or updated tests in `playwright/`.
- Open work is listed in the TODO section of [FEATURES.md](FEATURES.md).
- Design decisions and requirements are in `Documentatie/`.

## Attributions

LZString is under MIT License from https://github.com/pieroxy/lz-string Copyright (c) 2013 pieroxy

iframe-resizer is under GPLv3 License from https://github.com/davidjbradshaw/iframe-resizer Copyright (c) 2013 David J. Bradshaw

The parser in `framework/scripts/medsyntax-engine.js` is derived from MedsyntaxQA and is licensed under GPLv3 (see the header of that file).
