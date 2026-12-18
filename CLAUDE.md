# CLAUDE.md

Market Stories: a static GitHub Pages site for A.D. Orihao's Yumi Rise Collective (PISFCC) Climate Impact Project. It is an online gallery of Solomon Islands market vendors' stories, in English.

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

## Language

- The site is English-only for now. Its audience is outside viewers who read English.
- Pijin may come back later. The `pis` fields in `js/stories.js` are kept for that; they aren't shown on the site.
- Don't add new Pijin text unless I ask.

## File map

```
index.html        homepage: hero, 3D story carousel (#stories), "What has changed?" notes
story.html        one story as a notebook sheet (#notebook); site.js fills .nb-inner from ?id= and adds the pager
about.html        about the project, "How we did it" (#how), thank you
css/style.css     all styles: theme variables, paper/tape/doodle pieces, each section, responsive, reduced motion
js/boot.js        runs in <head>: sets data-theme on <html> before first paint
js/stories.js     window.STORIES: the story list (data only)
js/site.js        night/light switch, hero polaroids, carousel, story page
media/photos/     portraits named by story id (rose.jpg); README has prep rules
media/audio/      short clips named by story id (rose.mp3); README has prep rules
media/captions/   English captions for the clips (rose.vtt); README has the format
favicon.svg
README.md         how to add/remove stories, prepare media and publish
ADDING-A-STORY.md step-by-step checklist for adding a story, from consent to commit
```

## How it fits together

- **Load order on every page:** `boot.js` loads synchronously in `<head>`, then Google Fonts, then `style.css`. `stories.js` and then `site.js` load at the end of `<body>`.
- **Theme state:** `boot.js` reads the `localStorage` key `ms-theme` (`night`/`light`, falling back to `prefers-color-scheme`) and sets it as `data-theme` on `<html>`. CSS keys off that attribute. `site.js` wires the `.mode` button, saves the choice and updates the button's `aria-label`.
- **Shared header and footer:** the nav header and footer are copied into each of the three HTML pages. A change to them must be made in all three. Each page marks its own nav link with `aria-current="page"`.
- **Story data (`js/stories.js`):** each entry has `id`, `name`, `province`, `photo`, `audio`, `tint`, `accent`, plus `quote`, `changed` and `summary` as `{ en, pis }`. The story page also uses `layout` (1–4), `grows`, `photoAlt`, `recordedBy` and `photoBy`. `audioLang`, `audioEn`, `captions`, `transcript`, `voiceBy` and `approved` are in the data but not shown yet. Only `en` is shown; `pis` is kept for a possible Pijin version. `sample: true` marks placeholders, which are deleted before launch. The comment at the top of the file documents every field, and a blank entry at the bottom is ready to copy.
- **`js/site.js` sections, each running only if its element exists:**
  - Hero polaroids: `[data-hero-pic="N"]` shows story N's photo, or its initial on its tint.
  - Carousel (`#carousel`): builds a 3D drum of slats plus one `button.wcard` per story, sized to the number of stories. Prev/next buttons, arrow keys, touch swipe and clicking a card spin it. The `#focus` card shows the active story's quote, the name, a "Read the story" link and a play button (hidden when there's no audio). `#counter` shows the position.
  - Story page (`#notebook`): the last section of `site.js`, headed `story page: one notebook sheet, in one of four layouts`. It finds the story by `?id=`, falling back to the first, and sets `document.title`. It picks the layout from `story.layout`; if that's missing or not 1–4, stories take the four in turn by position in the list (`index % 4 + 1`). It then adds the class `nb-1`…`nb-4` to the sheet and sets the tape colours for that layout. The same pieces are built for every layout (polaroid, name and province, quote, audio bar, "Grows" and "What has changed" notes, summary, credit line), and only how they are wrapped differs. It then adds the pager under the sheet: taped polaroid links to the previous and next stories, and "All stories". The audio bar plays the one clip (`story.audio`), with play/pause, the time and a 46-bar waveform that fills as it plays. With no clip, or one that fails to load, the bar is dimmed with "Clip coming soon" and a disabled button.
  - Story text is passed through `esc()` before it goes into HTML.
- **CSS building blocks:**
  - `.sheet` holds a `.paper` background layer, cut with `.torn` or `.page-clip`, plus an `.inner` content layer. Each section sets its own small `rotate()`.
  - `.tape` with `t-mint`/`t-peach`/`t-pink`/`t-lilac`/`t-cream` gives the tape strips.
  - `.doodle` with `c1`–`c4` gives the doodles, coloured by `--d1`–`--d4`, with `.filled` for a tinted fill. They are absolutely positioned inline SVGs with `aria-hidden` and `pointer-events: none`.
  - `.polaroid` and `.pic` frame the photos.
- **Story page, the "notebook family" (the `story page: the notebook` section of `style.css`):**
  - `.nb` is the notebook sheet. It has its own pieces instead of `.sheet`/`.paper`:
    - `.nb-paper` (the torn `.page-clip` paper, with the shadow as a `drop-shadow` on the wrapper, because `clip-path` cuts off a `box-shadow`)
    - `.nb-holes` (the 10 punched holes)
    - `.nb-tape`
    - `.nb-tabs` (the "Listen"/"Story" side tabs, tucked under the right edge)
    - `.nb-inner` (the content)
  - `.nb-1`…`.nb-4` are the four layouts: cream lined, mint grid poster, pink dots and kraft centred. Each sets CSS variables for its paper (`--paper`, `--pattern`, `--margin`, `--tilt`, `--accent`, `--tab1`, `--tab2`). The paper colours are the same in both themes; only the ground and the shadow change.
  - Pieces:
    - `.nb-pol` and `.nb-pic` for the polaroid (`.nb-ph` is the placeholder when there's no photo)
    - `.nb-head` with `.nb-from`, `.nb-sticker` or `.nb-strip` for the province
    - `.nb-quote`
    - `.listen` (`#listen`) with `.lplay`, `.wave` and `.ltime`; `.off` when there's no clip
    - `.nb-note` with `.note-grows`/`.note-changed`
    - `.nb-summary` (`#story`)
    - `.nb-credit`
    - `.pager` with `.pg-pol` and `.pg-all` under the sheet
  - **Wide screens (1000px and up):** the full layouts, using the `.l-*` wrappers.
  - **Narrower screens:** the wrappers turn into `display: contents`, and the `.p-*` classes set one column in this order: photo, name, quote, audio, the two notes side by side, summary, credit.
  - **Phones (640px and narrower):** smaller holes and margin, and the tabs move to the top edge.
