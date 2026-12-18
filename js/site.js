/* Market Stories: theme and language switches, the story carousel, and the story page.
   Plain JavaScript, no libraries, no build step. */
(function () {
  "use strict";
  var root = document.documentElement;
  var STORIES = window.STORIES || [];

  function store(key, val) { try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lang() { return root.getAttribute("data-lang") === "pis" ? "pis" : "en"; }
  function other(l) { return l === "pis" ? "en" : "pis"; }
  function tr(en, pis) { return lang() === "pis" ? pis : en; }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var listeners = []; /* run after every language change, so JS-made text redraws */

  /* ---------- theme ---------- */
  function modeLabel() {
    var b = document.querySelector(".mode");
    if (!b) return;
    if (root.getAttribute("data-theme") === "night") b.setAttribute("aria-label", tr("Switch to light mode", "Chenisim go long laet mod"));
    else b.setAttribute("aria-label", tr("Switch to night mode", "Chenisim go long naet mod"));
  }
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    store("ms-theme", t);
    modeLabel();
  }
  var modeBtn = document.querySelector(".mode");
  if (modeBtn) {
    setTheme(root.getAttribute("data-theme") || "night");
    modeBtn.addEventListener("click", function () { setTheme(root.getAttribute("data-theme") === "night" ? "light" : "night"); });
  }
  listeners.push(modeLabel);

  /* ---------- aria-labels written in the HTML ---------- */
  function htmlLabels() {
    var mainNav = document.querySelector(".nav nav");
    if (mainNav) mainNav.setAttribute("aria-label", tr("Main", "Main nav"));
    var c = document.getElementById("carousel");
    if (!c) return;
    c.setAttribute("aria-label", tr("Vendor stories", "Olketa stori blong pipol long maket"));
    var p = c.querySelector(".prev"), n = c.querySelector(".next");
    if (p) p.setAttribute("aria-label", tr("Spin back to the previous story", "Raonem go bak long stori bifoa"));
    if (n) n.setAttribute("aria-label", tr("Spin the carousel to the next story", "Raonem go long nekis stori"));
  }
  listeners.push(htmlLabels);

  /* ---------- language ---------- */
  function setLang(l) {
    root.setAttribute("data-lang", l);
    root.setAttribute("lang", l === "pis" ? "pis" : "en");
    store("ms-lang", l);
    document.querySelectorAll(".tab[data-set-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === l)); });
    listeners.forEach(function (fn) { fn(); });
  }
  document.querySelectorAll(".tab[data-set-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-set-lang")); });
  });
  setLang(lang());

  /* ---------- shared bits ---------- */
  function portrait(s) { return tr("Portrait of " + s.name, "Foto blong " + s.name); }
  function playLabel(s) { return tr("Play " + s.name + "’s story", "Plei stori blong " + s.name); }
  function pauseLabel(s) { return tr("Pause " + s.name + "’s story", "Stopem stori blong " + s.name); }
  function picHTML(s, size) {
    if (s.photo) return '<img src="' + esc(s.photo) + '" alt="' + esc(portrait(s)) + '" loading="lazy">';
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
  function drawHero() {
    document.querySelectorAll("[data-hero-pic]").forEach(function (el) {
      var s = STORIES[Number(el.getAttribute("data-hero-pic"))];
      if (!s) return;
      el.style.background = s.tint;
      el.innerHTML = picHTML(s);
    });
  }
  listeners.push(drawHero);
  drawHero();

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
      html += '<button class="wcard" type="button" data-i="' + i + '" style="left:' + -cardW / 2 + "px;top:" + -cardH / 2 +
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
        var cs = STORIES[i], img = c.querySelector("img");
        c.setAttribute("aria-label", tr("Spin to " + cs.name + ", " + cs.province, "Raonem go long " + cs.name + ", " + cs.province));
        if (img) img.alt = portrait(cs);
      });
      var s = STORIES[act], l = lang();
      focus.style.boxShadow = "10px 10px 0 " + s.accent;
      focus.querySelector(".pic").style.background = s.tint;
      focus.querySelector(".pic").innerHTML = picHTML(s, 80) + '<span class="sticker" style="color:' + s.accent + '">' + esc(s.province) + "</span>";
      focus.querySelector(".quote").textContent = "\u201C" + s.quote[l] + "\u201D";
      focus.querySelector(".second").textContent = s.quote[other(l)];
      focus.querySelector(".name").textContent = s.name;
      focus.querySelector(".read").setAttribute("href", "story.html?id=" + encodeURIComponent(s.id));
      var pb = focus.querySelector(".play");
      var playing = audio && playingId === s.id && !audio.paused;
      pb.innerHTML = playing ? pauseSVG(s.accent) : playSVG(s.accent);
      pb.setAttribute("aria-label", playing ? pauseLabel(s) : playLabel(s));
      wirePlay(pb, s);
      counter.textContent = (act + 1) + (l === "pis" ? " long " : " of ") + N;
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
    listeners.push(function () { render(false); });
    render(false);
  }

  /* ---------- story page ---------- */
  var page = document.getElementById("story");
  if (page) {
    var id = new URLSearchParams(location.search).get("id");
    var idx = -1;
    STORIES.forEach(function (s, i) { if (s.id === id) idx = i; });
    if (idx < 0) idx = 0;
    var drawStory = function () {
      var s = STORIES[idx], l = lang();
      if (!s) { page.innerHTML = "<p>" + esc(tr("Story not found.", "Mifala no faendem disfala stori.")) + "</p>"; return; }
      var prev = STORIES[(idx - 1 + STORIES.length) % STORIES.length], next = STORIES[(idx + 1) % STORIES.length];
      document.title = s.name + ", " + s.province + " \u00B7 Market Stories";
      page.innerHTML =
        '<div class="story-top">' +
          '<div class="polaroid"><span class="tape t-peach"></span><div class="pic" style="background:' + s.tint + '">' + picHTML(s, 110) + "</div></div>" +
          '<div class="txt">' +
            (s.sample ? '<span class="sample-flag">' + (l === "pis" ? "SAMPOL STORI" : "SAMPLE STORY") + "</span>" : "") +
            '<h1 class="brush">' + esc(s.name) + '</h1>' +
            '<p class="marker" style="margin:0;font-size:22px;color:var(--swipe)">' + esc(s.province) + "</p>" +
            '<p class="quote">\u201C' + esc(s.quote[l]) + "\u201D</p>" +
            '<p class="second">' + esc(s.quote[other(l)]) + "</p>" +
            (s.audio ? '<audio controls preload="none" src="' + esc(s.audio) + '"></audio>' : "") +
          "</div>" +
        "</div>" +
        '<div class="changed-line">' + esc(s.changed[l]) + "</div>" +
        "<p>" + esc(s.summary[l]) + "</p>" +
        '<nav class="pager" aria-label="' + esc(tr("More stories", "Moa stori")) + '">' +
          '<a href="story.html?id=' + encodeURIComponent(prev.id) + '">\u2190 ' + esc(prev.name) + "</a>" +
          '<a href="index.html#stories">' + (l === "pis" ? "Evri stori" : "All stories") + "</a>" +
          '<a href="story.html?id=' + encodeURIComponent(next.id) + '">' + esc(next.name) + " \u2192</a>" +
        "</nav>";
    };
    listeners.push(drawStory);
    drawStory();
  }
})();
