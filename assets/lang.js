/* NodPlay — language boot + switcher
   Order: ?lang= > localStorage > browser languages > en */
(function () {
  var SUPPORTED = ["en", "zh-Hans", "zh-Hant"];
  var STORE = "nodplay.lang";
  var html = document.documentElement;

  function normalize(tag) {
    if (!tag) return null;
    var t = String(tag).toLowerCase();
    if (t === "zh-hant" || t === "zh-tw" || t === "zh-hk" || t === "zh-mo") return "zh-Hant";
    if (t.indexOf("hant") !== -1) return "zh-Hant";
    if (t.indexOf("zh") === 0) return "zh-Hans";
    if (t.indexOf("hans") !== -1) return "zh-Hans";
    if (t.indexOf("en") === 0) return "en";
    return null;
  }

  function fromQuery() {
    try {
      var q = new URLSearchParams(window.location.search).get("lang");
      return q ? normalize(q) : null;
    } catch (e) { return null; }
  }

  function fromStore() {
    try { return normalize(localStorage.getItem(STORE)); } catch (e) { return null; }
  }

  function fromBrowser() {
    var lists = [];
    if (navigator.languages && navigator.languages.length) lists = navigator.languages;
    else if (navigator.language) lists = [navigator.language];
    for (var i = 0; i < lists.length; i++) {
      var m = normalize(lists[i]);
      if (m) return m;
    }
    return null;
  }

  var TITLE_ATTR = { en: "data-title-en", "zh-Hans": "data-title-hans", "zh-Hant": "data-title-hant" };

  // Country-qualified App Store links: a region-less link (/app/id...) is
  // redirected to the storefront root on desktop browsers, so match the
  // region to the page language instead.
  var STORE_URLS = {
    en: "https://apps.apple.com/us/app/id6841477910",
    "zh-Hans": "https://apps.apple.com/cn/app/id6841477910",
    "zh-Hant": "https://apps.apple.com/tw/app/id6841477910"
  };

  function apply(lang) {
    html.setAttribute("data-lang", lang);
    html.setAttribute("lang", lang === "en" ? "en" : (lang === "zh-Hant" ? "zh-Hant" : "zh-CN"));
    var t = html.getAttribute(TITLE_ATTR[lang]);
    if (t) document.title = t;
    var store = STORE_URLS[lang] || STORE_URLS.en;
    var appLinks = document.querySelectorAll("a[data-appstore]");
    for (var j = 0; j < appLinks.length; j++) {
      appLinks[j].setAttribute("href", store);
    }
    var btns = document.querySelectorAll("[data-setlang]");
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute("data-setlang") === lang;
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
    try { document.dispatchEvent(new CustomEvent("nodplay:lang", { detail: lang })); } catch (e) {}
  }

  var initial = fromQuery() || fromStore() || fromBrowser() || "en";

  function start() {
    apply(initial);
    var btns = document.querySelectorAll("[data-setlang]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var lang = this.getAttribute("data-setlang");
        if (SUPPORTED.indexOf(lang) === -1) return;
        try { localStorage.setItem(STORE, lang); } catch (e) {}
        apply(lang);
        // keep ?lang= in sync so a shared link opens in the same language
        try {
          var url = new URL(window.location.href);
          url.searchParams.set("lang", lang);
          history.replaceState(null, "", url.toString());
        } catch (e) {}
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
