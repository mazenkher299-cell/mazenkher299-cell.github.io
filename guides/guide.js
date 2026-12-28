/* Shared theme & bilingual switcher for standalone Adaty guide pages */
(() => {
  const langBtn = document.getElementById("langToggleBtn");
  const themeBtn = document.getElementById("themeToggleBtn");

  let lang = localStorage.getItem("adaty_lang") || "ar";
  let theme =
    localStorage.getItem("adaty_theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  function applyTheme(next) {
    theme = next === "dark" ? "dark" : "light";
    localStorage.setItem("adaty_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
  }

  function applyLang(next) {
    lang = next === "en" ? "en" : "ar";
    localStorage.setItem("adaty_lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    if (langBtn) {
      const label = langBtn.querySelector("span");
      if (label) label.textContent = lang === "ar" ? "English" : "العربية";
    }

    const titleAttr = lang === "ar" ? "data-title-ar" : "data-title-en";
    const t = document.documentElement.getAttribute(titleAttr);
    if (t) document.title = t;
  }

  if (themeBtn) themeBtn.addEventListener("click", () => applyTheme(theme === "dark" ? "light" : "dark"));
  if (langBtn) langBtn.addEventListener("click", () => applyLang(lang === "ar" ? "en" : "ar"));

  applyTheme(theme);
  applyLang(lang);
})();

/* Email signup module (optional newsletter). Loaded from the site root. */
(() => {
  if (document.getElementById("nl-root") || document.querySelector("script[data-nl-signup]")) return;
  const s = document.createElement("script");
  s.src = "/newsletter.js";
  s.defer = true;
  s.setAttribute("data-nl-signup", "");
  document.body.appendChild(s);
})();
