# Projectstructuur Medsyntax: uitleg voor een masterstudent Health Informatics

Dit document beschrijft de opbouw van het Medsyntax-project op masterniveau: de architectuur, de ontwerpkeuzes, de dataflow, de externe afhankelijkheden, de teststrategie en de bekende beperkingen. Het is bedoeld als leesdocument, niet als instructiebestand voor een AI-assistent. De instructies voor de assistent staan in `CLAUDE.md` in de hoofdmap.

---

## 1. Probleemstelling en context

Zoekstrategieën voor systematische reviews en klinische literatuurzoekingen worden geschreven als gestructureerde queries in bibliografische databases (PubMed, Embase, Ovid, EBSCO, Cochrane). Die queries bevatten Booleaanse operatoren (`AND`, `OR`, `NOT`), haakjes, veldcodes (`[tiab]`, `[mh]`), nabijheidsoperatoren (`NEAR/3`, `adj3`, `N3`) en gecontroleerde vocabulaire-termen (MeSH, Emtree). Kleine syntaxfouten veranderen het resultaat aanzienlijk en zijn moeilijk te zien in platte tekst.

Medsyntax is een **syntax-assistent** die:

1. een query parseert en de structuur zichtbaar maakt (genest, gekleurd);
2. syntaxfouten en verdachte constructies signaleert;
3. een zoekstrategie opbouwt uit **frameworks** (PICO, PICOS, SPIDER, enzovoort) of uit vrije concepten;
4. controleert of gebruikte MeSH-termen bestaan;
5. queries deelbaar maakt via een gecomprimeerde URL-parameter.

Het project is een **statische webapplicatie**: er is geen server, geen database en geen account. Alle state zit in de URL of in de `localStorage` van de browser.

---

## 2. Mappenstructuur

```
MedsyntaxQA/
├── framework/                 Hoofdproduct: de Medsyntax Framework-pagina
│   ├── index.html             Pagina-skelet, menu, stapindicator, footer
│   ├── style.css              Stijlen van de pagina en de visualisatie
│   ├── framework.js           Applicatielogica: state, mnemonics, UI, links
│   ├── scripts/
│   │   ├── medsyntax-engine.js  Parser, syntaxchecks, klik-om-te-bewerken
│   │   └── mesh-check.js        MeSH-validatie via de NLM-API
│   └── README.md
├── medsyntax-app.html         Oudere, zelfstandige editor (één bestand)
├── workspace/                 MedsyntaxQA (Query Augmentation), v0.1, experimenteel
├── index.html                 Ingang: stuurt door naar framework/
├── playwright/                End-to-end tests (één spec per feature)
│   └── fixtures/              Testdata (bv. embase-multiline.json)
├── scripts/                   Gedeelde hulpcode
│   ├── lzstring.js            Compressie voor deellinks
│   ├── iframe-resizer/        Embedding in andere pagina's
│   └── key-commands.js        Stub voor sneltoetsen (nog niet geïmplementeerd)
├── Documentatie/              Requirements, checklists, ontwerpdocumenten
├── .github/workflows/
│   ├── static.yml             Publicatie via GitHub Pages
│   └── playwright.yml         Tests bij elke push en pull request
├── style.css                  Stijlen van de oudere app
├── package.json               Afhankelijkheden en npm-scripts
├── playwright.config.js       Testconfiguratie
└── qodana.yaml                Configuratie voor statische codeanalyse
```

### Verantwoording van de indeling

- **Scheiding per product.** `framework/` en `workspace/` zijn zelfstandige pagina's. Ze delen alleen de parser (`scripts/medsyntax-engine.js`), zodat een parserfix in één keer doorwerkt.
- **Oude app bewaard.** `medsyntax-app.html` blijft staan omdat `workspace/` en sommige tests er nog van afhankelijk zijn. Dit is bewuste technische schuld: de oude app wordt niet actief doorontwikkeld.
- **Documentatie naast code.** Ontwerpbeslissingen staan in `Documentatie/`, zodat de reden voor een keuze bij de code te vinden is.

---

## 3. Architectuur van de Framework

De Framework-pagina is opgebouwd uit drie lagen.

| Laag | Bestanden | Verantwoordelijkheid |
|---|---|---|
| **Presentatie** | `index.html`, `style.css` | Structuur en vormgeving. Geen logica. |
| **Domeinlogica** | `framework.js` | State, mnemonics, samenstelling van de query, linkcodering, de twee-stappenflow. |
| **Parser en validatie** | `scripts/medsyntax-engine.js`, `scripts/mesh-check.js` | Tekst analyseren, waarschuwingen genereren, MeSH valideren. |

De scripts laden in vaste volgorde: jQuery 3.6.0 → LZString → `medsyntax-engine.js` → `framework.js`. Later geladen code gebruikt globale functies uit eerder geladen bestanden; de volgorde is dus een afhankelijkheid.

### 3.1 State-model

De volledige zoekstatus is één JavaScript-object, gemaakt door `newState()` in `framework.js`. Het bevat onder meer:

- `db`: de gekozen database (bepaalt de syntaxregels);
- `elements`: de concepten van het gekozen mnemonic (sleutel, label, kleur, operator, opname ja/nee);
- `values`: de ingevoerde tekst per concept;
- `subs`: optionele onderverdeling van een concept in deelconcepten (*Split concept*);
- `step`, `panel`, `draft`: schermstatus.

Veranderingen gaan via functies die de state muteren en daarna `refresh()` aanroepen, die de weergave opnieuw opbouwt. Er is geen aparte reactive-framework-laag; dit is een bewuste keuze voor eenvoud en een kleine footprint.

### 3.2 Mnemonic-bibliotheek

De bibliotheek (`LIBRARY`) bevat acht ingebouwde mnemonics. Elke letter krijgt een kleur uit `PALETTE`. Kleuren zijn gekozen voor minimaal 4,5:1 contrast met witte tekst (WCAG 2.1 AA). Voor eigen kleuren berekent `inkFor()` de tekstkleur (zwart of wit) op basis van de luminantie.

Eigen mnemonics worden in `localStorage` bewaard onder de sleutel `medsyntax.myMnemonics.v1`. Ze reizen niet mee naar andere apparaten; delen gebeurt met *Copy as JSON* en *Import JSON*.

### 3.3 Query samenstellen

`compile(st)` zet de ingevulde concepten om naar één query. Per concept worden de ingevulde regels gecombineerd met de operator van het concept, en de concepten worden onderling verbonden met AND of NOT. De operatortekst hangt af van de database (`opText`, `dbOf`). Daarom is `NOT` in Embase anders geschreven dan in PubMed.

`searchLines(st)` levert dezelfde zoekstrategie als een genummerde lijst van regels, zodat de gebruiker per regel kan zoeken, zoals in de interfaces van de bibliografische databases zelf.

---

## 4. De parser (`medsyntax-engine.js`)

Dit is het technisch meest gevoelige onderdeel. Het bestand bevat een blok tussen `PARSER START` en `PARSER END` dat **letterlijk** uit MedsyntaxQA is overgenomen (regexen en `syntaxParser`). Alleen de waarschuwings-hooks zijn aangepast: die schrijven naar een verzamelaar in plaats van naar vaste DOM-id's.

### 4.1 Pijplijn

```
ruwe tekst
   │
   ▼  cleanQuery()           normaliseren van spaties en tekens
   ▼  maskQuotes()           tekst tussen aanhalingstekens buiten beschouwing laten
   ▼  bracketReport()        haakjes tellen en ongepaarde posities vinden
   ▼  syntaxParser / regexen  structuur (genest) opbouwen, HTML-spans maken
   ▼  extraChecks()           aanvullende controles (zie 4.2)
   ▼  runMedsyntax()          resultaat tonen in de target-box
   ▼  attachScopeEditor()     klik-om-te-bewerken koppelen
```

Het resultaat is HTML met `<div>`-elementen per niveau. Dit is de reden dat de regexen naar `</div>` en `<div` zoeken; het is een gedocumenteerde, maar fragiele koppeling. Een wijziging in de HTML-structuur vereist aanpassing van de regexen en dus zorgvuldige tests.

### 4.2 Waarschuwingen

De engine onderscheidt acht waarschuwingen uit het origineel (haakjes, aanhalingstekens, dubbele en gemengde operatoren) en vier extra controles (twee operatoren achter elkaar, een operator zonder term, lege haakjes, onbekende PubMed-veldcodes). Elke waarschuwing heeft een sleutel (`addFinding(details, key, text, at)`), zodat dezelfde melding niet twee keer verschijnt.

### 4.3 Nabijheidsoperatoren

Naast de symbolische operatoren (`NEAR/n`, `W/n`, `PRE/n`, `NEXT/n`) herkent de engine woordoperatoren per database: Ovid `adj`/`adj3`, EBSCO `N3`/`W3`, Cochrane `NEXT`/`NEAR`, Web of Science `SAME`. Woorden als *adjuvant*, *nearby* of *next generation* blijven gewone zoektermen. Dat gebeurt door de reguliere expressie `wordNearOpRe` te beperken tot exacte vormen en hoofdletters, behalve voor `adj`.

### 4.4 Klik-om-te-bewerken

`attachScopeEditor()` maakt van elk onderdeel van de query een doelwit. Bij hover wordt het bereik gemarkeerd, bij klik verschijnt een invoerveld voor dat bereik (`makeEditScope`, `onEnterDynamicInput`). `Enter` bevestigt, een klik erbuiten annuleert. De wijziging wordt teruggeschreven naar de broncode-tekst via `editedText()`.

---

## 5. Lijnsgewijs zoeken en importeren

`parseLineSearch(text)` leest een geplakte tabel met regels (zoals uit de geschiedenis van een databaseinterface) en herkent:

- regelnummers en verwijzingen (`#3`, `S5`), die worden opgelost naar eerdere regels;
- datums en limieten (`isDate`, `splitLimitLine`), die apart worden behandeld;
- thesaurustermen per database (`thesaurusTerm`).

Het resultaat wordt via `applyLineSearch()` in de state gezet. Dit is de meest complexe invoerroute; hij heeft daarom een eigen Playwright-spec (`framework-line-search.spec.ts`).

---

## 6. MeSH-validatie (`mesh-check.js`)

Deze module controleert of een zoekterm een bestaande MeSH-term is. Ontwerpkenmerken, deels expliciet als eisen benoemd in de code:

| Eis | Implementatie |
|---|---|
| Geen wachttijd voor de gebruiker | Time-out van 2 seconden (`TIMEOUT_MS`). Daarna geldt de controle als *niet beschikbaar*. |
| Beperkte belasting van de API | Maximaal 4 gelijktijdige verzoeken (`MAX_CONCURRENT`) en een debounce van 600 ms (`DEBOUNCE_MS`). |
| Geen herhaalde verzoeken | Resultaten worden in `localStorage` gecachet (`medsyntax.meshCache.v1`). Alleen *echt vastgestelde* resultaten worden gecachet; een storing wordt niet opgeslagen en later opnieuw geprobeerd. |
| Varianten van termen | `labelVariants()` probeert schrijfwijzen en bekende vormen (bv. Ovid-subkoppen). `osaDistance()` (Levenshtein-achtige afstand) helpt bij suggesties. |

De API is de SPARQL-endpoint van de NLM MeSH-vocabulary (`id.nlm.nih.gov`). De validatie is dus afhankelijk van een externe dienst: als die uitvalt, moet de pagina zonder fout blijven werken. Dat is ontworpen en moet getest blijven.

---

## 7. Externe afhankelijkheden

| Afhankelijkheid | Waarvoor | Risico |
|---|---|---|
| jQuery 3.6.0 (CDN) | DOM-manipulatie | Een CDN-storing breekt de pagina. Suggestie in de todo: lokaal hosten of SRI-hash. |
| LZString | Compressie van deellinks (`?s=…`) | Gelicentieerd onder MIT. Kopie in `scripts/`. |
| iframe-resizer | Embedding in andere pagina's | GPLv3. Let op de licentie bij distributie. |
| NLM MeSH SPARQL-API | Validatie van MeSH-termen | Externe dienst, met time-out en fallback. |
| Europe PMC | Zoekfunctie in een van de recente wijzigingen | Zie de commit `cb1df48`. |
| GitHub Pages | Hosting | Statische site, geen serverlogica. |

De engine zelf is **GPLv3** (zie de kop van `medsyntax-engine.js`). Het project heeft een `LICENSE`-bestand in de hoofdmap. Bij hergebruik van code moet die licentie worden gerespecteerd.

---

## 8. Links en delen

De volledige staat (mnemonic, concepten, titel, tekst) wordt geserialiseerd naar JSON, met LZString gecomprimeerd en als `?s=…` aan de URL toegevoegd (`buildLink`, `packState`, `unpackState`). Een gedeelde link opent direct in stap 2.

Dit ontwerp heeft twee consequenties:

- **Geen server nodig**, dus geen privacyrisico's door opslag van zoekvragen.
- **Lange links** bij grote queries. Er is geen limiet ingebouwd; browsers en sommige platforms beperken URL-lengte.

Oudere links met `?query=` of `?querytitle=` worden door de root-`index.html` doorgestuurd naar de oude editor op medsyntax.org.

---

## 9. Teststrategie

| Aspect | Keuze |
|---|---|
| Framework | Playwright (`@playwright/test`), in `playwright/` |
| Type | End-to-end, in een echte browser |
| Structuur | Eén spec per feature, zodat een fout meteen naar het onderdeel wijst |
| Testdata | `playwright/fixtures/` |
| Configuratie | `playwright.config.js`: `fullyParallel`, op CI geen parallellisme en twee herhalingen |
| Uitvoering | Lokaal: `npm run pw-test` (alles) of `npx playwright test playwright/<bestand>.spec.ts` (één bestand). CI: `.github/workflows/playwright.yml`, bij elke push en pull request. |

**Regel van het project** (uit `CLAUDE.md`): elke wijziging krijgt nieuwe of aangepaste tests, en alleen de tests die bij die wijziging horen worden gedraaid. De volledige suite wordt alleen op verzoek gedraaid. Dit is een keuze voor snelheid van de ontwikkelcyclus; de volledige suite draait in CI.

### Wat (nog) ontbreekt

In `FEATURES.md` staan open punten voor tests: syntaxwaarschuwingen per type, URL-delen, kopieerknoppen, de greyscale-modus en het annuleren van een bewerking. Dit zijn bruikbare onderwerpen voor een onderzoeksopdracht over testdekking.

---

## 10. Kwaliteit, beveiliging en onderhoud

- **Codeanalyse:** `qodana.yaml` configureert JetBrains Qodana.
- **Toegankelijkheid:** kleurcontrast volgens WCAG 2.1 AA; toetsenbordnavigatie voor de scope-editor staat op de wensenlijst.
- **Bekende technische schuld** (uit `FEATURES.md`):
  - de `afterParseFunction`-controle op tijdstempels is niet geverifieerd;
  - `scripts/key-commands.js` is een stub;
  - inline `<script>`-blokken in `medsyntax-app.html` moeten naar aparte bestanden;
  - generieke functienamen (`myFunction`, `myForm`) zijn onduidelijk;
  - jQuery wordt van een CDN geladen zonder SRI-hash.
- **Documentatie** (`README.md`) is nog niet bijgewerkt en verwijst naar de oude projectnaam.

---

## 11. Methodologische aandachtspunten voor onderzoek

Voor een masterstudent Health Informatics zijn dit de vragen die het project interessant maken:

1. **Validiteit van de syntaxcontrole.** Welk deel van de fouten die zoekexperts maken, wordt gedetecteerd? Een vergelijking met een referentieset queries is een mogelijk onderzoek.
2. **Reproduceerbaarheid van zoekstrategieën.** De lijnsgewijze weergave en de gedeelde links zijn bedoeld om een zoekstrategie reproduceerbaar te maken, zoals PRISMA-S vraagt. Hoe goed doet de tool dat?
3. **Databasespecifieke syntaxis.** Dezelfde strategie vertaald naar Embase, Ovid of EBSCO: waar gaat het fout? Dit is het kernthema van de `Documentatie/Requirements`-documenten.
4. **Gebruikerservaring.** `Documentatie/framework-user-tests.md` bevat 73 gebruikerstests. Een evaluatie met zoekexperts kan hierop voortbouwen.
5. **Privacy by design.** Doordat er geen server is, verlaten zoekvragen de browser niet. Dat is een sterk punt voor klinische en onderzoeksdata; de API-aanroepen naar NLM zijn het enige uitzonderingspunt en dat is in de code beperkt tot MeSH-termen.

---

## 12. Glossarium

| Term | Betekenis |
|---|---|
| **Boolean operator** | `AND`, `OR`, `NOT`: combineren van zoektermen. |
| **Nabijheidsoperator** | Vindt termen binnen een bepaalde afstand, bv. `NEAR/3`. |
| **Veldcode** | Beperkt een term tot een veld, bv. `[tiab]` (titel en abstract). |
| **MeSH** | Medical Subject Headings, de gecontroleerde vocabulaire van PubMed. |
| **Emtree** | De gecontroleerde vocabulaire van Embase. |
| **PICO(S)** | Population, Intervention, Comparison, Outcome (Study design). Een mnemonic voor klinische vragen. |
| **Mnemonic** | Een geheugensteun voor het structureren van een zoekvraag. |
| **Parser** | Programmadeel dat tekst omzet naar een gestructureerde weergave. |
| **State** | De volledige, op een moment bekende toestand van de applicatie. |
| **SPARQL** | Een querytaal voor linked data; de NLM MeSH-API gebruikt die. |
| **SRI** | Subresource Integrity: een hash die garandeert dat een CDN-bestand onveranderd is. |
| **Statische site** | Website zonder server-side logica; alleen HTML, CSS en JavaScript. |
| **End-to-end test** | Test die de applicatie in een echte browser doorloopt, zoals een gebruiker. |
| **WCAG** | Web Content Accessibility Guidelines: richtlijnen voor toegankelijkheid. |
| **LZString** | Compressiebibliotheek die de zoekstatus in een URL past. |

---

## 13. Leesvolgorde

1. `FEATURES.md`: wat de tool doet.
2. `framework/README.md`: de werking van de Framework-pagina.
3. `Documentatie/summary-and-learning-guide.md`: stap-voor-stap uitleg van de code.
4. `Documentatie/project-structure-for-students.md`: een eenvoudiger overzicht.
5. `framework/scripts/medsyntax-engine.js`: de parser, bij voorkeur met de pijplijn uit sectie 4 ernaast.
6. Eén spec in `playwright/`, bijvoorbeeld `framework-smoke.spec.ts`, om te zien hoe een feature wordt getest.
7. `Documentatie/framework-option-b-release-checklist.md`: wat er vóór publicatie moet gebeuren.
