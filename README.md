# Re-Encoded Vocabulary

An interactive multi-subject glossary that re-encodes core concepts through 8 interchangeable lenses—allowing you to learn complex terms translated into analogies you already understand (Medical, Sports, Pop Fantasy, Tabletop Games, Culinary, Pop Culture, Motorsport, and Video Games).

The application is a static site with no build step and no package dependencies: `index.html` is a small shell that loads plain files (see [Project layout](#project-layout)). It also works when opened straight from disk (`file://`). It has a single external CDN dependency—Supabase—which is used only for the shared leaderboard; if offline or unavailable, the site degrades gracefully and continues to work perfectly.

The Supabase UMD bundle is deliberately pinned to `@supabase/supabase-js@2.111.0`
and protected with a SHA-384 integrity hash. Re-hash the exact asset whenever
upgrading that dependency. See [the Supabase setup guide](docs/supabase-setup.md)
for schema, RLS, and fork configuration details.

You can view the live site at [https://irgendjemandkeinkorper.github.io/re-encoded-vocab/](https://irgendjemandkeinkorper.github.io/re-encoded-vocab/).

---

## Features & Modes

The application features five interactive modes designed for deep learning, active recall, and inspection:

1. **Glossary Mode (The Grid):** Browse cards by subject and category, search for terms, filter by starred items, and tap any card to flip it and view its analogy translations.
2. **Study Mode (Flip-Cards):** A focused study deck experience. Star terms in the glossary to build a custom study stack, then flip through them front-to-back to master them.
3. **Quiz Mode (Active Recall):** Test your knowledge with typed answers. Track your score and maintain a streak—hitting a streak of 5 or more activates a 2x point multiplier.
4. **Leaderboard:** View high scores and submit your quiz results to a persistent leaderboard backed by Supabase (grouped by subject).
5. **Code Lab:** A segment-by-segment guided walkthrough of the site's own core javascript functions, re-narrated through the lens system to show how the app itself works.

---

## Hosting on GitHub Pages (Free, ~5 minutes)

Since the site is plain static files with no build step, hosting is simple.

### 1. Create a repository
- Go to [github.com/new](https://github.com/new).
- Name it anything (e.g. `re-encoded-vocab`).
- Set it to **Public** (required for free GitHub Pages).
- Click **Create repository**.

### 2. Upload the files
- On your new repository page, click **Add file → Upload files**.
- Drag in `index.html` plus the `css/`, `js/`, and `data/` folders (and `assets/`, `manifest.webmanifest`, `sw.js` if you want the icons and PWA files).
- Scroll down and click **Commit changes**.
*(Or via Git: `git add . && git commit -m "Add site" && git push`)*

### 3. Enable GitHub Pages
- In your repository, go to **Settings → Pages** (in the left sidebar).
- Under **Build and deployment → Source**, select **Deploy from a branch**.
- Under **Branch**, select `main` and `/ (root)`, then click **Save**.
- Wait about a minute—GitHub will provide a live URL, usually:
    `https://yourusername.github.io/re-encoded-vocab/`

### Setting up your own leaderboard

The public demo's Supabase project is not a reusable backend for forks. Create
your own project, run the SQL in [docs/supabase-setup.md](docs/supabase-setup.md),
then replace `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `js/supabase-config.js`. Keep Row
Level Security enabled: the browser is an untrusted client and can submit
arbitrary requests directly, so leaderboard integrity is enforced entirely
server-side. Reads are public; the only write path is the
`submit_leaderboard_score` database function, which re-checks every value
against the quiz's actual scoring math and rate-limits submissions per client
IP. There are no anonymous insert, update, or delete policies on the table.
Even so, treat the leaderboard as low-stakes: a plausible fake score within
those bounds cannot be distinguished from a real one.

---

## Customizing and Editing Content

### Project layout

| File | What lives there |
|------|------------------|
| `index.html` | Page shell: markup, CSP, the inline theme bootstrap (kept inline so dark mode applies before first paint), and the script/style tags. |
| `css/styles.css` | All styles and design tokens. |
| `data/glossary.js` | `DATA`: every glossary term. Content-only edits go here. |
| `data/code-walks.js` | `CODE_WALKS`: Code Lab walkthroughs. |
| `js/supabase-config.js` | Leaderboard Supabase URL and public anon key. |
| `js/app.js` | Application logic, plus `SUBJECTS`, `CATS_BY_SUBJECT`, `COLOR_MAP`, and `LENS_OPTIONS`. |

The data files are classic scripts, not JSON fetched at runtime. That keeps the site working from `file://` with a synchronous startup. Script order in `index.html` matters: `data/*.js` must load before `js/app.js`. You do not need any build tools or package managers: edit a file and refresh your browser.

### Top-level Structure & Subjects
The top-level tabs and subjects are defined by the `SUBJECTS` array in `js/app.js`:
```js
const SUBJECTS = [
  {key:'coding', label:'💻 Coding & QA'},
  {key:'philosophy', label:'🏛️ Philosophy'},
  {key:'school', label:'🎓 School Subjects'},
];
```

The filter categories shown for each subject are controlled by `CATS_BY_SUBJECT`:
```js
const CATS_BY_SUBJECT = {
  coding: [
    {key:'all', label:'All'},
    {key:'python', label:'Python'},
    {key:'qa', label:'QA / SDLC'},
    // ...
  ],
  // ...
};
```

Card accent colors are mapped using `COLOR_MAP`:
```js
const COLOR_MAP = {
  python: 'python',
  qa: 'qa',
  // ...
};
```

---

### Adding or Editing Terms
Glossary entries live in the `DATA` array in `data/glossary.js`. To add a new term, append an object to `DATA` following this schema:

```js
{
  subject: "coding",          // The subject key matching a key in the SUBJECTS array
  term: "Try / Except",       // The term name
  cat: "python",              // The category key matching an entry in CATS_BY_SUBJECT
  sub: "Structure",           // Subgroup label shown as a tag on the card
  def: "Attempt an action, and have a fallback plan ready if it fails, instead of the whole program crashing.",
  analogy: "A contingency protocol — you hope you don't need it, but if the standard approach hits a complication, there's a planned fallback instead of the whole case falling apart.", // Serves as the default/Medical analogy
  ex: "try:\n    dose = weight / 0\nexcept ZeroDivisionError:\n    dose = 0", // Optional code/text example (omit if none)
  lenses: {                   // Analogies for the other 7 interchangeable lenses
    sports: "Attempting a risky play, with a backup formation ready in case it doesn't work.",
    fandom: "Casting a spell with a counter-curse ready, in case the first one backfires.",
    ttrpg: "Attempting a risky action with a fallback plan the party's already agreed on if it fails.",
    cooking: "Trying a new technique with a backup dish ready in case it doesn't turn out.",
    millennial: "Sending a risky text with a 'jk' follow-up ready in case it lands wrong.",
    f1: "Attempting an overtake with a fallback line planned in case it doesn't stick.",
    gaming: "Attempting a risky boss strategy with a revive item ready in case it goes wrong."
  }
}
```

#### Supported Lens Keys
The site supports the following lens keys from the `LENS_OPTIONS` array:
- `medical` (Medical - 🩺) — *Falls back to the `analogy` property of the term*
- `sports` (Sports - 🏀)
- `fandom` (Pop Fantasy - 🪄)
- `ttrpg` (Tabletop Games - 🎲)
- `cooking` (Culinary - 🍳)
- `millennial` (Pop Culture - 📼)
- `f1` (Motorsport - 🏎️)
- `gaming` (Video Games - 🎮)

*Note: If any optional lens is omitted from a term's `lenses` object, the UI will fall back to displaying the default Medical analogy (`analogy` property).*

#### Optional progressive depth
A term can add a `depth` object so learners can unfold the explanation in steps instead of reading one fixed block:

1. **Quick definition**: `def` (card front)
2. **Explain it through my lens**: the active lens analogy (card back)
3. **Go deeper**: `depth.deeper`, the mechanism, a nuance, or a common misconception
4. **See it in practice**: the term's `ex` (if any) plus `depth.practice`, a short walk-through of the example or a real-world scenario

```js
depth: {
  deeper: "Catch only the errors you expect. A bare `except:` also swallows typos and genuine bugs...",
  practice: "Dividing by zero raises `ZeroDivisionError`; the except branch catches that one error..." // optional
}
```

- `deeper` is required for the depth controls to appear. `practice` is optional; the practice step shows if the term has `practice` text or an `ex`.
- Text is plain and HTML-escaped. Wrap identifiers in backticks to render them as inline code.
- Keep each field to 2–4 sentences, lens-neutral (the lenses already carry the analogies), and accurate enough to survive a subject-matter review.
- Terms without `depth` render exactly as before: no empty controls.

**State rules.** The depth level is remembered per term while the page is open. It survives lens changes, search and filter changes, and moving between the Glossary and Study views. Switching subject resets every term to the quick view, and nothing persists across reloads. The controls are standard disclosure buttons (`aria-expanded`, `aria-controls`), and collapsed steps use `hidden`, so assistive technology does not announce them early.

---

### Adding or Editing Code Lab Walkthroughs
The interactive walkthroughs inside the Code Lab are configured within the `CODE_WALKS` array in `data/code-walks.js`. Each walkthrough is structured as an object containing segments of code mapped to plain explanations and lens-specific analogies.

To add a new walkthrough, append an object to `CODE_WALKS` matching this shape:

```js
{
  id: 'get-lens-text',
  title: 'getLensText(d, key)',
  summary: 'The heart of the whole site: turn one idea into whichever world you picked.',
  segments: [
    {
      code: 'function getLensText(d, key){',
      plain: 'Take a term (d) and a lens key like "f1", and hand back the right retelling of it.',
      lenses: {
        f1: 'The strategy call: given the car and the tyre compound you\'ve chosen, decide which race plan to run.',
        fandom: 'A spell that takes a subject and a House, and returns the version taught in that House.',
        gaming: 'A skin-swapper: feed it a character and a cosmetic, get back that character wearing it.',
        cooking: 'A recipe adapter: give it a dish and a cuisine, get the version cooked that way.',
        sports: 'The commentator: hand them a play and a sport, they call it in that sport\'s language.',
        medical: 'Intake: given a patient and a specialty, route them to the right specialist\'s notes.'
      }
    },
    {
      code: '  if (key === \'medical\') return d.analogy;',
      plain: 'If the chosen lens is the default one, just return the original analogy unchanged.',
      lenses: {
        f1: 'No aero package selected — send the car out in base setup, exactly as it was built.',
        fandom: 'The plain incantation, before you Transfigure it into any other form.',
        gaming: 'Default skin requested — return the character with no cosmetic applied.',
        cooking: 'House style ordered — serve the dish the original way, no cuisine swap.',
        sports: 'The neutral call, before any sport-specific slang gets layered on.'
      }
    }
  ]
}
```

#### Code Lab Analogy Guidelines:
- Each segment has a `plain` explanation (the standard technical/literal meaning).
- Under `lenses`, specify translations corresponding to the 8 lens keys (`medical`, `sports`, `fandom`, `ttrpg`, `cooking`, `millennial`, `f1`, `gaming`).
- **Rule:** Any lens key omitted from a segment's `lenses` object will display a "translation coming soon" message in the Code Lab interface. To ensure a polished user experience, please attempt to provide analogy mappings for all 8 keys in every segment.
