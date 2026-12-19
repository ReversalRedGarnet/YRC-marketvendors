# Adding a story

A checklist for adding one real vendor story. Work through it in order.

The repository is public and git keeps every file it has ever held, even after you delete it. So everything before the last step happens on your own computer, and nothing goes into the repo until the vendor has approved their story.

## 1. Name and place

- [ ] Use the vendor's first name only.
- [ ] If two vendors share a first name, add a last initial: `Rose K.`
- [ ] If the vendor asks, use a pseudonym instead.
- [ ] Fill in the market where the vendor sells and their home province. Never the village or stall: not in the story, the photo description, the transcript or the captions.
- [ ] Check the consent form says the market name will be shown.
- [ ] Pick an `id`: short, lowercase, no spaces (`rose`, `rosek`). Name every file after it.

## 2. Photo and audio

Keep the originals outside the repo, in a folder of their own, and work on copies. `.gitignore` blocks folders named `raw/` and `originals/`, but that is only a second safety net, not a place to keep them.

- [ ] **Shortcut:** `scripts\prepare-media.ps1` does the photo and audio stripping, compressing and checks below in one go, from a folder outside the repo: `powershell -ExecutionPolicy Bypass -File scripts\prepare-media.ps1 -InputFolder "D:\originals"`, then again with `-Apply`.

- [ ] **Photo:** strip its metadata (GPS location, phone or camera model, date) before it goes anywhere near the repo:
  `exiftool -all= -overwrite_original rose.jpg`
  On Windows without exiftool: right-click the file, Properties, Details, "Remove Properties and Personal Information".
  If the photo turns sideways afterwards, rotate it in an image editor and save it again.
- [ ] **Photo:** compress it to about 1200 px on the long side, JPG at about 80% quality, under 300 KB.
- [ ] **Audio:** cut the short clip (under about a minute) from the interview.
- [ ] **Audio:** strip its metadata and compress it in one go:
  `ffmpeg -i clip.wav -map_metadata -1 -ac 1 -b:a 80k rose.mp3`
  (MP3, mono, 64-96 kbps.)
- [ ] **Check:** `exiftool rose.jpg` and `exiftool rose.mp3` should show no GPS, device, title or artist tags.
- [ ] **Optional English voiceover:** same audio steps, saved as `rose-en.mp3`.
- [ ] **Captions:** English captions for the original clip, phrase by phrase, made in Subtitle Edit and saved as `rose.vtt` (see `media/captions/README.md`).

## 3. What never goes in the repo

- Full interviews and raw recordings.
- Original, unstripped photos.
- Consent forms.

Only the short clip is published. `.gitignore` blocks the usual raw formats and folders named `raw/`, `originals/`, `consent/` and `interviews/`, but don't rely on it alone.

## 4. Fill in the entry

- [ ] Put the files in `media/photos/`, `media/audio/` and `media/captions/`.
- [ ] In `js/stories.js`, copy the blank entry at the bottom, paste it above that comment and remove the comment marks.
- [ ] Fill in every field. The comment at the top of the file explains each one. Leave `approved` as `""` for now.
- [ ] `theme`: choose the theme the vendor's "changed" line fits best, from the theme list at the top of `js/stories.js` (for example `"rain"`), and write its id. If none fits, add a theme (see "Themes" in `README.md`). Check the line shows on `changed.html` under that theme.
- [ ] `summary`: separate paragraphs with a blank line, written as `\n\n` inside the string.
- [ ] If you started from a sample entry instead, delete its `sample: true`.

## 5. Vendor approval (before anything is committed)

- [ ] Show the vendor their story offline, on a phone, from a local copy of the site: the site works straight from the folder, no internet needed. Open `story.html?id=rose`, play the clip, read the text with them.
  Previews from a folder show the full transcript but no live captions. To see captions in a preview, run `python -m http.server` in the site folder and open http://localhost:8000.
  Show them their share card too, `s/{id}/card.jpg`, since it puts their face and quote on social media (make it beforehand with `scripts\build-share-pages.ps1`, which needs internet for the fonts).
- [ ] Make any changes they ask for.
- [ ] Once they approve, set `approved` to today's date: `"YYYY-MM-DD"`.
- [ ] If they don't approve, don't add the story. Delete its files and entry.

## 6. Commit and push

- [ ] Every field is filled in, `approved` is set, there is no `sample: true` and no `[bracketed]` placeholder left.
- [ ] Run `powershell -ExecutionPolicy Bypass -File scripts\build-share-pages.ps1` to make the story's share page, `s/{id}/index.html` (the link to post on social media). Commit the `s/` folder with the story.
- [ ] The story page's "Copy link" button gives the `s/{id}/` address, so that link shows "Page not found" until the `s/` folder is pushed.
- [ ] `git status` shows only the change to `js/stories.js`, this story's files in `media/` and its folder in `s/`.
- [ ] Commit and push. The live site updates a minute or two later.

To take a story down later, see "Removing a story" in `README.md`.
