/* Admin panelinde girilen sayfa içeriklerini (localStorage) ilgili sayfalara uygular. Sunucu kodu yoktur. */
(function () {
  var KEY = "gs_page_content_v1";
  var data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { data = {}; }
  document.querySelectorAll("[data-gs-content]").forEach(function (el) {
    var v = data[el.getAttribute("data-gs-content")];
    if (typeof v === "string" && v.trim()) el.textContent = v.trim();
  });
})();
