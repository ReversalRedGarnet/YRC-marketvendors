# CLAUDE.md

Stori blong Kaikai: a static GitHub Pages site for A.D. Orihao's Yumi Rise Collective (PISFCC) Climate Impact Project. It is an online gallery of Solomon Islands market vendors' stories, in English.

## How to work

- Work on one issue at a time. Change only what the task asks for, then stop and summarise what you changed.
- Don't edit story content unless I explicitly say to. That covers `js/stories.js` entries, quotes, Pijin text, and the wording of the About page and the Rights and removal page (`rights.html`). My own wording is final.
- Commits go under my name only. Never add `Co-Authored-By` lines, "Generated with Claude Code" or any other Claude attribution to commits or PRs. Don't commit or push unless I ask.

## Tech rules

- Plain static site: HTML, CSS and vanilla JS only. No frameworks, no npm, no build step, no server.
- Relative paths only. The site must work on GitHub Pages and when opened straight from the folder (`file://`). That is why the story data lives in `js/stories.js` and not in a JSON file: `fetch()` of JSON fails under `file://`.

## Privacy

- Never commit raw recordings, full interviews, consent forms or original photos. Git history keeps deleted files. `.gitignore` blocks the usual raw formats and folders named `raw/`, `originals/`, `consent/` and `interviews/`. Don't weaken it.
- Photos must have their GPS/EXIF data stripped.
- Name the market where the vendor sells (town, station or main markets only) and their home province. No villages, stalls or exact spots.
- Publish only short audio clips.
- Analytics is GoatCounter only (cookieless), in `js/stats.js`. Only story ids are sent, never names or story text. Don't add any other analytics, tracker or third-party script unless I ask.

## Design system (keep it consistent)

- **Look:** a scrapbook/cut-out zine. Every section is a torn-paper sheet, slightly tilted and taped down.
- **Fonts:** Knewave for headlines and quotes (`.brush`), Permanent Marker for names, stickers and the nav (`.marker`), DM Sans for body text. No serif fonts.
- **Themes:** night and light, both defined as CSS variables at the top of `css/style.css`. Anything new must work in both. Use the variables, not new hard-coded colours, where a colour changes between themes.
- **Text:** running text stays in a single column. No headings with small labels or eyebrow lines above or below them. No cards with a thin coloured bar down one side.
- **One main object per page:** Each page has its own main object and layout (drum, notebook, letter and so on). Don't reuse one page's layout for another. Keep the shared header, footer, fonts, paper, tape and colours.
- **Doodles:** plants, food and weather, plus advocacy ones (megaphone, microphone, clipboard) on the About page only. New doodles follow one style: a 1.7 outline, finer 1.1–1.2 inner lines with `fill="none"`, and the `filled` tint. Leaves must be a real local plant (taro, banana, coconut), never a generic leaf. No umbrella. Only in corners and the gaps between sections, never over text. One variable, `--doodle-scale` (0.8) in `style.css`, sets the size of them all. A later sheet paints over the one before it, so a doodle must not hang into the next sheet; at 720px and narrower, rules in the phone media query keep them on screen and clear of the next sheet's tape. A doodle that sits on light paper (the notebook, the light theme's hero and changed sheets, the nav on phones) takes the darker `--d1-deep`…`--d4-deep` of its hue, so every doodle keeps at least 3:1 against what's behind it.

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
rights.html       "Rights and removal" as one letter (#main .letter): copyright, changing or removing a story, counting visits; an envelope over its corner holds the contact email, with a postage stamp
404.html          "Page not found" sheet; GitHub Pages serves it at any wrong address, so an inline script first in <head> writes a <base href> (the repo folder on *.github.io, "/" on other hosts, none on file:); noindex, no preview tags, and deliberately no stats.js
css/style.css     all styles: theme variables, paper/tape/doodle pieces, each section, responsive, reduced motion
js/boot.js        runs in <head>: sets data-theme on <html> before first paint
js/stories.js     window.STORIES: the story list (data only)
js/site.js        night/light switch, hero polaroids, carousel, story page
js/stats.js       GoatCounter visits (/story/{id}), plays (play/{id}) and copied links (copy/{id}); loads last; skipped on file:, localhost and private networks
media/photos/     portraits named by story id (rose.jpg); README has prep rules
media/audio/      short clips named by story id (rose.mp3); README has prep rules
media/captions/   English captions for the clips (rose.vtt); README has the format
media/share/default.jpg  1200x630 link-preview image for the four main pages
s/{id}/index.html generated share pages: preview tags for social media, then a redirect to story.html?id={id}; s/{id}/card.jpg is the story's own preview card; don't edit by hand
scripts/prepare-media.ps1  strips metadata from and compresses photos/audio from an originals folder outside the repo into media/ (dry run unless -Apply)
scripts/build-share-pages.ps1  writes s/{id}/ from js/stories.js (skips samples unless -IncludeSamples) and removes its own stale folders; it also writes the site-wide preview tags between the "preview tags" markers in the four main pages' <head> (index, about, story, rights); the site address is -SiteUrl at the top. It also draws each share page's card.jpg from scripts/share-card.html in headless Chrome or Edge, only when the story, its photo or the template changed, and warns about quotes set below 32px.
scripts/share-card.html  the 1200x630 story card template (not part of the site); open it as share-card.html?id=rose&guide to design
favicon.svg       woven market basket, peach and cream on navy; browser tab icon. It carries a Content Credentials (C2PA) tag in its <metadata>, which is expected: keep it
README.md         how to add/remove stories, prepare media and publish
ADDING-A-STORY.md step-by-step checklist for adding a story, from consent to commit
```

## How it fits together

- **Load order on every page:** `boot.js` loads synchronously in `<head>`, then Google Fonts, then `style.css`. `stories.js` and then `site.js` load at the end of `<body>`.
- **Theme state:** `boot.js` reads the `localStorage` key `ms-theme` (`night`/`light`, falling back to `prefers-color-scheme`) and sets it as `data-theme` on `<html>`. CSS keys off that attribute. `site.js` wires the `.mode` button, saves the choice and updates the button's `aria-label`. The button's icon shows the mode that is on now (moon in night, sun in light; CSS hides the other), while its `aria-label` says what a press does ("Switch to light mode" / "Switch to night mode").
- **Shared header and footer:** the nav header and footer are copied into each of the four main pages (index, story, about, rights) and the 404 page. A change to them must be made in all five. The footer's small paragraph ends with the rights line (`.foot-rights`): "All rights reserved." and a "Rights and removal" link to `rights.html`. Links in running text use `.text-link` (the surrounding colour, underlined, thicker on hover). Each page marks its own nav link with `aria-current="page"` (the rights and 404 pages mark none: they have no nav link of their own).
- **Logo:** "Stori blong" (`.logo-pre`) plus the "Kaikai" torn strip; below 360px only the strip shows, and the link's `aria-label` keeps the full name.
- **Story data (`js/stories.js`):** each entry has `id`, `name`, `province`, `market`, `photo`, `audio`, `tint`, `accent`, plus `quote`, `changed` and `summary` as `{ en, pis }`. The story page also uses `layout` (1–4), `grows`, `photoAlt`, `recordedBy`, `photoBy`, and for the audio `audioLang`, `audioEn`, `captions`, `transcript` (`en` and `pis` are arrays of lines) and `voiceBy`. `approved` is in the data but not shown. Only `en` is shown; `pis` is kept for a possible Pijin version. `sample: true` marks placeholders, which are deleted before launch. The comment at the top of the file documents every field, and a blank entry at the bottom is ready to copy.
- **`js/site.js` sections, each running only if its element exists:**
  - Hero polaroids: `[data-hero-pic="N"]` shows story N's photo, or its initial on its tint.
  - Carousel (`#carousel`): builds a 3D drum of slats plus one `button.wcard` per story, sized to the number of stories. It sets `--drum-fit` = min(1, R at 12 stories / R) on the stage, and CSS multiplies it into every `.scene` scale, `.stage` height and `.spin` top, so 13–15 stories shrink to the 12-story footprint (the fit is exactly 1 at 12 or fewer). On the cards, `.who` wraps so a long market drops under the name, capped at two lines; the full label stays in the card's `aria-label` and on the focus card. Card i sits at `rotateY(i * a)` round the drum and the rotor turns to `rotateY(-step * a)`, so the next story in the list is on the right of the front card. The right arrow (`.next`, `spin(1)`) and ArrowRight bring in the story on the right and count up; the left arrow (`.prev`, `spin(-1)`) and ArrowLeft bring in the one on the left. A touch swipe follows the finger: swiping left brings in the story on the right, swiping right the one on the left. The stage has `touch-action: pan-y pinch-zoom`, so the browser keeps up-down scrolling and two-finger zoom but hands sideways swipes to `site.js` (without it the browser takes the swipe and sends `pointercancel`); a cancelled pointer is forgotten, so a later `pointerup` isn't read as a swipe. Clicking a card turns the drum the short way to it. `step` is never wrapped (only the index is), so going from the last story to the first, or back, is one step, not a spin back round. The `#focus` card shows the active story's quote, the name, a "Read the story" link and a play button. The button is hidden when there's no audio, or when the front story's clip fails to load (checked once, metadata only), and it stays hidden for that story. `#counter` shows the position.
  - Story page (`#notebook`): the last section of `site.js`, headed `story page: one notebook sheet, in one of four layouts`. It finds the story by `?id=`, falling back to the first when there's no `id` at all, and sets `document.title`. An `id` that matches no story goes to `404.html` with `location.replace` (no history entry). It picks the layout from `story.layout`; if that's missing or not 1–4, stories take the four in turn by position in the list (`index % 4 + 1`). It then adds the class `nb-1`…`nb-4` to the sheet and sets the tape colours for that layout. The same pieces are built for every layout (polaroid, name and province, quote, audio bar, "Grows" and "What has changed" notes, summary, "Copy link" button, credit line), and only how they are wrapped differs. It then adds the pager under the sheet: taped polaroid links to the previous and next stories, and "All stories".
    - **Audio bar:** play/pause, the time and a 46-bar waveform that fills as it plays, for the selected clip. Each clip has its own waveform, drawn from the story id (plus `-en` for the voiceover), so it stays the same on every visit. With no `story.audio`, or a clip that fails to load, the bar is dimmed with "Clip coming soon" and a disabled button.
    - **Audio tabs**, only when `story.audioEn` is set: a tablist, "Choose the audio", on the bar's left end, with "Original · {audioLang}" and "English voiceover" ("{audioLang}" and "English" on phones). It follows the ARIA tabs pattern: arrow keys, Home and End move focus and select. Switching stops playback, resets to 0:00 and loads the other clip; the English clip loads only when its tab is first chosen. While English is selected, the voiceover credit shows under the bar: "English voiceover by {voiceBy}, from {name}'s own words." (without "by {voiceBy}" if `voiceBy` is empty). With no `audioEn` there are no tabs.
    - **Captions**, only when `story.captions` is set: the `.vtt` is a `<track>` on the original clip only, with mode `hidden`, and `site.js` draws the cues itself. Browsers refuse to load a `.vtt` over `file://` and log an error, so when the page is opened from a folder the track isn't added at all; captions work over http (GitHub Pages or a local server). The CC button at the bar's right end appears only once the captions have loaded. It keeps the label "Show English captions" and uses `aria-pressed` for on/off. It is on by default for the original, and disabled (shown off) on the English tab; the original's choice is remembered. The current cue shows on a torn black strip under the bar (`aria-live="polite"`), with an accent underline that sweeps across as the cue plays. Between cues the last cue stays, fully underlined. With CC on but nothing played yet, a hint says "English captions show here while it plays." Under reduced motion the sweep updates on `timeupdate` instead of every frame.
    - **Transcript**, under the summary, from `story.transcript.en` (empty lines are dropped; no lines means no block): a "Read the full transcript" / "Hide the transcript" toggle with `aria-expanded`, closed by default. If the captions loaded and the cue count equals the line count (line n = cue n), each line becomes a button showing its start time. Tapping a line switches to the original, seeks there and plays, and the line being spoken is highlighted while the original plays. Otherwise the lines are plain: different counts, no captions, a failed load, or opened from a folder. The note under it says "Translated from {audioLang}.", plus "Tap a line to play from there." when the lines are tappable.
    - **Copy link**, between the layout's content and the credit line, the same in all four layouts: a `button.copy-link` that copies the story's share address, `s/{id}/`, as a full URL built with `new URL(..., location.href)` (no hard-coded site address). Samples have no share page, so they copy `story.html?id={id}`. Both use `s.id`, not the address bar's `?id=`. Opened from a folder (`file:`) there is no button. It uses `navigator.clipboard.writeText`; if that is missing or refused (some in-app browsers), it puts the address in a readonly field under the button and tries `document.execCommand("copy")`. On success the field hides, the `role="status"` span beside the button says "Link copied" for 3 seconds (a second click restarts it), focus returns to the button and `msStats.copy(id)` sends the `copy/{id}` event. If both fail, the field stays showing with the address selected and the status says "Copy this link:".
  - Story text is passed through `esc()` before it goes into HTML. Blank lines in `summary.en` become separate `<p>`s, each through `esc()`.
  - Photos: one shared fallback (`photoHTML()` plus a capture-phase `error` listener) swaps a failed `<img>` for that spot's no-photo placeholder, everywhere a story photo is drawn. It remembers failed paths.
  - Labels: `label(s)` is `s.market || s.province`. It is what the carousel cards and their `aria-label`, the `#focus` sticker, the story page's place piece and `document.title`, and the pager show. On the story page head, a "From {province}" line (`.nb-from.nb-home`) follows the place piece, only when `market` is set and differs from `province`. The share card and share pages use the market or province the same way.
- **CSS building blocks:**
  - `.sheet` holds a `.paper` background layer plus an `.inner` content layer. Each section sets its own small `rotate()`. `.paper` is an unclipped wrapper with `filter: drop-shadow(var(--sheet-shadow))`; its child `<div class="torn">` or `<div class="page-clip">` is the cut shape and carries the colour (set per section on `.paper > div`), because `clip-path` cuts off a shadow on the clipped element itself. The nav sets its own `--sheet-shadow`; the footer has none.
  - `.tape` with `t-mint`/`t-peach`/`t-pink`/`t-lilac`/`t-cream` gives the tape strips.
  - `.doodle` with `c1`–`c4` gives the doodles, coloured by `--d1`–`--d4`, with `.filled` for a tinted fill. They are absolutely positioned inline SVGs with `aria-hidden` and `pointer-events: none`.
  - `.polaroid` and `.pic` frame the photos.
- **Rights page, the letter (the `rights page` section of `style.css`):** `.letter-main` (the `<main>`, 900px at most, centred) holds `.letter`, a `.sheet` with a `.page-clip` paper that is `#FFFDF8` in both themes, dark text and navy `h2`s, and three `.tape`s (`t-mint` top left, `t-pink` top right, `t-peach` bottom left), with no doodles on it. Its `.inner` has a deep bottom padding: that is the room `.envelope` covers. `.envelope` is the mint card (the same in both themes) over the letter's bottom right corner, tilted the other way, holding the contact line. `.stamp` (`aria-hidden`) is a cream postage stamp with a dashed mint edge and the woven basket doodle in `--d1-deep`. At 720px and narrower the tape comes in from the screen edges, the envelope sits under the letter at nearly full width, and the stamp floats in its top right corner with the text wrapping round it.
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
    - `.nb-head` with `.nb-from` ("at {market}", or "from {province}" with no market), `.nb-sticker` or `.nb-strip` for the label, then `.nb-from.nb-home` for "From {province}" when the market is set
    - `.nb-quote`
    - `.nb-audio` (`#listen`), the audio piece:
      - `.a-deck` holds the tabs and the bar and tilts them together. Inside it are `.atabs` with `.atab` (`.t-long`/`.t-short` labels) and `.listen` (`#listen-bar`) with `.lplay`, `.wave`, `.ltime` and `.cc`. `.listen.off` marks no clip.
      - Under the bar: `.a-credit` (the voiceover credit), `.cap-strip` with `.cap-line` (its sweep is the `--p` variable) and `.a-cchint`. The credit and the hint use `.a-hint`.
      - The `<audio>` elements are added inside `.nb-audio` by `site.js`.
    - `.nb-note` with `.note-grows`/`.note-changed`
    - `.nb-summary` (`#story`), with `.nb-transcript` inside it: `.tr-toggle`, then `#transcript` holding `.tr-list` (plain `li`s, or `.tr-line` buttons with `.tr-time` and `.tr-text`; `.on` marks the spoken line) and `.tr-note`
    - On the kraft layout (`.nb-4`), the hints, transcript times and note use `#4F493F` for contrast
    - `.nb-share` (`.p-share`): `.share-row` with `.copy-link` (transparent, 2px black border, at least 44px tall) and `.share-msg`, then `.share-field` (the fallback field, 16px so iPhones don't zoom). On the kraft layout it is 620px wide and centred like the summary column, with the button left-aligned inside it
    - `.nb-credit`
    - `.pager` with `.pg-pol` and `.pg-all` under the sheet
  - **Wide screens (1000px and up):** the full layouts, using the `.l-*` wrappers.
  - **Narrower screens:** the wrappers turn into `display: contents`, and the `.p-*` classes set one column in this order: photo, name, quote, audio, the two notes side by side (stacked at 400px and narrower), summary, copy link, credit.
  - **Phones (640px and narrower):** smaller holes and margin, and the tabs move to the top edge. At 400px and narrower the two notes stack full width, one under the other.
  - **Name fitting:** `.nb-inner` is a size container at all widths. Once the fonts load, `site.js` measures the longest unbroken piece of the name (split at spaces and after hyphens) into `--fw` on the `h1`, and CSS sets the name to `min(--h1, --room / --fw)`, with `--h1` and `--room` set per layout. So the name wraps only at spaces or after a hyphen and never runs past its box. The "From {province}" line (`.nb-home`) shrinks the same way, from 24px.
