/*
  Stori blong Kaikai: the story list.

  Every vendor is one entry. To add a real story, copy an entry, fill it in,
  and put the files in media/photos and media/audio (see README.md).

  id        short, lowercase, no spaces; used in the page link (story.html?id=rose)
  name      first name or the name the vendor agreed to
  province  the vendor's home province; shown on their story page
  market    the market where the vendor sells, e.g. "Honiara Central Market";
            shown as the label everywhere. If left "", the province is shown instead.
  photo     e.g. "media/photos/rose.jpg"  (leave "" until you have one)
  audio     e.g. "media/audio/rose.mp3"   (a SHORT clip only; leave "" until ready)
  quote     { en, pis }  one short line, in the vendor's words
  changed   { en, pis }  the "what has changed" line
  theme     the id of one theme from the theme list below, e.g. "rain"; the
            "What has changed?" page and the homepage group the changed lines by it
  summary   { en, pis }  a few sentences for the story page
            separate paragraphs with a blank line, written as \n\n inside the string.
  tint      colour behind the photo while it loads, or when there's no photo
  accent    colour of the stickers and shadows for this story
  sample    true = placeholder. Delete every sample entry before launch.

  Story page fields:
  layout      1-4, which notebook design the story page uses. If missing,
              stories take designs in turn by their position in the list.
  grows       { en, pis }  what the vendor grows or sells, in their words,
              e.g. "taro, slippery cabbage, bananas"
  photoAlt    one sentence describing the portrait, for screen readers
  audioLang   language of the original clip, e.g. "Pijin"
  audioEn     optional English voiceover clip, e.g. "media/audio/rose-en.mp3";
              leave "" if there is none
  captions    English captions for the original clip, e.g. "media/captions/rose.vtt"
              (phrase by phrase, made in Subtitle Edit; see media/captions/README.md)
  transcript  { en, pis }  full text of the clip; en and pis are each an array
              of lines, in English and in Pijin
  recordedBy  who interviewed the vendor (A.D. Orihao or a volunteer's name)
  photoBy     who took the portrait
  voiceBy     who voiced the English version; "" if none
  approved    date the vendor approved their story, "YYYY-MM-DD"; "" until then

  File fields (photo, audio, audioEn, captions) stay "" until the file is ready.
  A blank entry with every field is at the bottom of the list, ready to copy.
  The step-by-step checklist is in ADDING-A-STORY.md.

  The site is English-only for now: only the en text is shown. The pis (Pijin)
  fields are kept for a possible Pijin version later and aren't shown on the site.

  Themes: the list just below. Each theme has an id (short, lowercase, no spaces)
  and a title. The "What has changed?" page (changed.html) shows one row per theme,
  in this order, with the changed line of every story whose theme field is that id;
  the homepage's "What has changed?" notes show the same titles. A theme no story
  uses yet doesn't show. A story with no changed line, or a theme id that isn't in
  the list, is left off the board (the browser console names it).
  To rename a theme, change its title only: the id stays, so the stories keep it.
  To add one, add { id, title } where it should come in the order. To remove one,
  move its stories to another theme first, then delete it.

  This is a .js file, not .json, on purpose: it lets the site work when opened
  straight from a folder (no server), for offline previews with vendors.
*/
window.THEMES = [
  { id: "rain", title: "Rain at the wrong time" },
  { id: "floods", title: "Floods and soil" },
  { id: "logging", title: "Logging upstream" },
  { id: "town", title: "What town wants to eat" },
  { id: "oldways", title: "Old ways that still work" },
];

window.STORIES = [
  { id: "rose", name: "Rose", province: "Guadalcanal", photo: "", audio: "", tint: "#F8C3BE", accent: "#F28B82", sample: true,
    quote: { en: "The rain doesn\u2019t come when it used to.", pis: "Ren hem no save kam long taem blong hem nao." },
    changed: { en: "Rain arrives at the wrong time for planting.", pis: "Ren hem kam long rong taem for plantim." },
    theme: "rain",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 1, grows: { en: "[what Rose grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Rose\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "peter", name: "Peter", province: "Malaita", photo: "", audio: "", tint: "#BFE3DA", accent: "#94D2C4", sample: true,
    quote: { en: "My father\u2019s way of storing taro still works.", pis: "Wei blong dadi blong mi for kipim taro hem gud yet." },
    changed: { en: "Old ways of storing food still help.", pis: "Olfala wei for kipim kaikai hem helpem yet." },
    theme: "oldways",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 2, grows: { en: "[what Peter grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Peter\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "lina", name: "Lina", province: "Western", photo: "", audio: "", tint: "#E6C7EB", accent: "#D9A3E0", sample: true,
    quote: { en: "After the flood, the soil was never the same.", pis: "Bihaen flad, graon hem no semsem moa." },
    changed: { en: "Floods changed the soil.", pis: "Flad hem chenisim graon." },
    theme: "floods",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 3, grows: { en: "[what Lina grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Lina\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "john", name: "John", province: "Guadalcanal", photo: "", audio: "", tint: "#F9D3A6", accent: "#F5B062", sample: true,
    quote: { en: "Town people want rice now, not kumara.", pis: "Pipol long taon laekem raes nao, no kumara." },
    changed: { en: "What town wants to eat is changing.", pis: "Kaikai wea taon laekem hem chenis." },
    theme: "town",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 4, grows: { en: "[what John grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing John\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "ellen", name: "Ellen", province: "Makira-Ulawa", photo: "", audio: "", tint: "#F6C9D3", accent: "#F6A5B5", sample: true,
    quote: { en: "We plant higher up the hill these days.", pis: "Mifala plantim antap long hil nao." },
    changed: { en: "Gardens are moving uphill.", pis: "Gaden hem muv go antap long hil." },
    theme: "floods",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 1, grows: { en: "[what Ellen grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Ellen\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "grace", name: "Grace", province: "Isabel", photo: "", audio: "", tint: "#C9D8EE", accent: "#94D2C4", sample: true,
    quote: { en: "Our ngali nut trees fruit later than before.", pis: "Ngali tri blong mifala hem garem frut leit nao." },
    changed: { en: "Trees fruit later in the year.", pis: "Olketa tri garem frut leit long yia." },
    theme: "rain",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 2, grows: { en: "[what Grace grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Grace\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "samuel", name: "Samuel", province: "Central", photo: "", audio: "", tint: "#F8C3BE", accent: "#F28B82", sample: true,
    quote: { en: "Sea water reaches my garden at king tide now.", pis: "Solwota hem kasem gaden blong mi taem haetaed nao." },
    changed: { en: "Salt water reaches the gardens.", pis: "Solwota kasem olketa gaden." },
    theme: "floods",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 3, grows: { en: "[what Samuel grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Samuel\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "mary", name: "Mary", province: "Temotu", photo: "", audio: "", tint: "#BFE3DA", accent: "#94D2C4", sample: true,
    quote: { en: "We dry fish the old way when the ship can\u2019t come.", pis: "Mifala draem fis long olfala wei taem sip no kam." },
    changed: { en: "Ships come less often.", pis: "Sip no kam tumas nao." },
    theme: "town",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 4, grows: { en: "[what Mary grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Mary\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "joseph", name: "Joseph", province: "Choiseul", photo: "", audio: "", tint: "#E6C7EB", accent: "#D9A3E0", sample: true,
    quote: { en: "Our creek runs brown after every big rain.", pis: "Krik blong mifala hem braon bihaen evri big ren." },
    changed: { en: "Creeks run muddy after rain.", pis: "Krik hem doti bihaen ren." },
    theme: "floods",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 1, grows: { en: "[what Joseph grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Joseph\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "ruth", name: "Ruth", province: "Rennell-Bellona", photo: "", audio: "", tint: "#F9D3A6", accent: "#F5B062", sample: true,
    quote: { en: "Young people buy noodles instead of growing food.", pis: "Yangfala baem nudol, no plantim kaikai." },
    changed: { en: "Young people grow less food.", pis: "Yangfala no plantim kaikai tumas." },
    theme: "town",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 2, grows: { en: "[what Ruth grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Ruth\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "david", name: "David", province: "Malaita", photo: "", audio: "", tint: "#F6C9D3", accent: "#F6A5B5", sample: true,
    quote: { en: "I sell cassava now because it handles the dry spells.", pis: "Mi salem kasava nao bikos hem stanap strong long draetaem." },
    changed: { en: "Hardier crops for dry spells.", pis: "Kaikai wea strong long draetaem." },
    theme: "rain",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 3, grows: { en: "[what David grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing David\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  { id: "anna", name: "Anna", province: "Western", photo: "", audio: "", tint: "#C9D8EE", accent: "#94D2C4", sample: true,
    quote: { en: "My grandmother\u2019s seeds still grow best.", pis: "Sid blong grani blong mi nao hem gro gud winim." },
    changed: { en: "Old seeds do best.", pis: "Olfala sid hem gro gud." },
    theme: "oldways",
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" },
    layout: 4, grows: { en: "[what Anna grows or sells, in their words, e.g. taro, slippery cabbage, bananas]", pis: "[in Pijin]" },
    photoAlt: "[One sentence describing Anna\u2019s portrait, for screen readers]",
    audioLang: "[Pijin]", audioEn: "", captions: "",
    transcript: { en: ["[First line of the clip, in English]", "[Next line]"], pis: ["[First line of the clip, in Pijin]", "[Next line]"] },
    recordedBy: "[A.D. Orihao or a volunteer\u2019s name]", photoBy: "[PHOTOGRAPHER NAME]", voiceBy: "", approved: "" },
  /* Blank entry, ready to copy. Paste it above this comment, remove the comment marks,
     fill in every field, and set "approved" once the vendor has approved their story.
  { id: "", name: "", province: "", market: "", photo: "", audio: "", tint: "", accent: "",
    quote: { en: "", pis: "" },
    changed: { en: "", pis: "" },
    theme: "",
    summary: { en: "", pis: "" },
    layout: 1, grows: { en: "", pis: "" },
    photoAlt: "",
    audioLang: "", audioEn: "", captions: "",
    transcript: { en: [""], pis: [""] },
    recordedBy: "", photoBy: "", voiceBy: "", approved: "" },
  */
];
