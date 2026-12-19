/* Stori blong Kaikai: theme switch, the story carousel, and the story page.
   Plain JavaScript, no libraries, no build step. */
(function () {
  "use strict";
  var root = document.documentElement;
  var STORIES = window.STORIES || [];

  function store(key, val) { try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- theme ---------- */
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    store("ms-theme", t);
    var b = document.querySelector(".mode");
    if (b) b.setAttribute("aria-label", t === "night" ? "Switch to light mode" : "Switch to night mode");
  }
  var modeBtn = document.querySelector(".mode");
  if (modeBtn) {
    setTheme(root.getAttribute("data-theme") || "night");
    modeBtn.addEventListener("click", function () { setTheme(root.getAttribute("data-theme") === "night" ? "light" : "night"); });
  }

  /* ---------- shared bits ---------- */
  function playLabel(s) { return "Play " + s.name + "’s story"; }
  function pauseLabel(s) { return "Pause " + s.name + "’s story"; }
  /* the label a vendor goes by: the market where they sell, or their home province if no market is set */
  function label(s) { return s.market || s.province; }
  /* a story photo, or ph (the placeholder that place shows with no photo) when there is none. A photo that fails to load
     (a wrong or missing file) swaps itself for ph, which is aria-hidden like the no-photo state, so only one is read out;
     the failed path is remembered, so a redraw goes straight to ph */
  var badPhoto = {};
  function photoHTML(src, alt, ph, more) {
    if (!src || badPhoto[src]) return ph;
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (more || "") + ' data-ph="' + esc(ph) + '">';
  }
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG" || !img.hasAttribute("data-ph")) return;
    badPhoto[img.getAttribute("src")] = true;
    img.outerHTML = img.getAttribute("data-ph");
  }, true);
  function picHTML(s, size) {
    var initial = '<span class="initial" aria-hidden="true"' + (size ? ' style="font-size:' + size + 'px"' : "") + ">" + esc(s.name.charAt(0)) + "</span>";
    return photoHTML(s.photo, "Portrait of " + s.name, initial, ' loading="lazy"');
  }
  var audio = null, playingId = null;
  function playSVG(color) { return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' + color + '"><path d="M7 4l13 8-13 8z"/></svg>'; }
  function pauseSVG(color) { return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' + color + '"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'; }
  /* clips that failed to load, and clips already checked: the focus card checks only its front story's clip (metadata only) */
  var badClip = {}, checkedClip = {};
  function wirePlay(btn, s) {
    if (!btn) return;
    btn.setAttribute("data-story", s.id);
    if (!s.audio || badClip[s.audio]) { btn.hidden = true; return; }
    btn.hidden = false;
    var mine = function () { return btn.getAttribute("data-story") === s.id; };
    var showPlay = function () { if (mine()) { btn.innerHTML = playSVG(s.accent); btn.setAttribute("aria-label", playLabel(s)); } };
    /* the clip won't load: back to "play", and hidden like a story with no audio while this story is in front */
    var fail = function (a) {
      badClip[s.audio] = true;
      if (a && audio === a) { audio = null; playingId = null; }
      showPlay();
      if (mine()) btn.hidden = true;
    };
    if (!checkedClip[s.audio]) {
      checkedClip[s.audio] = true;
      var probe = new Audio(); probe.preload = "metadata";
      probe.addEventListener("error", function () { fail(null); });
      probe.src = s.audio;
    }
    btn.onclick = function () {
      if (audio && playingId === s.id && !audio.paused) { audio.pause(); return; }
      if (audio) audio.pause();
      var a = audio = new Audio(s.audio); playingId = s.id;
      a.addEventListener("play", function () { if (mine()) { btn.innerHTML = pauseSVG(s.accent); btn.setAttribute("aria-label", pauseLabel(s)); } });
      a.addEventListener("pause", showPlay);
      a.addEventListener("ended", showPlay);
      a.addEventListener("playing", function () { if (window.msStats) window.msStats.play(s.id); });
      a.addEventListener("error", function () { fail(a); });
      var p = a.play();
      /* play() is refused when the clip can't load (the error listener handles that) or when it's paused before it starts */
      if (p && p.catch) p.catch(function () { if (a.error) fail(a); else if (audio === a && a.paused) showPlay(); });
    };
  }

  /* ---------- hero polaroids ---------- */
  document.querySelectorAll("[data-hero-pic]").forEach(function (el) {
    var s = STORIES[Number(el.getAttribute("data-hero-pic"))];
    if (!s) return;
    el.style.background = s.tint;
    el.innerHTML = picHTML(s);
  });

  /* ---------- carousel ---------- */
  var stage = document.getElementById("carousel");
  if (stage && STORIES.length) {
    var N = STORIES.length, a = 360 / N, cardW = 220, cardH = 290, drumH = cardH + 80;
    var R = Math.max(480, N * (cardW + 44) / (2 * Math.PI));
    /* more than 12 stories make a wider drum: --drum-fit shrinks it (and the stage) to the footprint of 12; 1 at 12 or fewer */
    var fit = Math.min(1, Math.max(480, 12 * (cardW + 44) / (2 * Math.PI)) / R);
    stage.style.setProperty("--drum-fit", fit.toFixed(4));
    var M = 36, slatW = 2 * R * Math.sin(Math.PI / M) + 1.5, ap = R * Math.cos(Math.PI / M);
    var flags = ["#F28B82", "#F5B062", "#94D2C4", "#F6A5B5", "#D9A3E0"];
    var doodleCols = ["var(--d1)", "var(--d2)", "var(--d3)", "var(--d4)"];
    var tapes = ["t-peach", "t-mint", "t-pink", "t-lilac"];

    var floor = stage.querySelector(".floor");
    floor.style.width = Math.round(2 * R + 220) + "px";
    floor.style.marginLeft = -Math.round(R + 110) + "px";
    var rotor = stage.querySelector(".rotor");
    var html = '<div class="cap" aria-hidden="true" style="left:' + -(R + 4) + "px;top:" + -(R + 4) + "px;width:" + 2 * (R + 4) + "px;height:" + 2 * (R + 4) +
      "px;transform:rotateX(90deg) translateZ(" + drumH / 2 + 'px)"></div>';
    for (var j = 0; j < M; j++) {
      var extra = "";
      var top = 38 + (j * 7) % 30, col = doodleCols[j % 4];
      if (j % 6 === 3) extra = '<svg viewBox="0 0 30 30" style="top:' + top + "%;width:30px;height:30px;margin-left:-15px;stroke:" + col + ";transform:rotate(" + ((j * 37) % 60 - 30) + 'deg)"><path d="M15 3l3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1z"/></svg>';
      if (j % 6 === 0) extra = '<svg viewBox="0 0 44 18" style="top:' + top + "%;width:44px;height:18px;margin-left:-22px;stroke:" + col + '"><path d="M2 10c5-8 9 8 14 0s9 8 14 0 9 8 12 0"/></svg>';
      html += '<div class="slat" aria-hidden="true" style="left:' + (-slatW / 2).toFixed(2) + "px;top:" + -drumH / 2 + "px;width:" + slatW.toFixed(2) + "px;height:" + drumH +
        "px;background:" + (j % 2 ? "var(--drum-b)" : "var(--drum-a)") + ";transform:rotateY(" + j * 360 / M + "deg) translateZ(" + ap.toFixed(2) + 'px)">' +
        '<span class="flag" style="background:' + flags[j % flags.length] + '"></span>' + extra + "</div>";
    }
    STORIES.forEach(function (s, i) {
      html += '<button class="wcard" type="button" data-i="' + i + '" aria-label="Spin to ' + esc(s.name) + ", " + esc(label(s)) + '" style="left:' + -cardW / 2 + "px;top:" + -cardH / 2 +
        "px;width:" + cardW + "px;height:" + cardH + 'px">' +
        '<span class="tape ' + tapes[i % 4] + '" style="transform:rotate(' + (i % 2 ? 4 : -5) + 'deg)"></span>' +
        '<span class="pic" style="background:' + s.tint + '">' + picHTML(s, 56) + "</span>" +
        '<span class="who"><b>' + esc(s.name) + "</b><small>" + esc(label(s)) + "</small></span></button>";
    });
    rotor.innerHTML = html;
    var cards = rotor.querySelectorAll(".wcard");

    var focus = document.getElementById("focus");
    var counter = document.getElementById("counter");
    var step = 0;
    function activeIndex() { return ((step % N) + N) % N; }

    function render(pop) {
      var act = activeIndex();
      /* card i sits at +i steps round the drum, so the next story in the list is on the right of the front one */
      rotor.style.transform = "rotateY(" + -step * a + "deg)";
      cards.forEach(function (c, i) {
        var on = i === act;
        c.style.transform = "rotateY(" + i * a + "deg) translateZ(" + Math.round(R + 6) + "px) rotateZ(" + (i % 2 ? 2.2 : -1.8) + "deg) scale(" + (on ? 1.07 : 0.96) + ")";
        c.style.filter = on ? "none" : "brightness(0.78) saturate(0.85)";
        if (on) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current");
      });
      var s = STORIES[act];
      focus.style.boxShadow = "10px 10px 0 " + s.accent;
      focus.querySelector(".pic").style.background = s.tint;
      focus.querySelector(".pic").innerHTML = picHTML(s, 80) + '<span class="sticker" style="color:' + s.accent + '">' + esc(label(s)) + "</span>";
      focus.querySelector(".quote").textContent = "“" + s.quote.en + "”";
      focus.querySelector(".name").textContent = s.name;
      focus.querySelector(".read").setAttribute("href", "story.html?id=" + encodeURIComponent(s.id));
      var pb = focus.querySelector(".play");
      var playing = audio && playingId === s.id && !audio.paused;
      pb.innerHTML = playing ? pauseSVG(s.accent) : playSVG(s.accent);
      pb.setAttribute("aria-label", playing ? pauseLabel(s) : playLabel(s));
      wirePlay(pb, s);
      counter.textContent = (act + 1) + " of " + N;
      if (pop && !reduceMotion) { focus.classList.remove("pop"); void focus.offsetWidth; focus.classList.add("pop"); }
    }
    function spin(d) { step += d; render(true); }
    function goTo(i) {
      var d = ((i - activeIndex()) % N + N) % N;
      if (d > N / 2) d -= N;
      if (d) spin(d);
    }
    stage.querySelector(".next").addEventListener("click", function () { spin(1); });
    stage.querySelector(".prev").addEventListener("click", function () { spin(-1); });
    cards.forEach(function (c) { c.addEventListener("click", function () { goTo(Number(c.getAttribute("data-i"))); }); });
    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); spin(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); spin(-1); }
    });
    /* swipe on phones: the drum follows the finger, so a swipe left brings in the story on the right, and a swipe right the one on the left */
    var x0 = null;
    stage.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") x0 = e.clientX; });
    /* the browser took the gesture (an up-down scroll): forget it, so a later pointerup isn't read as a swipe */
    stage.addEventListener("pointercancel", function () { x0 = null; });
    stage.addEventListener("pointerup", function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) spin(dx < 0 ? 1 : -1);
    });
    render(false);
  }

  /* ---------- themes: the homepage's "What has changed?" notes, and the changed page's pinboard ---------- */
  (function () {
    var homeNotes = document.getElementById("theme-notes"), board = document.getElementById("pinboard");
    if (!homeNotes && !board) return;
    var said = function (s) { return s.changed && s.changed.en ? String(s.changed.en).trim() : ""; };
    /* every theme, in list order, with the stories that name it and have a changed line; any other story is left off, with a warning */
    var groups = (window.THEMES || []).map(function (t, i) { return { t: t, i: i, list: [] }; });
    STORIES.forEach(function (s) {
      var g = groups.filter(function (x) { return x.t.id === s.theme; })[0];
      if (!said(s)) console.warn('Stori blong Kaikai: story "' + s.id + '" has no "changed" line, so it is left off the "What has changed?" board.');
      else if (!g) console.warn('Stori blong Kaikai: story "' + s.id + '" has the unknown theme "' + s.theme + '", so it is left off the "What has changed?" board.');
      else g.list.push(s);
    });
    /* a theme no story uses yet doesn't show */
    groups = groups.filter(function (g) { return g.list.length; });

    /* homepage: one taped note per theme title; the colours and tilts cycle through five, by position (style.css) */
    if (homeNotes) {
      var turn = [-4, 5, -3, 4, -5];
      homeNotes.innerHTML = groups.map(function (g, k) {
        return '<li><span class="tape ' + (k % 5 === 1 ? "t-peach" : "t-cream") + '" style="transform:rotate(' + turn[k % 5] + 'deg)"></span>' + esc(g.t.title) + "</li>";
      }).join("");
      homeNotes.hidden = !groups.length;
    }

    /* changed page: one row per theme, its title on a torn strip and its notes pegged to a string.
       The row's colour comes from the theme's place in the list (pb-c1 to pb-c5), so it stays put when another theme is empty.
       Most notes take it; one in three is cream (never a theme's only note). Each note is one link to the story. */
    if (board) {
      board.innerHTML = groups.map(function (g, row) {
        var many = g.list.length > 1;
        var notes = g.list.map(function (s, j) {
          var pic = '<span class="pb-pic" aria-hidden="true"><span class="pb-ph" style="background:' + esc(s.tint) + '">' +
            photoHTML(s.photo, "", '<span class="pb-initial">' + esc(s.name.charAt(0)) + "</span>", ' loading="lazy"') + "</span></span>";
          /* read out as the words, then "name, place" (no initial); it starts with the visible words, as a link's name should */
          var heard = said(s) + " " + s.name + ", " + label(s);
          return '<li class="pb-li"><a class="pb-note' + (many && (row + j) % 3 === 0 ? " cream" : "") + '" href="story.html?id=' + encodeURIComponent(s.id) + '" aria-label="' + esc(heard) + '">' +
            '<span class="pb-said marker">' + esc(said(s)) + "</span>" +
            '<span class="pb-who">' + pic + '<span class="pb-id"><span class="pb-name">' + esc(s.name) + "</span>" +
            '<span class="pb-place">' + esc(label(s)) + "</span></span></span></a></li>";
        }).join("");
        return '<div class="pb-row pb-c' + (g.i % 5 + 1) + '"><div class="pb-head"><h2 class="pb-title brush torn">' + esc(g.t.title) + "</h2></div>" +
          '<div class="pb-wrap"><div class="pb-strings" aria-hidden="true"></div><ul class="pb-notes">' + notes + "</ul></div></div>";
      }).join("");
      board.closest(".pb-board").hidden = !groups.length;

      /* one string per line of notes: a wrapped line gets its own. Redrawn when a row changes size (the window, the fonts loading).
         Phones hide the strings and tape the notes instead (style.css). */
      var curves = ["M0 4C22 14 46 17 62 13S88 7 100 3", "M0 5C26 15 50 16 66 12S90 6 100 4", "M0 3C18 12 42 17 60 14S86 7 100 5"];
      var wraps = board.querySelectorAll(".pb-wrap");
      var strings = function () {
        wraps.forEach(function (w, row) {
          var tops = [];
          w.querySelectorAll(".pb-li").forEach(function (li) { if (tops.indexOf(li.offsetTop) < 0) tops.push(li.offsetTop); });
          var layer = w.querySelector(".pb-strings");
          if (layer.getAttribute("data-tops") === tops.join()) return;
          layer.setAttribute("data-tops", tops.join());
          layer.innerHTML = tops.map(function (t, k) {
            return '<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="top:' + (t - 12) + 'px"><path d="' + curves[(row + k) % 3] + '"/></svg>';
          }).join("");
        });
      };
      strings();
      if (window.ResizeObserver) { var ro = new ResizeObserver(strings); wraps.forEach(function (w) { ro.observe(w); }); }
      else window.addEventListener("resize", strings);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(strings);
    }
  })();

  /* ---------- story page: one notebook sheet, in one of four layouts ---------- */
  var book = document.getElementById("notebook");
  if (book) {
    var id = new URLSearchParams(location.search).get("id");
    var idx = -1;
    STORIES.forEach(function (s, i) { if (s.id === id) idx = i; });
    if (idx < 0 && id !== null) { location.replace("404.html"); return; }
    if (idx < 0) idx = 0;
    var s = STORIES[idx];
    var sheet = book.querySelector(".nb-inner");
    if (!s) { sheet.innerHTML = "<p>Story not found.</p>"; }
    else {
      var prev = STORIES[(idx - 1 + STORIES.length) % STORIES.length], next = STORIES[(idx + 1) % STORIES.length];
      document.title = s.name + ", " + label(s) + " | Stori blong Kaikai";

      /* which notebook: story.layout (1-4), or take the four in turn by position in the list */
      var L = [1, 2, 3, 4].indexOf(Number(s.layout)) >= 0 ? Number(s.layout) : (idx % 4) + 1;
      /* tape colours: the sheet's strip, the polaroid's corners, the two sticky notes */
      var look = {
        1: { tape: "t-lilac", photo: ["t-peach tl", "t-peach tr"], grows: "t-cream", changed: "t-peach" },
        2: { tape: "t-peach", photo: ["t-pink tl", "t-pink tr"], grows: "t-pink", changed: "t-cream" },
        3: { tape: "t-mint", photo: ["t-mint tl"], grows: "t-mint", changed: "t-lilac" },
        4: { tape: "t-cream", photo: ["t-lilac tl", "t-lilac tr"], grows: "t-mint", changed: "t-cream" }
      }[L];
      book.classList.add("nb-" + L);
      book.querySelector(".nb-tape").className = "tape nb-tape " + look.tape;

      var en = function (o) { return o && o.en ? o.en : ""; };
      var name = esc(s.name), where = esc(label(s));

      var photo = '<div class="nb-pol p-photo">' +
        look.photo.map(function (t) { return '<span class="tape ' + t + '"></span>'; }).join("") +
        '<div class="nb-pic" style="background:' + esc(s.tint) + '">' +
          photoHTML(s.photo, s.photoAlt || "Portrait of " + s.name, '<span class="nb-ph marker" aria-hidden="true">Portrait of ' + name + "</span>") +
        "</div></div>";

      var place = L === 1 ? '<p class="nb-from marker">' + (s.market ? "at " : "from ") + where + "</p>"
                : L === 4 ? '<p class="nb-strip marker torn">' + where + "</p>"
                : '<p class="nb-sticker marker">' + where + "</p>";
      /* the home province, under the market, only when the market is set and says something else */
      if (s.market && s.market !== s.province) place += '<p class="nb-from nb-home marker">From ' + esc(s.province) + "</p>";
      var head = '<div class="nb-head p-head"><h1 class="brush">' + (L === 2 ? '<span class="torn">' + name + "</span>" : name) + "</h1>" + place + "</div>";

      var quote = '<p class="nb-quote brush p-quote">“' + esc(s.quote.en) + "”</p>";

      /* audio: the original clip, plus an English voiceover in a second tab when story.audioEn is set,
         and English captions (story.captions, a .vtt) for the original clip only */
      var hasAudio = !!s.audio, hasEn = hasAudio && !!s.audioEn, hasCC = hasAudio && !!s.captions;
      /* a waveform drawn from the story id (and "-en" for the voiceover), so it stays the same on every visit */
      var waveHeights = function (key) {
        var hs = [], seed = 0;
        for (var c = 0; c < key.length; c++) seed = (seed * 31 + key.charCodeAt(c)) % 233280;
        for (var b = 0; b < 46; b++) {
          seed = (seed * 9301 + 49297) % 233280;
          hs.push(Math.round(24 + 70 * Math.abs(Math.sin(b / 3.2 + seed / 9000)) * (0.55 + 0.45 * seed / 233280)));
        }
        return hs;
      };
      var tabs = !hasEn ? "" : '<div class="atabs" role="tablist" aria-label="Choose the audio">' +
        '<button class="atab marker" type="button" role="tab" id="atab-0" aria-controls="listen-bar" aria-selected="true">' +
          '<span class="t-long">Original' + (s.audioLang ? " · " + esc(s.audioLang) : "") + '</span><span class="t-short">' + esc(s.audioLang || "Original") + "</span></button>" +
        '<button class="atab marker" type="button" role="tab" id="atab-1" aria-controls="listen-bar" aria-selected="false" tabindex="-1">' +
          '<span class="t-long">English voiceover</span><span class="t-short">English</span></button></div>';
      var listen = '<div class="nb-audio p-listen" id="listen"><div class="a-deck">' + tabs +
        '<div class="listen' + (hasAudio ? "" : " off") + '" id="listen-bar"' + (hasEn ? ' role="tabpanel" aria-labelledby="atab-0"' : "") + ">" +
          '<button class="lplay" type="button" aria-label="' + esc(playLabel(s)) + '"' + (hasAudio ? "" : " disabled") + ">" + playSVG("currentColor") + "</button>" +
          '<span class="wave" aria-hidden="true">' + waveHeights(s.id).map(function (h) { return '<i style="height:' + h + '%"></i>'; }).join("") + "</span>" +
          '<span class="ltime marker">' + (hasAudio ? "0:00 / 0:00" : "Clip coming soon") + "</span>" +
          (hasCC ? '<button class="cc" type="button" aria-pressed="true" aria-label="Show English captions" hidden>CC</button>' : "") +
        "</div></div>" +
        (hasEn ? '<p class="a-hint a-credit" hidden>English voiceover' + (s.voiceBy ? " by " + esc(s.voiceBy) : "") + ", from " + name + "’s own words.</p>" : "") +
        (hasCC ? '<p class="cap-strip torn" aria-live="polite" hidden><span class="cap-line"></span></p>' +
                 '<p class="a-hint a-cchint" hidden>English captions show here while it plays.</p>' : "") +
        "</div>";

      var note = function (kind, title, text) {
        if (!text) return "";
        return '<div class="nb-note note-' + kind + " p-" + kind + '"><span class="tape ' + look[kind] + '"></span><h2>' + title + '</h2><p class="marker">' + esc(text) + "</p></div>";
      };
      var grows = note("grows", "Grows", en(s.grows)), changed = note("changed", "What has changed", en(s.changed));

      /* transcript: one line per item of transcript.en, under the summary; closed until asked for */
      var lines = s.transcript && s.transcript.en ? [].concat(s.transcript.en) : [];
      lines = lines.filter(function (t) { return t && String(t).trim(); });
      var transcript = !lines.length ? "" : '<div class="nb-transcript">' +
        '<button class="tr-toggle marker" type="button" aria-expanded="false" aria-controls="transcript">Read the full transcript</button>' +
        '<div id="transcript" hidden><ol class="tr-list">' + lines.map(function (t) { return '<li><span class="tr-text">' + esc(t) + "</span></li>"; }).join("") + "</ol>" +
        '<p class="tr-note">Translated from ' + esc(s.audioLang || "the original language") + '.<span class="tr-tap" hidden> Tap a line to play from there.</span></p></div></div>';

      /* the summary: a paragraph for each block between blank lines (a single line break stays a space) */
      var paras = en(s.summary).split(/\n\s*\n/).filter(function (t) { return t.trim(); });
      var summary = '<div class="nb-summary p-summary" id="story">' + (paras.length ? paras : [""]).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + transcript + "</div>";

      var credit = [];
      if (s.recordedBy) credit.push("Recorded by " + esc(s.recordedBy) + ".");
      if (s.photoBy) credit.push("Portrait by " + esc(s.photoBy) + ".");
      var foot = '<p class="nb-credit p-credit">' + credit.join(" ") + (s.sample ? ' <span class="sample-flag">SAMPLE STORY</span>' : "") + "</p>";

      /* "Copy link": the story's share page, s/{id}/ (samples have none, so story.html?id={id}), as a full address built from
         wherever the site is served. Not shown when the page is opened from a folder (file:), where there is no address to share. */
      var shareUrl = location.protocol === "file:" ? "" :
        new URL(s.sample ? "story.html?id=" + encodeURIComponent(s.id) : "s/" + encodeURIComponent(s.id) + "/", location.href).href;
      var share = !shareUrl ? "" : '<div class="nb-share p-share">' +
        '<div class="share-row"><button type="button" class="copy-link marker">Copy link</button><span class="share-msg" role="status"></span></div>' +
        '<input class="share-field" type="text" readonly aria-label="Link to ' + name + '’s story" hidden></div>';

      /* each layout arranges the same pieces; the wrappers ("l-") flatten into one column on smaller screens */
      sheet.innerHTML = {
        1: '<div class="l-wrap l-cols"><div class="l-wrap l-main">' + head + quote + listen + summary + '</div><div class="l-wrap l-side">' + photo + grows + changed + "</div></div>",
        2: photo + '<div class="l-wrap l-row">' + head + grows + "</div>" + quote + listen + '<div class="l-wrap l-row2">' + summary + changed + "</div>",
        3: '<div class="l-wrap l-top">' + photo + '<div class="l-wrap l-right">' + head + listen + grows + "</div></div>" + quote + '<div class="l-wrap l-row2">' + changed + summary + "</div>",
        4: '<div class="l-wrap l-top">' + changed + photo + grows + "</div>" + head + quote + listen + summary
      }[L] + share + foot;

      /* the name and the "From" line: the longest unbroken piece of each (a word, or a part up to its hyphen) as --fw, in em of its font.
         The CSS keeps that piece inside the room the layout gives it (see .nb h1). Measured again once the fonts are in. */
      var fit = function () {
        var ctx = document.createElement("canvas").getContext("2d");
        if (!ctx) return;
        var widest = function (el, font, text) {
          if (!el) return;
          var w = 0;
          ctx.font = "100px " + font;
          text.replace(/-/g, "- ").split(/\s+/).forEach(function (p) { w = Math.max(w, ctx.measureText(p).width / 100); });
          el.style.setProperty("--fw", (Math.ceil(w * 1010) / 1000).toFixed(3));
        };
        widest(sheet.querySelector("h1"), "Knewave, cursive", s.name);
        widest(sheet.querySelector(".nb-home"), "'Permanent Marker', cursive", "From " + s.province);
      };
      fit();
      if (document.fonts) Promise.all([document.fonts.load("100px Knewave"), document.fonts.load("100px 'Permanent Marker'")]).then(fit);

      /* under the sheet: small taped polaroids for the previous and next stories, and "All stories" */
      var pagerPol = function (o, dir) {
        var aria = (dir === "prev" ? "Previous story: " : "Next story: ") + o.name + ", " + label(o);
        return '<a class="pg-pol pg-' + dir + '" href="story.html?id=' + encodeURIComponent(o.id) + '" aria-label="' + esc(aria) + '">' +
          '<span class="tape ' + (dir === "prev" ? "t-mint" : "t-pink") + '"></span>' +
          '<span class="pg-pic" style="background:' + esc(o.tint) + '">' +
            photoHTML(o.photo, "", '<span class="initial" aria-hidden="true">' + esc(o.name.charAt(0)) + "</span>", ' loading="lazy"') + "</span>" +
          '<span class="pg-name marker">' + (dir === "prev" ? "← " + esc(o.name) : esc(o.name) + " →") + "</span>" +
          '<span class="pg-prov">' + esc(label(o)) + "</span></a>";
      };
      book.insertAdjacentHTML("afterend",
        '<nav class="pager" aria-label="More stories">' +
          pagerPol(prev, "prev") +
          '<a class="pg-all marker" href="index.html#stories">All stories</a>' +
          pagerPol(next, "next") +
        "</nav>");

      /* transcript toggle */
      var trBtn = sheet.querySelector(".tr-toggle");
      if (trBtn) trBtn.addEventListener("click", function () {
        var open = trBtn.getAttribute("aria-expanded") !== "true";
        trBtn.setAttribute("aria-expanded", String(open));
        trBtn.textContent = open ? "Hide the transcript" : "Read the full transcript";
        sheet.querySelector("#transcript").hidden = !open;
      });

      /* copy link: the clipboard API, or, where that is missing or refused (some in-app browsers), a readonly field and
         execCommand("copy"); if that fails too, the field stays showing with the address selected for the reader to copy */
      var copyBtn = sheet.querySelector(".copy-link");
      if (copyBtn) {
        var shareMsg = sheet.querySelector(".share-msg"), shareField = sheet.querySelector(".share-field"), msgTimer = null;
        var say = function (text, brief) {
          clearTimeout(msgTimer);
          shareMsg.textContent = "";
          /* cleared first, so a second "Link copied" is announced again */
          msgTimer = setTimeout(function () {
            shareMsg.textContent = text;
            if (brief) msgTimer = setTimeout(function () { shareMsg.textContent = ""; }, 3000);
          }, 60);
        };
        var copied = function () {
          shareField.hidden = true;
          say("Link copied", true);
          copyBtn.focus();
          if (window.msStats && window.msStats.copy) window.msStats.copy(s.id);
        };
        var selectField = function () {
          shareField.focus();
          shareField.select();
          try { shareField.setSelectionRange(0, shareField.value.length); } catch (e) {}
        };
        var fallback = function () {
          shareField.value = shareUrl;
          shareField.hidden = false;
          selectField();
          var ok = false;
          try { ok = document.execCommand("copy"); } catch (e) {}
          if (ok) copied();
          else { say("Copy this link:"); selectField(); }
        };
        copyBtn.addEventListener("click", function () {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(shareUrl).then(copied, fallback);
          else fallback();
        });
      }

      /* the player: play/pause, time and waveform for the selected clip; captions and transcript follow the original */
      if (hasAudio) {
        var wrap = sheet.querySelector(".nb-audio"), bar = wrap.querySelector(".listen"), btn = bar.querySelector(".lplay");
        var timeEl = bar.querySelector(".ltime"), barEls = bar.querySelectorAll(".wave i"), tabEls = wrap.querySelectorAll(".atab");
        var ccBtn = bar.querySelector(".cc"), strip = wrap.querySelector(".cap-strip"), capLine = strip && strip.querySelector(".cap-line");
        var ccHint = wrap.querySelector(".a-cchint"), enCredit = wrap.querySelector(".a-credit");
        var clips = [], cur = 0, cues = [], ccWanted = true, origStarted = false, lineBtns = [], raf = null;
        var fmt = function (t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); };
        var clip = function () { return clips[cur]; };
        var cueText = function (c) { return c.text.replace(/<[^>]*>/g, ""); };
        var setBtn = function (playing) {
          btn.innerHTML = playing ? pauseSVG("currentColor") : playSVG("currentColor");
          btn.setAttribute("aria-label", (playing ? pauseLabel(s) : playLabel(s)) + (cur ? " in English" : ""));
        };
        var setOff = function (off) { bar.classList.toggle("off", off); btn.disabled = off; if (off) timeEl.textContent = "Clip coming soon"; };

        var update = function () {
          var a = clip(), d = isFinite(a.duration) ? a.duration : 0, t = a.currentTime, playing = !a.paused;
          if (!a.failed) timeEl.textContent = fmt(t) + " / " + fmt(d);
          var n = d ? Math.round(t / d * barEls.length) : 0;
          barEls.forEach(function (el, k) { el.classList.toggle("on", k < n); });
          /* the cue being spoken now; between cues, the one just finished */
          var k = -1, last = -1;
          if (cur === 0) cues.forEach(function (c, i) { if (t >= c.startTime && t < c.endTime) k = i; if (c.endTime <= t) last = i; });
          lineBtns.forEach(function (b, i) { b.classList.toggle("on", cur === 0 && playing && i === k); });
          if (strip) {
            var cc = cur === 0 && ccWanted && cues.length > 0;
            strip.hidden = !(cc && origStarted);
            ccHint.hidden = !(cc && !origStarted);
            if (cc && origStarted) {
              var c = k >= 0 ? cues[k] : last >= 0 ? cues[last] : null;
              var txt = c ? cueText(c) : "";
              if (capLine.textContent !== txt) capLine.textContent = txt;
              var p = !c ? 0 : k < 0 ? 100 : Math.min(100, (t - c.startTime) / Math.max(0.01, c.endTime - c.startTime) * 100);
              capLine.style.setProperty("--p", p.toFixed(1) + "%");
            }
          }
          if (enCredit) enCredit.hidden = cur !== 1;
        };
        /* smooth sweep while playing; with reduced motion, the timeupdate events (a few a second) are enough */
        var loop = function () { raf = null; update(); if (!clip().paused && !reduceMotion) raf = requestAnimationFrame(loop); };

        var makeClip = function (i, src, captions) {
          var a = document.createElement("audio");
          a.preload = "metadata";
          if (captions) {
            var tr = document.createElement("track");
            tr.kind = "captions"; tr.srclang = "en"; tr.label = "English"; tr.src = captions;
            a.appendChild(tr);
            tr.addEventListener("load", function () {
              cues = Array.prototype.slice.call(a.textTracks[0].cues || []);
              if (!cues.length) return;
              ccBtn.hidden = false;
              setCC();
              linkTranscript();
            });
            /* if the .vtt can't be loaded (some browsers refuse it when the page is opened from a folder),
               there's simply no CC button and the transcript stays as plain lines */
          }
          ["loadedmetadata", "timeupdate", "seeked"].forEach(function (ev) { a.addEventListener(ev, function () { if (a === clip()) update(); }); });
          a.addEventListener("play", function () {
            if (a !== clip()) return;
            if (i === 0) origStarted = true;
            setBtn(true);
            update();
            if (!raf && !reduceMotion) raf = requestAnimationFrame(loop);
          });
          a.addEventListener("pause", function () { if (a === clip()) { setBtn(false); update(); } });
          /* stats.js counts one play per story per page load, for either clip */
          a.addEventListener("playing", function () { if (window.msStats) window.msStats.play(s.id); });
          a.addEventListener("ended", function () { if (a !== clip()) return; a.currentTime = 0; if (i === 0) origStarted = false; update(); });
          a.addEventListener("error", function () { a.failed = true; if (a === clip()) setOff(true); });
          a.src = src;
          wrap.appendChild(a);
          if (captions) a.textTracks[0].mode = "hidden"; /* load the cues, but let us draw them */
          clips[i] = a;
          return a;
        };

        /* CC: on by default for the original, and kept as chosen; off (and unavailable) for the voiceover */
        var setCC = function () {
          if (!ccBtn) return;
          ccBtn.setAttribute("aria-pressed", String(cur === 0 && ccWanted));
          ccBtn.disabled = cur !== 0;
          update();
        };
        if (ccBtn) ccBtn.addEventListener("click", function () { ccWanted = !ccWanted; setCC(); });

        /* switching tabs stops playback, goes back to 0:00 and loads the other clip */
        var select = function (i) {
          if (i === cur) return;
          var a = clip();
          a.pause(); a.currentTime = 0;
          if (cur === 0) origStarted = false;
          cur = i;
          if (!clips[i]) makeClip(i, s.audioEn, "");
          clips[i].currentTime = 0;
          tabEls.forEach(function (t, k) { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
          bar.setAttribute("aria-labelledby", "atab-" + i);
          var hs = waveHeights(i ? s.id + "-en" : s.id);
          barEls.forEach(function (el, k) { el.style.height = hs[k] + "%"; });
          setOff(!!clips[i].failed);
          setBtn(false);
          setCC();
          update();
        };
        tabEls.forEach(function (t, k) {
          t.addEventListener("click", function () { select(k); });
          t.addEventListener("keydown", function (e) {
            var n = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: tabEls.length - 1 }[e.key];
            if (n === undefined) return;
            e.preventDefault();
            n = (n + tabEls.length) % tabEls.length;
            tabEls[n].focus();
            select(n);
          });
        });

        var play = function () { var p = clip().play(); if (p && p.catch) p.catch(function () {}); };
        btn.addEventListener("click", function () { if (!clip().paused) clip().pause(); else play(); });
        /* a transcript line: switch to the original if needed, seek to the line's cue and play */
        var playFrom = function (t) { select(0); clip().currentTime = t; play(); };

        /* once the captions load: transcript line n = cue n, each showing its start time and playing from there */
        var linkTranscript = function () {
          var list = sheet.querySelector(".tr-list");
          if (!list || cues.length !== lines.length) return;
          list.innerHTML = lines.map(function (t, i) {
            return '<li><button class="tr-line" type="button"><span class="tr-time marker">' + fmt(cues[i].startTime) + '</span><span class="tr-text">' + esc(t) + "</span></button></li>";
          }).join("");
          lineBtns = Array.prototype.slice.call(list.querySelectorAll(".tr-line"));
          lineBtns.forEach(function (b, i) { b.addEventListener("click", function () { playFrom(cues[i].startTime); }); });
          sheet.querySelector(".tr-tap").hidden = false;
        };

        /* opened straight from a folder (file://), browsers refuse to load a .vtt and log an error,
           so skip it there: no CC, and the transcript stays plain */
        var ccSrc = hasCC && location.protocol !== "file:" ? s.captions : "";
        makeClip(0, s.audio, ccSrc);
      }
    }
  }
})();
