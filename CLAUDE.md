# CLAUDE.md

Market Stories: a static GitHub Pages site for A.D. Orihao's Yumi Rise Collective (PISFCC) Climate Impact Project. It is an online gallery of Solomon Islands market vendors' stories, in Pijin and English.

## How to work

- Work on one issue at a time. Change only what the task asks for, then stop and summarise what you changed.
- Don't edit story content unless I explicitly say to. That covers `js/stories.js` entries, quotes, Pijin text and the About page wording. My own wording is final.
- Commits go under my name only. Never add `Co-Authored-By` lines, "Generated with Claude Code" or any other Claude attribution to commits or PRs. Don't commit or push unless I ask.

## Tech rules

- Plain static site: HTML, CSS and vanilla JS only. No frameworks, no npm, no build step, no server.
- Relative paths only. The site must work on GitHub Pages and when opened straight from the folder (`file://`). That is why the story data lives in `js/stories.js` and not in a JSON file: `fetch()` of JSON fails under `file://`.

## Privacy

- Never commit raw recordings, full interviews, consent forms or original photos. Git history keeps deleted files. `.gitignore` blocks the usual raw formats and folders named `raw/`, `originals/`, `consent/` and `interviews/`. Don't weaken it.
- Photos must have their GPS/EXIF data stripped.
- Name places at province level only. No villages, markets or stalls.
- Publish only short audio clips.

## Design system (keep it consistent)

- **Look:** a scrapbook/cut-out zine. Every section is a torn-paper sheet, slightly tilted and taped down.
- **Fonts:** Knewave for headlines and quotes (`.brush`), Permanent Marker for names, stickers and the nav (`.marker`), DM Sans for body text. No serif fonts.
- **Themes:** night and light, both defined as CSS variables at the top of `css/style.css`. Anything new must work in both. Use the variables, not new hard-coded colours, where a colour changes between themes.
- **Text:** running text stays in a single column. No headings with small labels or eyebrow lines above or below them. No cards with a thin coloured bar down one side.
- **Doodles:** only in corners and the gaps between sections, never over text.

## Accessibility

- Real `<button>`s and `<a>` links, not clickable divs.
- Alt text on photos.
- Visible focus (`:focus-visible` uses a 3px outline).
- Enough colour contrast, in both themes.
- Respect `prefers-reduced-motion`: there's a block in `style.css`, and `site.js` checks it before the pop animation.

## Two languages

Every user-facing string comes in both languages. In HTML use the existing pattern:

```html
<span class="en">English text</span><span class="pis">Pijin text</span>
```

For whole blocks, use `<div class="en">` and `<div class="pis">`. The rule at the end of `style.css` hides the inactive language.

## File map

```
index.html        homepage: hero, 3D story carousel (#stories), "What has changed?" notes
story.html        one story; empty #story container filled by site.js from ?id=
about.html        about the project, "How we did it" (#how), thank you
css/style.css     all styles: theme variables, paper/tape/doodle pieces, each section, responsive, reduced motion, language hiding
js/boot.js        runs in <head>: sets data-theme and data-lang on <html> before first paint
js/stories.js     window.STORIES: the story list (data only)
js/site.js        theme and language switches, hero polaroids, carousel, story page
media/photos/     portraits named by story id (rose.jpg); README has prep rules
media/audio/      short clips named by story id (rose.mp3); README has prep rules
favicon.svg
README.md         how to add/remove stories, prepare media and publish
```

## How it fits together

- **Load order on every page:** `boot.js` loads synchronously in `<head>`, then Google Fonts, then `style.css`. `stories.js` and then `site.js` load at the end of `<body>`.
- **Theme and language state:** `boot.js` reads `localStorage` keys `ms-theme` (`night`/`light`, falling back to `prefers-color-scheme`) and `ms-lang` (`en`/`pis`). It sets them as `data-theme` and `data-lang` on `<html>`. CSS keys off those attributes. `site.js` wires the `.mode` button and the `.tab[data-set-lang]` buttons, saves the choice and sets `aria-pressed`. On a language change it calls its `listeners` so JS-rendered parts redraw.
- **Shared header and footer:** the nav header and footer are copied into each of the three HTML pages. A change to them must be made in all three. Each page marks its own nav link with `aria-current="page"`.
- **Story data (`js/stories.js`):** each entry has `id`, `name`, `province`, `photo`, `audio`, `tint`, `accent`, plus `quote`, `changed` and `summary` as `{ en, pis }`. `sample: true` marks placeholders, which are deleted before launch. The comment at the top of the file documents every field.
- **`js/site.js` sections, each running only if its element exists:**
  - Hero polaroids: `[data-hero-pic="N"]` shows story N's photo, or its initial on its tint.
  - Carousel (`#carousel`): builds a 3D drum of slats plus one `button.wcard` per story, sized to the number of stories. Prev/next buttons, arrow keys, touch swipe and clicking a card spin it. The `#focus` card shows the active story's quote in the current language, the other language beneath it, the name, a "Read the story" link and a play button (hidden when there's no audio). `#counter` shows the position.
  - Story page (`#story`): finds the story by `?id=`, falling back to the first. It renders the polaroid, quote, audio player, "changed" line, summary and a prev/all/next pager, and sets `document.title`.
  - Strings that JS generates choose the language with `lang()` (for example the counter's "of"/"long", "SAMPLE STORY"/"SAMPOL STORI", "All stories"/"Evri stori"). Story text is passed through `esc()` before it goes into HTML.
- **CSS building blocks:**
  - `.sheet` holds a `.paper` background layer, cut with `.torn` or `.page-clip`, plus an `.inner` content layer. Each section sets its own small `rotate()`.
  - `.tape` with `t-mint`/`t-peach`/`t-pink`/`t-lilac`/`t-cream` gives the tape strips.
  - `.doodle` with `c1`–`c4` gives the doodles, coloured by `--d1`–`--d4`, with `.filled` for a tinted fill. They are absolutely positioned inline SVGs with `aria-hidden` and `pointer-events: none`.
  - `.polaroid` and `.pic` frame the photos.
