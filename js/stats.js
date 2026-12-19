/* Visit, audio-play and copy-link counts with GoatCounter (cookieless). Loads last, after stories.js and site.js.
   Only story ids are ever sent: never names, quotes or other story text.
   Nothing loads and nothing is sent when the page is opened from a folder (file:), on localhost or on a private network.
   If count.js is blocked or unreachable, nothing happens and the site works as before. */
(function () {
  var SITE_CODE = "storiblongkaikai";
  var ENDPOINT = "https://" + SITE_CODE + ".goatcounter.com/count";
  var SCRIPT = "https://gc.zgo.at/count.js";

  /* site.js calls msStats.play(id) when a clip actually starts, and msStats.copy(id) after "Copy link" copies;
     both stay no-ops when not counting */
  var stats = window.msStats = { play: function () {}, copy: function () {} };

  function isLocal() {
    if (location.protocol !== "http:" && location.protocol !== "https:") return true;   // file: and anything else
    var h = (location.hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
    if (!h || h === "localhost" || /\.(localhost|local)$/.test(h)) return true;
    if (h === "::1" || /^f[cd][0-9a-f]{0,2}:/.test(h) || /^fe[89ab][0-9a-f]?:/.test(h)) return true;   // IPv6 loopback, private, link-local
    var ip = h.match(/^(\d+)\.(\d+)\.\d+\.\d+$/);
    if (!ip) return false;
    var a = +ip[1], b = +ip[2];
    return a === 127 || a === 10 || a === 0 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127);
  }
  if (isLocal()) return;

  var list = window.STORIES || [];
  function known(id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return true; return false; }

  var settings = { endpoint: ENDPOINT, path: location.pathname };
  if (document.getElementById("notebook")) {
    /* the same story site.js shows: the ?id= one, or the first if that id is unknown */
    var id = null;
    try { id = new URLSearchParams(location.search).get("id"); } catch (e) {}
    if (!known(id)) id = list.length ? list[0].id : null;
    if (!id) return;
    settings.path = "/story/" + id;
    settings.title = id;   // site.js puts the vendor's name in document.title: never send that
  }
  window.goatcounter = settings;

  var failed = false;
  function send(vars) {
    var tries = 0;
    (function attempt() {
      var gc = window.goatcounter;
      if (gc && typeof gc.count === "function") { try { gc.count(vars); } catch (e) {} return; }
      if (failed || ++tries > 40) return;   // blocked, offline, or still not there after 10 s: drop it
      setTimeout(attempt, 250);
    })();
  }

  var counted = {}, copiedIds = {};
  stats.play = function (id) {
    if (!known(id) || counted[id]) return;   // once per story per page load
    counted[id] = true;
    send({ path: "play/" + id, title: id, event: true });
  };
  stats.copy = function (id) {
    if (!known(id) || copiedIds[id]) return;   // once per story per page load
    copiedIds[id] = true;
    send({ path: "copy/" + id, title: id, event: true });
  };

  var s = document.createElement("script");
  s.async = true;
  s.src = SCRIPT;
  s.setAttribute("data-goatcounter", ENDPOINT);
  s.onerror = function () { failed = true; };
  document.body.appendChild(s);
})();
