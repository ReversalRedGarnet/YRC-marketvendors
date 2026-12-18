/* Runs before the page paints, so there's no flash of the wrong theme or language. */
(function () {
  var r = document.documentElement, t = null, l = null;
  try { t = localStorage.getItem("ms-theme"); l = localStorage.getItem("ms-lang"); } catch (e) {}
  if (t !== "night" && t !== "light") t = (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) ? "light" : "night";
  r.setAttribute("data-theme", t);
  r.setAttribute("data-lang", l === "pis" ? "pis" : "en");
})();
