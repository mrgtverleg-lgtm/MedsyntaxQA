# Medsyntax: how this project is organised

This guide explains the project in plain words, for a health informatics student. You don't need to be a programmer to follow it.

---

## 1. What is Medsyntax?

When you search medical databases such as PubMed, Embase, Ovid or EBSCO, you write a **search query**: a string of terms, `AND`, `OR`, `NOT`, brackets and field tags. A small typo in brackets or operators can change your results a lot.

**Medsyntax** helps you build and check these queries. It:

- shows the query as coloured, nested boxes, so you can see its structure;
- warns you about common syntax mistakes (unbalanced brackets, odd quote signs, doubled operators);
- lets you build a search from a **framework** (for example PICO), one concept at a time;
- gives you a link you can share, with the query already in it.

---

## 2. The big picture

```
MedsyntaxQA/
├── framework/        ← the main thing: the Medsyntax Framework web page
├── medsyntax-app.html← the older Medsyntax editor (one page)
├── workspace/        ← an experimental version, "MedsyntaxQA" (v0.1)
├── index.html        ← the front door: sends visitors to framework/
├── playwright/       ← automatic tests that check the website works
├── scripts/          ← shared helper code (LZString, iframe-resizer)
├── Documentatie/     ← requirements, plans, checklists and summaries
├── .github/workflows/← automation that runs on GitHub
├── style.css         ← styles for the older app
├── package.json      ← the list of tools this project uses
└── CLAUDE.md         ← instructions for the AI assistant (rules for the code)
```

Think of it as a **website** (what visitors see) with **tests** (to check it still works), **documents** (to explain why things are the way they are) and **automation** (to publish it).

---

## 3. The three languages of a web page

Every web page is built from three kinds of files:

| File type | Language | Job | Analogy |
|---|---|---|---|
| `.html` | HTML | The structure: headings, buttons, boxes | The walls and rooms of a house |
| `.css` | CSS | The look: colours, fonts, spacing | The paint and furniture |
| `.js` | JavaScript | The behaviour: what happens when you click or type | The electricity and plumbing |

---

## 4. The main folders, one by one

### `framework/`: the Medsyntax Framework (the main page)

| File | What it does |
|---|---|
| `index.html` | The page itself: menu, steps, and the buttons. |
| `style.css` | The look of the page. |
| `framework.js` | Handles the framework cards (PICO, PICOS, SPIDER, and so on), the coloured boxes, the full query and the links. |
| `scripts/medsyntax-engine.js` | The **parser**: it reads a query, finds its structure, and runs the syntax checks. This is the "brain" for query checking. |
| `scripts/mesh-check.js` | Checks whether terms are real MeSH (medical subject headings) terms. |
| `README.md` | A short guide for this folder. |

**The two-step flow of the page:**

1. **Choose a framework.** A mnemonic such as PICO, or start without one.
2. **Build your search.** Fill in the boxes. The page joins them, checks the syntax and shows the full query.

### `medsyntax-app.html`: the older editor

The first version of Medsyntax, in a single file. It is kept because the `workspace/` version and some tests still use it.

### `workspace/`: MedsyntaxQA (experimental)

An experimental version, called *Query Augmentation*. It is in version 0.1 and uses the same parser as the framework.

### `index.html` (the root)

The front door. When someone opens the main address, this page forwards them to `framework/`. Old links with `?query=` go to the original Medsyntax editor on medsyntax.org.

### `playwright/`: the tests

Tests are small programs that open the page in a browser and check that it behaves as expected, for example: *"when I type two `AND` operators in a row, a warning appears."*

| File | What it checks |
|---|---|
| `framework-smoke.spec.ts` | The basic page loads and works. |
| `framework-and-parts.spec.ts` | Building a search from the parts. |
| `framework-field-codes.spec.ts` | Field codes and proximity operators. |
| `framework-line-search.spec.ts` | The line-by-line search. |
| `framework-mesh-check.spec.ts` | The MeSH check. |
| `framework-wip-notice.spec.ts` | The "under construction" pop-up. |
| `fixtures/` | Example data used by the tests. |

### `scripts/`: shared helper code

- `lzstring.js`: compresses the query into a short string for a link (the link then carries the whole search).
- `iframe-resizer/`: lets this page be embedded inside another web page without scroll bars.
- `key-commands.js`: a placeholder for keyboard shortcuts (not finished yet).

### `Documentatie/`: the documents

Requirements, checklists, user test cases and summaries. Start with `summary-and-learning-guide.md` if you want to understand the code step by step. The `.docx` files are the requirements for the MeSH and thesaurus pages.

### `.github/workflows/`: automation

Small instructions that GitHub follows automatically:

- `static.yml`: publishes the website on GitHub Pages.
- `playwright.yml`: runs the tests every time code is pushed.

### `.claude/`, `CLAUDE.md`

Notes for the AI assistant (Claude) that works on this project: the rules it must follow, such as "write tests for every change" and "run only the tests for that change."

---

## 5. Key terms

| Term | Meaning |
|---|---|
| **Query** | The search string you type into a database. |
| **Parser** | The part of the code that reads a query and understands its structure. |
| **Boolean operator** | `AND`, `OR`, `NOT`: they combine search terms. |
| **Proximity operator** | Finds words near each other, such as `NEAR/3` or `adj3`. |
| **Mnemonic framework** | A memory aid for a clinical question, such as **PICO** (Population, Intervention, Comparison, Outcome). |
| **MeSH** | The controlled vocabulary of PubMed (medical subject headings). |
| **Playwright test** | An automatic test that controls a real browser. |
| **GitHub Pages** | A free service that publishes the website from the GitHub repository. |
| **Branch** | A separate line of changes in git (the project's version history). Here: `Medsyntax-Framework`. |

---

## 6. How the parts fit together

```
You type or click
      │
      ▼
framework.js  ── builds the boxes and the mnemonic cards
      │
      ▼
medsyntax-engine.js  ── reads the query, finds errors and structure
      │
      ▼
the page shows: coloured boxes, warnings and the full query
      │
      ▼
the link  ── compressed with lzstring.js, so you can share it
```

---

## 7. Where to start as a student

1. Open the live page (`framework/`) and try the example buttons.
2. Read `FEATURES.md` for the full list of what the tool can do.
3. Read `Documentatie/summary-and-learning-guide.md` for a step-by-step explanation of the code.
4. Look at one test in `playwright/` and see how it checks a feature.
5. Try changing one warning text in `scripts/medsyntax-engine.js` and check the result in your browser.

---

## 8. Good to know

- **Keep the three layers apart:** change the look in CSS, the behaviour in JavaScript, and the content in HTML.
- **Tests come with changes:** every change should have a test that covers it.
- **Documentation is part of the project:** the `Documentatie/` folder records why decisions were made.
