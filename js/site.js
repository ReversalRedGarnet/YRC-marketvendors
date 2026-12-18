/* Market Stories: theme switch, the story carousel, and the story page.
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
  function picHTML(s, size) {
    if (s.photo) return '<img src="' + esc(s.photo) + '" alt="Portrait of ' + esc(s.name) + '" loading="lazy">';
    return '<span class="initial" aria-hidden="true"' + (size ? ' style="font-size:' + size + 'px"' : "") + ">" + esc(s.name.charAt(0)) + "</span>";
  }
  var audio = null, playingId = null;
  function playSVG(color) { return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' + color + '"><path d="M7 4l13 8-13 8z"/></svg>'; }
  function pauseSVG(color) { return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' + color + '"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'; }
  function wirePlay(btn, s) {
    if (!btn) return;
    if (!s.audio) { btn.hidden = true; return; }
    btn.hidden = false;
    btn.onclick = function () {
      if (audio && playingId === s.id && !audio.paused) { audio.pause(); return; }
      if (audio) audio.pause();
      audio = new Audio(s.audio); playingId = s.id;
      audio.addEventListener("play", function () { btn.innerHTML = pauseSVG(s.accent); btn.setAttribute("aria-label", pauseLabel(s)); });
      audio.addEventListener("pause", function () { btn.innerHTML = playSVG(s.accent); btn.setAttribute("aria-label", playLabel(s)); });
      audio.addEventListener("ended", function () { btn.innerHTML = playSVG(s.accent); });
      audio.play();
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
      html += '<button class="wcard" type="button" data-i="' + i + '" aria-label="Spin to ' + esc(s.name) + ", " + esc(s.province) + '" style="left:' + -cardW / 2 + "px;top:" + -cardH / 2 +
        "px;width:" + cardW + "px;height:" + cardH + 'px">' +
        '<span class="tape ' + tapes[i % 4] + '" style="transform:rotate(' + (i % 2 ? 4 : -5) + 'deg)"></span>' +
        '<span class="pic" style="background:' + s.tint + '">' + picHTML(s, 56) + "</span>" +
        '<span class="who"><b>' + esc(s.name) + "</b><small>" + esc(s.province) + "</small></span></button>";
    });
    rotor.innerHTML = html;
    var cards = rotor.querySelectorAll(".wcard");

    var focus = document.getElementById("focus");
    var counter = document.getElementById("counter");
    var step = 0;
    function activeIndex() { return ((step % N) + N) % N; }

    function render(pop) {
      var act = activeIndex();
      rotor.style.transform = "rotateY(" + step * a + "deg)";
      cards.forEach(function (c, i) {
        var on = i === act;
        c.style.transform = "rotateY(" + -i * a + "deg) translateZ(" + Math.round(R + 6) + "px) rotateZ(" + (i % 2 ? 2.2 : -1.8) + "deg) scale(" + (on ? 1.07 : 0.96) + ")";
        c.style.filter = on ? "none" : "brightness(0.78) saturate(0.85)";
        if (on) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current");
      });
      var s = STORIES[act];
      focus.style.boxShadow = "10px 10px 0 " + s.accent;
      focus.querySelector(".pic").style.background = s.tint;
      focus.querySelector(".pic").innerHTML = picHTML(s, 80) + '<span class="sticker" style="color:' + s.accent + '">' + esc(s.province) + "</span>";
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
    /* swipe on phones */
    var x0 = null;
    stage.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") x0 = e.clientX; });
    stage.addEventListener("pointerup", function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) spin(dx > 0 ? 1 : -1);
    });
    render(false);
  }

  /* ---------- story page: one notebook sheet, in one of four layouts ---------- */
  var book = document.getElementById("notebook");
  if (book) {
    var id = new URLSearchParams(location.search).get("id");
    var idx = -1;
    STORIES.forEach(function (s, i) { if (s.id === id) idx = i; });
    if (idx < 0) idx = 0;
    var s = STORIES[idx];
    var sheet = book.querySelector(".nb-inner");
    if (!s) { sheet.innerHTML = "<p>Story not found.</p>"; }
    else {
      var prev = STORIES[(idx - 1 + STORIES.length) % STORIES.length], next = STORIES[(idx + 1) % STORIES.length];
      document.title = s.name + ", " + s.province + " · Market Stories";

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
      var name = esc(s.name), prov = esc(s.province);

      var photo = '<div class="nb-pol p-photo">' +
        look.photo.map(function (t) { return '<span class="tape ' + t + '"></span>'; }).join("") +
        '<div class="nb-pic" style="background:' + esc(s.tint) + '">' +
          (s.photo ? '<img src="' + esc(s.photo) + '" alt="' + esc(s.photoAlt || "Portrait of " + s.name) + '">'
                   : '<span class="nb-ph marker" aria-hidden="true">Portrait of ' + name + "</span>") +
        "</div></div>";

      var place = L === 1 ? '<p class="nb-from marker">from ' + prov + "</p>"
                : L === 4 ? '<p class="nb-strip marker torn">' + prov + "</p>"
                : '<p class="nb-sticker marker">' + prov + "</p>";
      var head = '<div class="nb-head p-head"><h1 class="brush">' + (L === 2 ? '<span class="torn">' + name + "</span>" : name) + "</h1>" + place + "</div>";

      var quote = '<p class="nb-quote brush p-quote">“' + esc(s.quote.en) + "”</p>";

      /* audio bar: a waveform drawn from the story id, so it stays the same on every visit */
      var bars = "", seed = 0;
      for (var c = 0; c < s.id.length; c++) seed = (seed * 31 + s.id.charCodeAt(c)) % 233280;
      for (var b = 0; b < 46; b++) {
        seed = (seed * 9301 + 49297) % 233280;
        bars += '<i style="height:' + Math.round(24 + 70 * Math.abs(Math.sin(b / 3.2 + seed / 9000)) * (0.55 + 0.45 * seed / 233280)) + '%"></i>';
      }
      var listen = '<div class="listen p-listen' + (s.audio ? "" : " off") + '" id="listen">' +
        '<button class="lplay" type="button" aria-label="' + esc(playLabel(s)) + '"' + (s.audio ? "" : " disabled") + ">" + playSVG("currentColor") + "</button>" +
        '<span class="wave" aria-hidden="true">' + bars + "</span>" +
        '<span class="ltime marker">' + (s.audio ? "0:00 / 0:00" : "Clip coming soon") + "</span></div>";

      var note = function (kind, title, text) {
        if (!text) return "";
        return '<div class="nb-note note-' + kind + " p-" + kind + '"><span class="tape ' + look[kind] + '"></span><h2>' + title + '</h2><p class="marker">' + esc(text) + "</p></div>";
      };
      var grows = note("grows", "Grows", en(s.grows)), changed = note("changed", "What has changed", en(s.changed));

      var summary = '<div class="nb-summary p-summary" id="story"><p>' + esc(en(s.summary)) + "</p></div>";

      var credit = [];
      if (s.recordedBy) credit.push("Recorded by " + esc(s.recordedBy) + ".");
      if (s.photoBy) credit.push("Portrait by " + esc(s.photoBy) + ".");
      var foot = '<p class="nb-credit p-credit">' + credit.join(" ") + (s.sample ? ' <span class="sample-flag">SAMPLE STORY</span>' : "") + "</p>";

      /* each layout arranges the same pieces; the wrappers ("l-") flatten into one column on smaller screens */
      sheet.innerHTML = {
        1: '<div class="l-wrap l-cols"><div class="l-wrap l-main">' + head + quote + listen + summary + '</div><div class="l-wrap l-side">' + photo + grows + changed + "</div></div>",
        2: photo + '<div class="l-wrap l-row">' + head + grows + "</div>" + quote + listen + '<div class="l-wrap l-row2">' + summary + changed + "</div>",
        3: '<div class="l-wrap l-top">' + photo + '<div class="l-wrap l-right">' + head + listen + grows + "</div></div>" + quote + '<div class="l-wrap l-row2">' + changed + summary + "</div>",
        4: '<div class="l-wrap l-top">' + changed + photo + grows + "</div>" + head + quote + listen + summary
      }[L] + foot;

      /* under the sheet: small taped polaroids for the previous and next stories, and "All stories" */
      var pagerPol = function (o, dir) {
        var label = (dir === "prev" ? "Previous story: " : "Next story: ") + o.name + ", " + o.province;
        return '<a class="pg-pol pg-' + dir + '" href="story.html?id=' + encodeURIComponent(o.id) + '" aria-label="' + esc(label) + '">' +
          '<span class="tape ' + (dir === "prev" ? "t-mint" : "t-pink") + '"></span>' +
          '<span class="pg-pic" style="background:' + esc(o.tint) + '">' +
            (o.photo ? '<img src="' + esc(o.photo) + '" alt="" loading="lazy">' : '<span class="initial" aria-hidden="true">' + esc(o.name.charAt(0)) + "</span>") + "</span>" +
          '<span class="pg-name marker">' + (dir === "prev" ? "← " + esc(o.name) : esc(o.name) + " →") + "</span>" +
          '<span class="pg-prov">' + esc(o.province) + "</span></a>";
      };
      book.insertAdjacentHTML("afterend",
        '<nav class="pager" aria-label="More stories">' +
          pagerPol(prev, "prev") +
          '<a class="pg-all marker" href="index.html#stories">All stories</a>' +
          pagerPol(next, "next") +
        "</nav>");

      /* the clip: play/pause, time, and the waveform filling in as it plays */
      if (s.audio) {
        var bar = sheet.querySelector(".listen"), btn = bar.querySelector(".lplay"), timeEl = bar.querySelector(".ltime"), barEls = bar.querySelectorAll(".wave i");
        var clip = new Audio();
        clip.preload = "metadata";
        var fmt = function (t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); };
        var tick = function () {
          var d = isFinite(clip.duration) ? clip.duration : 0, n = d ? Math.round(clip.currentTime / d * barEls.length) : 0;
          timeEl.textContent = fmt(clip.currentTime) + " / " + fmt(d);
          barEls.forEach(function (el, k) { el.classList.toggle("on", k < n); });
        };
        clip.addEventListener("loadedmetadata", tick);
        clip.addEventListener("timeupdate", tick);
        clip.addEventListener("play", function () { btn.innerHTML = pauseSVG("currentColor"); btn.setAttribute("aria-label", pauseLabel(s)); });
        clip.addEventListener("pause", function () { btn.innerHTML = playSVG("currentColor"); btn.setAttribute("aria-label", playLabel(s)); });
        clip.addEventListener("ended", function () { clip.currentTime = 0; tick(); });
        clip.addEventListener("error", function () { bar.classList.add("off"); btn.disabled = true; timeEl.textContent = "Clip coming soon"; });
        btn.addEventListener("click", function () {
          if (!clip.paused) { clip.pause(); return; }
          var p = clip.play();
          if (p && p.catch) p.catch(function () {});
        });
        clip.src = s.audio;
      }
    }
  }
})();
