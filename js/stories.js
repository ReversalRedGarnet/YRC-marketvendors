/*
  Market Stories: the story list.

  Every vendor is one entry. To add a real story, copy an entry, fill it in,
  and put the files in media/photos and media/audio (see README.md).

  id        short, lowercase, no spaces; used in the page link (story.html?id=rose)
  name      first name or the name the vendor agreed to
  province  province only, never the village or market stall
  photo     e.g. "media/photos/rose.jpg"  (leave "" until you have one)
  audio     e.g. "media/audio/rose.mp3"   (a SHORT clip only; leave "" until ready)
  quote     { en, pis }  one short line, in the vendor's words
  changed   { en, pis }  the "what has changed" line
  summary   { en, pis }  a few sentences for the story page
  tint      colour behind the photo while it loads, or when there's no photo
  accent    colour of the stickers and shadows for this story
  sample    true = placeholder. Delete every sample entry before launch.

  The site is English-only for now: only the en text is shown. The pis (Pijin)
  fields are kept for a possible Pijin version later and aren't shown on the site.

  This is a .js file, not .json, on purpose: it lets the site work when opened
  straight from a folder (no server), for offline previews with vendors.
*/
window.STORIES = [
  { id: "rose", name: "Rose", province: "Guadalcanal", photo: "", audio: "", tint: "#F8C3BE", accent: "#F28B82", sample: true,
    quote: { en: "The rain doesn\u2019t come when it used to.", pis: "Ren hem no save kam long taem blong hem nao." },
    changed: { en: "Rain arrives at the wrong time for planting.", pis: "Ren hem kam long rong taem for plantim." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "peter", name: "Peter", province: "Malaita", photo: "", audio: "", tint: "#BFE3DA", accent: "#94D2C4", sample: true,
    quote: { en: "My father\u2019s way of storing taro still works.", pis: "Wei blong dadi blong mi for kipim taro hem gud yet." },
    changed: { en: "Old ways of storing food still help.", pis: "Olfala wei for kipim kaikai hem helpem yet." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "lina", name: "Lina", province: "Western", photo: "", audio: "", tint: "#E6C7EB", accent: "#D9A3E0", sample: true,
    quote: { en: "After the flood, the soil was never the same.", pis: "Bihaen flad, graon hem no semsem moa." },
    changed: { en: "Floods changed the soil.", pis: "Flad hem chenisim graon." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "john", name: "John", province: "Guadalcanal", photo: "", audio: "", tint: "#F9D3A6", accent: "#F5B062", sample: true,
    quote: { en: "Town people want rice now, not kumara.", pis: "Pipol long taon laekem raes nao, no kumara." },
    changed: { en: "What town wants to eat is changing.", pis: "Kaikai wea taon laekem hem chenis." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "ellen", name: "Ellen", province: "Makira-Ulawa", photo: "", audio: "", tint: "#F6C9D3", accent: "#F6A5B5", sample: true,
    quote: { en: "We plant higher up the hill these days.", pis: "Mifala plantim antap long hil nao." },
    changed: { en: "Gardens are moving uphill.", pis: "Gaden hem muv go antap long hil." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "grace", name: "Grace", province: "Isabel", photo: "", audio: "", tint: "#C9D8EE", accent: "#94D2C4", sample: true,
    quote: { en: "Our ngali nut trees fruit later than before.", pis: "Ngali tri blong mifala hem garem frut leit nao." },
    changed: { en: "Trees fruit later in the year.", pis: "Olketa tri garem frut leit long yia." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "samuel", name: "Samuel", province: "Central", photo: "", audio: "", tint: "#F8C3BE", accent: "#F28B82", sample: true,
    quote: { en: "Sea water reaches my garden at king tide now.", pis: "Solwota hem kasem gaden blong mi taem haetaed nao." },
    changed: { en: "Salt water reaches the gardens.", pis: "Solwota kasem olketa gaden." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "mary", name: "Mary", province: "Temotu", photo: "", audio: "", tint: "#BFE3DA", accent: "#94D2C4", sample: true,
    quote: { en: "We dry fish the old way when the ship can\u2019t come.", pis: "Mifala draem fis long olfala wei taem sip no kam." },
    changed: { en: "Ships come less often.", pis: "Sip no kam tumas nao." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "joseph", name: "Joseph", province: "Choiseul", photo: "", audio: "", tint: "#E6C7EB", accent: "#D9A3E0", sample: true,
    quote: { en: "Our creek runs brown after every big rain.", pis: "Krik blong mifala hem braon bihaen evri big ren." },
    changed: { en: "Creeks run muddy after rain.", pis: "Krik hem doti bihaen ren." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "ruth", name: "Ruth", province: "Rennell-Bellona", photo: "", audio: "", tint: "#F9D3A6", accent: "#F5B062", sample: true,
    quote: { en: "Young people buy noodles instead of growing food.", pis: "Yangfala baem nudol, no plantim kaikai." },
    changed: { en: "Young people grow less food.", pis: "Yangfala no plantim kaikai tumas." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "david", name: "David", province: "Malaita", photo: "", audio: "", tint: "#F6C9D3", accent: "#F6A5B5", sample: true,
    quote: { en: "I sell cassava now because it handles the dry spells.", pis: "Mi salem kasava nao bikos hem stanap strong long draetaem." },
    changed: { en: "Hardier crops for dry spells.", pis: "Kaikai wea strong long draetaem." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } },
  { id: "anna", name: "Anna", province: "Western", photo: "", audio: "", tint: "#C9D8EE", accent: "#94D2C4", sample: true,
    quote: { en: "My grandmother\u2019s seeds still grow best.", pis: "Sid blong grani blong mi nao hem gro gud winim." },
    changed: { en: "Old seeds do best.", pis: "Olfala sid hem gro gud." },
    summary: { en: "[Sample story. A short summary of the interview goes here.]", pis: "[Sampol stori. Smol toktok abaotem intaviu hem stap long hia.]" } }
];
