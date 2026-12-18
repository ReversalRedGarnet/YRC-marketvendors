/* Runs before the page paints, so there's no flash of the wrong theme. */
(function () {
  var r = document.documentElement, t = null;
  try { t = localStorage.getItem("ms-theme"); } catch (e) {}
  if (t !== "night" && t !== "light") t = (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) ? "light" : "night";
  r.setAttribute("data-theme", t);
})();
