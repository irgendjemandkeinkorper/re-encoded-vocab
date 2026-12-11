# The Field Chart: Design Philosophy

Re-Encoded Vocabulary is a translation instrument disguised as a field manual.
It should feel consulted, not scrolled; precise, not sterile; personal, not
arbitrary. The interface exists to help a learner move an idea from unfamiliar
territory into a mental model they already own.

## Core principles

### Translate the mechanism before decorating it

Every lens must preserve the underlying relationship, sequence, constraint, or
failure mode of the concept. A metaphor that is memorable but technically
wrong is a bug in the teaching system.

### Make the page feel like a working reference

The visual language should suggest a well-used chart, field guide, or reference
manual: paper-like surfaces, strong labels, deliberate annotations, and clear
hierarchy. It should reward returning to the same term several times.

### Treat lenses as instruments, not skins

Medical, Sports, Pop Fantasy, Tabletop Games, Culinary, Pop Culture,
Motorsport, and Video Games are parallel ways of thinking. A lens is selected
because it changes comprehension, not because it adds decoration. Lens color and
iconography may orient the learner, but meaning must never depend on color or
emoji alone.

### Let depth arrive in stages

The first view should answer “what is this?” The next should answer “how does
it work?” The next should answer “when would I use it?” Progressive disclosure
keeps the grid scannable while allowing Study Mode and future learning paths to
be richer.

### Use transformation as the signature interaction

Flipping, translating, comparing, and re-encoding should feel like revealing a
second face of the same object. Motion marks a change in understanding; it is
not ambient entertainment. Every animation must have a reduced-motion form.

### Prefer disciplined character over visual noise

Distinctiveness comes from the combination of editorial voice, field-manual
structure, restrained color, serif display typography, monospace metadata, and
the lens system. Avoid generic dashboard gradients, decorative illustrations
that compete with the term, and gamification that rewards clicks instead of
recall.

### Accessibility is part of the aesthetic

Clear focus, readable contrast, keyboard operation, semantic states, sensible
touch targets, and respectful motion are not an alternate version of the
design. They are what make the reference instrument dependable.

## Visual grammar

| Element | Rule |
| --- | --- |
| Page surface | Warm paper in light mode; deep green-black paper in dark mode |
| Primary ink | Forest/ink tones with strong contrast and calm hierarchy |
| Accent colors | Amber, teal, rose, slate, plum, and clay identify semantic roles |
| Display type | Serif for titles and term names; it should feel editorial and durable |
| Utility type | Monospace for tags, counts, code, progress, and system labels |
| Surfaces | Cards should feel like instruments or chart plates, not generic tiles |
| Motion | Reveal, flip, and transition only when they communicate state change |
| Controls | Compact, labeled, high-contrast, and consistent across modes |

### Token reference

All tokens live in `css/styles.css`: light values on `:root`, dark overrides on
`html.dark-theme`. Contrast ratios are WCAG 2.x, checked by
`tests/smoke.html` ("design tokens meet WCAG contrast") in both themes, so a
regression fails CI.

| Role | Token | Use for | Contrast floor |
| --- | --- | --- | --- |
| Text | `--ink` | headings, term names | 4.5:1 on `--paper` |
| Text | `--body-text` | definitions, paragraphs | 4.5:1 on `--card-bg` |
| Text | `--muted-text` | secondary labels, counts, icon buttons | 4.5:1 on `--paper` and `--card-bg` |
| Text | `--empty-text` | empty states (alias of `--muted-text`) | 4.5:1 |
| Text | `--very-muted-text` | unavailable decoration **only**, never information | exempt |
| Surface | `--paper`, `--paper-dark` | page and header background | — |
| Surface | `--card-bg`, `--panel-bg`, `--card-inset`, `--example-bg` | cards, grouped panels, insets | — |
| Border | `--line` | dividers and resting control borders | — |
| Link | `--link` | inline links | 4.5:1 on `--paper` |
| Hover | `--hover-border`, `--hover-text`, `--hover-lift` | pointer hover on tabs, chips, buttons | — |
| Pressed | `--press-shift` | `:active` nudge | — |
| Selected | `--selected-bg` + `--on-accent` | the chosen tab / chip (`.active`) | 4.5:1 text on fill |
| On toggle | `--toggle-on-bg` + `--on-accent` | an icon button that is switched on | 4.5:1 text on fill |
| Lens fill | `--color-<lens>` + `--on-accent` | an active lens chip | 4.5:1 text on fill |
| Focus | `--focus-color`, `--focus-width`, `--focus-offset` | keyboard focus outline (and `--focus-ring` for inputs) | 3:1 on `--paper`, `--card-bg`, `--code-bg` |
| Unavailable | `--disabled-opacity` | `:disabled` controls | exempt; must also carry `disabled` / `aria-disabled` |
| Code Lab | `--code-bg`, `--code-text`, `--code-text-strong`, `--code-hover-bg`, `--code-selected-bg` | the always-dark code panel | — |

`--on-accent` is white in light mode and dark ink in dark mode, because the
dark theme's accents are pastel. Never hard-code `#fff` on an accent fill.

Motion tokens (`--hover-lift`, `--press-shift`) are set to `none` under
`prefers-reduced-motion`, so a control that uses them gets reduced motion for
free.

### Adding a new glossary control

Consume the state tokens instead of choosing colors. A new pill-style toggle:

```css
.my-toggle {
  border: 1.5px solid var(--line);
  background: var(--card-bg);
  color: var(--subtle-text);
}
.my-toggle:hover:not(.active) {
  border-color: var(--hover-border);
  color: var(--hover-text);
  transform: var(--hover-lift);
}
.my-toggle.active {
  /* or add .my-toggle.active to the shared "Selected / on" rule in
     css/styles.css and set only --state-fill */
  background: var(--selected-bg);
  border-color: var(--selected-bg);
  color: var(--on-accent);
}
```

You get focus styling automatically from the global `:focus-visible` rule; do
not add `outline: none`. Mirror the selected state in markup
(`aria-pressed`, `aria-selected`, or `aria-current`) so it is not conveyed by
color alone. If you truly need a new color, add a token in both theme blocks
and a row to `TOKEN_CONTRAST_PAIRS` in `tests/smoke.html`.

## Analogy writing standard

An analogy should:

1. Name the familiar situation.
2. Preserve the important mechanism.
3. Make the correspondence obvious without explaining the metaphor afterward.
4. Avoid stereotypes, needless lore, and references that obscure the lesson.
5. Stay short enough to compare with the other selected lenses.

## Review checklist

Before merging a new surface, term, lens, or animation, ask:

- Does this make the concept easier to orient to or remember?
- Does the visual treatment communicate state, relationship, or provenance?
- Does the content remain accurate when translated through the chosen lens?
- Can a keyboard and screen-reader user complete the same task?
- Does it work in both themes, at narrow widths, and with reduced motion?
- Would the addition still feel at home in a field manual five years from now?
