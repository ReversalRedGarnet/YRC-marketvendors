# Market Stories

How the people who feed our towns are living with a changing climate. An online gallery of Solomon Islands market vendors' stories: portraits, short audio clips, quotes and a "what has changed" line, in Pijin and English.

A Yumi Rise Collective (PISFCC) Climate Impact Project by A.D. Orihao.

## How it's built

Plain static files: no server, no build step, relative paths only. It runs on GitHub Pages as-is, and also opens straight from a folder (double-click `index.html`), which is how you can show a vendor their story offline before launch.

```
index.html        homepage: intro, 3D story carousel, "What has changed?"
story.html        one story (story.html?id=rose)
about.html        about the project, how we did it (#how), thank you
css/style.css     all styles, including night and light colours
js/boot.js        sets night/light and language before the page shows
js/stories.js     THE STORY LIST: edit this to add stories
js/site.js        switches, carousel, story page
media/photos/     portraits (rose.jpg ...)
media/audio/      short clips (rose.mp3 ...)
favicon.svg
```

## Adding a story

1. Prepare the files (see below) and put them in `media/photos/` and `media/audio/`, named after the story id.
2. Open `js/stories.js`, copy an entry and fill it in: `id`, `name`, `province`, `photo`, `audio`, `quote`, `changed`, `summary` (each in `en` and `pis`), plus a `tint` and `accent` colour.
3. Delete every entry marked `sample: true` before launch. The 12 sample vendors, quotes and Pijin lines are placeholders.

The carousel sizes itself to however many stories there are (up to 15 fits well).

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

Delete its entry from `js/stories.js` and its files from `media/`. The files then disappear from the site, but they stay in the repository's history. If a vendor asks for full removal, the history has to be rewritten (for example with `git filter-repo`).

## Still to check

- **Pijin text:** all the Pijin (the interface, the About page and the sample lines) is a first draft. Correct it freely.
- **Fonts:** Knewave, Permanent Marker and DM Sans load from Google Fonts. If you buy the Font Bundles originals ("Artsy Brush" and others), check the licence allows web use, add the `.woff2` files and update `css/style.css`.
- **Placeholder:** `[PHOTOGRAPHER NAME]` appears in the footer and on the About page.
