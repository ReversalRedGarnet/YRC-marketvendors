Put English caption files here, named after the story id (e.g. `rose.vtt`). Each file captions the story's original audio clip, and the story's `captions` field in `js/stories.js` points to it.

- Format: WebVTT (`.vtt`), saved as UTF-8. In Subtitle Edit, save with the "WebVTT" format.
- English only for now, even when the clip is in Pijin.
- Phrase by phrase: one short phrase per caption, timed to when it is said.
- Caption only the published short clip. Name places at province level only, as in the story.

A caption file looks like this:

```
WEBVTT

00:00:00.000 --> 00:00:03.200
[First phrase, in English]

00:00:03.200 --> 00:00:06.800
[Next phrase]
```
