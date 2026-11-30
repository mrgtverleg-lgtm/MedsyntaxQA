# Features

> **What this file contains:** a list of what the Medsyntax editor can do today (query input, syntax visualisation, syntax checks, the scope-driven editor, sharing, embedding and tooling), followed by a TODO list of open bugs, testing tasks, code-quality items, documentation tasks and ideas. Update the feature sections when a feature changes, and tick off or add TODO items as work is done.

Medsyntax is a syntax assistant for (medical) search engine queries with a scope-driven editor.

## Query input
- Query title field and query text area (auto-resizing)
- Clear button to reset the query
- Demo button that loads an example query

## Syntax visualisation
- Live parsing and rendering of the query into a nested visual structure
- Highlights for:
  - Boolean operators: `AND`, `OR`, `NOT`
  - Round brackets `( )` and square brackets `[ ]`
  - Quoted phrases `"..."`
  - Proximity/NEAR operators
  - Embase-style field syntax
- Colour or greyscale display mode

## Syntax checks (warnings)
- Unbalanced `(` / `)` brackets
- Unbalanced `[` / `]` brackets
- Odd number of quote signs
- Duplicate `OR` / `AND` operators
- Ambiguous mixing of `AND` and `OR` at the same bracket level

## Scope-driven editor
- Hover over the visualisation to pick the scope of an edit (highlighted)
- Click to open a dynamic input field for that scope
- `Enter` confirms the edit; clicking outside cancels it
- Animated demo GIF and quick guide in the help modal

## Sharing
- Query and title are compressed (LZString) into the URL, so links are shareable
- Loading a URL restores the query and title
- Copy-query and copy-link buttons (clipboard)

## Embedding
- iframe-resizer support for embedding in other pages

## Tooling
- Playwright end-to-end tests (`npm run pw-test`, `npm run pw-test-ui`)
- GitHub Pages deployment via `.github/workflows/static.yml`
- Qodana code analysis config
- `workspace/`: MedsyntaxQA (Query Augmentation) experimental version (v0.1)
- The site's base address (`index.html`) redirects to the Medsyntax Framework (`framework/`); the Medsyntax app itself is `medsyntax-app.html`

---

## TODO

### Bugs / code questions
- [ ] Verify the `savedLatestInputTime !== latestInputTime` check in `afterParseFunction` actually works (`medsyntax-app.html` TODO)
- [ ] `scripts/key-commands.js` is a stub (only `console.log`s); implement keyboard commands or remove it

### Testing
- [ ] Rename `playwright/example.spec.ts` to something descriptive
- [ ] Add tests for each syntax warning (brackets, quotes, duplicate/ambiguous operators)
- [ ] Add tests for URL sharing (query/title restored from link)
- [ ] Add tests for copy buttons, clear button and greyscale mode
- [ ] Add tests for cancelling an edit (click outside the dynamic input)
- [ ] Run Playwright tests in GitHub Actions

### Code quality
- [ ] Move inline `<script>` blocks from `medsyntax-app.html` into separate JS files
- [ ] Give generic functions clearer names (e.g. `myFunction`, `myForm`, `myRadios`)
- [ ] Host jQuery locally or add an SRI hash to the CDN `<script>`
- [ ] Remove or reduce commented-out `console.log` calls

### Docs / housekeeping
- [ ] Update `README.md` (still says "medsyntaxexperimental"; add usage and dev instructions)
- [ ] Document how `workspace/` (MedsyntaxQA) relates to the main app

### Ideas
- [ ] Support more search engine syntaxes (PubMed, Ovid, etc.)
- [ ] Undo/redo for scope edits
- [ ] Accessibility: keyboard navigation for the scope editor
