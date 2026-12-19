# Stori blong Kaikai

How the people who feed our towns are living with a changing climate. An online gallery of Solomon Islands market vendors' stories: portraits, short audio clips, quotes and a "what has changed" line.

A Yumi Rise Collective (PISFCC) Climate Impact Project by A.D. Orihao.

## How it's built

Plain static files: no server, no build step, relative paths only. It runs on GitHub Pages as-is, and also opens straight from a folder (double-click `index.html`), which is how you can show a vendor their story offline before launch.

```
index.html        homepage: intro, 3D story carousel, "What has changed?" notes
changed.html      "What has changed?": what vendors said, grouped by theme, on a pinboard
story.html        one story (story.html?id=rose)
about.html        about the project, thank you
how.html          how we did it: the steps, what we asked, who made this
rights.html       rights and removal: copyright, removal requests, the contact email
css/style.css     all styles, including night and light colours
js/boot.js        sets night/light before the page shows
js/stories.js     THE STORY LIST and the themes: edit this to add stories
js/site.js        night/light switch, carousel, the themes' notes and pinboard, story page
media/photos/     portraits (rose.jpg ...)
media/audio/      short clips (rose.mp3 ...)
media/captions/   English captions for the clips (rose.vtt ...)
favicon.svg
```

## Adding a story

Follow the step-by-step checklist in [ADDING-A-STORY.md](ADDING-A-STORY.md). In short:

1. Prepare the files (see below) and put them in `media/photos/`, `media/audio/` and `media/captions/`, named after the story id.
2. Open `js/stories.js`, copy the blank entry at the bottom and fill in every field. The comment at the top of the file explains each one.
3. Delete every entry marked `sample: true` before launch. The 12 sample vendors and quotes are placeholders.

The site is English-only for now: only the `en` text is shown. The `pis` fields are kept for a future Pijin version, so leave them in the entries.

The carousel sizes itself to however many stories there are (up to 15 fits well).

## Themes

The "What has changed?" page (`changed.html`) groups each story's "changed" line by theme, and the homepage's "What has changed?" notes show the same theme titles. The themes are the list at the top of `js/stories.js`, just above the stories; each story names one of them in its `theme` field.

- **Rename a theme:** change its `title`. Leave its `id` alone, so the stories that use it keep it.
- **Add a theme:** add `{ id: "...", title: "..." }` where it should come in the order (short, lowercase id, no spaces). Then set `theme` to that id on the stories that belong to it. A theme no story uses yet doesn't show, on either page.
- **Remove a theme:** first move its stories to another theme (change their `theme`), then delete its line from the list.

Three to seven themes, with one to six stories each, look right. A story with no "changed" line, or with a theme id that isn't in the list, is left off the board; the browser console (F12) names it.

## Preparing photos and audio

- **Photos:**
  - Remove location data. On Windows: right-click the file, Properties, Details, "Remove Properties and Personal Information". Or, if you have exiftool: `exiftool -all= -overwrite_original *.jpg`.
  - Resize to about 1200 px on the long side, JPG at about 80% quality, under 300 KB.
- **Audio:** short clips only, MP3, mono, 64-96 kbps. Full interviews stay offline.
- **Never commit raw recordings, consent forms or originals.** Git history keeps deleted files. `.gitignore` already blocks the usual raw formats and folders named `raw/`, `originals/`, `consent/` and `interviews/`.

## Publishing on GitHub Pages

1. Upload these files to the root of the repository.
2. Go to Settings > Pages > Build and deployment, choose "Deploy from a branch", then `main` and `/ (root)`, and save.
3. The site appears at `https://reversalredgarnet.github.io/YRC-marketvendors/` after a minute or two.
4. **Custom domain (after approval):** add it under Settings > Pages > Custom domain, set the DNS records your registrar asks for (GitHub's Pages docs list them), then tick "Enforce HTTPS".

## Removing a story

Removal requests come to the contact address on the "Rights and removal" page (`rights.html`).

Delete its entry from `js/stories.js` and its files from `media/`. Then run `powershell -ExecutionPolicy Bypass -File scripts\build-share-pages.ps1` and commit, so its share folder in `s/` is removed too.

The files then disappear from the site, but they stay in the repository's history. If a vendor asks for full removal, the history has to be rewritten (for example with `git filter-repo`).

## Still to check

- **Fonts:** Knewave, Permanent Marker and DM Sans load from Google Fonts. If you buy the Font Bundles originals ("Artsy Brush" and others), check the licence allows web use, add the `.woff2` files and update `css/style.css`.
- **Placeholders** to fill in before launch:
  - `[PHOTOGRAPHER NAME]`: the footer (on every page), "Thank you" on the About page, and the second polaroid in "Who made this" on `how.html`. The sample stories in `js/stories.js` use it for `photoBy` too; those go when the samples are deleted.
  - `[VOLUNTEER NAME]` and `[PROVINCE]`: the two volunteer polaroids in "Who made this" on `how.html`. Add or remove one `<li class="person">` line per person (see CLAUDE.md).
  - `[QUESTION 1]` to `[QUESTION 4]`: the "What we asked" note on `how.html`.
  - The "Photo" box beside the clipboard on `how.html` (captioned "Recording at the market"): swap it for a real photo, prepared like the portraits.
