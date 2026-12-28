/* ==========================================================================
   أداتي | Adaty — Core Shell Controller (Tabs, i18n, Theme, Modals, Toast)
   ========================================================================== */

(() => {
  const dict = window.ADATY_I18N;
  const tabBtns = Array.from(document.querySelectorAll("[data-tab]"));
  const panels = Array.from(document.querySelectorAll("[data-panel]"));
  const langToggle = document.getElementById("langToggleBtn");
  const themeToggle = document.getElementById("themeToggleBtn");
  const toastEl = document.getElementById("toast");

  const modalBackdrop = document.getElementById("infoModal");
  const modalTitle = document.getElementById("infoModalTitle");
  const modalBody = document.getElementById("infoModalBody");
  const modalClose = document.getElementById("infoModalClose");

  let currentLang = localStorage.getItem("adaty_lang") || "ar";
  let currentTheme = localStorage.getItem("adaty_theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  let toastTimer = null;

  function t(key) {
    return (dict[currentLang] && dict[currentLang][key]) || dict.ar[key] || key;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
  }

  function applyLang(lang) {
    currentLang = lang === "en" ? "en" : "ar";
    localStorage.setItem("adaty_lang", currentLang);

    const html = document.documentElement;
    html.lang = currentLang;
    html.dir = currentLang === "ar" ? "rtl" : "ltr";

    document.title = t("siteTitle");
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute("content", t("siteDescription"));

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });

    window.dispatchEvent(new CustomEvent("adaty:langchange", { detail: { lang: currentLang } }));
  }

  function applyTheme(theme) {
    currentTheme = theme === "dark" ? "dark" : "light";
    localStorage.setItem("adaty_theme", currentTheme);
    document.documentElement.setAttribute("data-theme", currentTheme);
  }

  function switchTab(id, updateHash = true) {
    const valid = panels.some((p) => p.dataset.panel === id);
    const target = valid ? id : "compress";

    tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === target;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    panels.forEach((panel) => {
      const active = panel.dataset.panel === target;
      panel.classList.toggle("is-active", active);
    });

    if (updateHash) {
      history.replaceState(null, "", `#${target}`);
    }
  }

  function openModal(kind) {
    const map = {
      about: ["modalAboutTitle", "modalAboutBody"],
      privacy: ["modalPrivacyTitle", "modalPrivacyBody"],
      terms: ["modalTermsTitle", "modalTermsBody"],
      contact: ["modalContactTitle", "modalContactBody"]
    };
    const pair = map[kind];
    if (!pair) return;
    modalTitle.textContent = t(pair[0]);
    modalBody.innerHTML = t(pair[1]);
    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.setAttribute("aria-hidden", "true");
  }

  // Expose tiny shared helpers
  window.adatyT = t;
  window.adatyToast = showToast;
  window.adatySwitchTab = switchTab;

  // Bind UI
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  langToggle.addEventListener("click", () => {
    applyLang(currentLang === "ar" ? "en" : "ar");
  });

  themeToggle.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.modal));
  });

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop.classList.contains("is-open")) closeModal();
  });

  window.addEventListener("hashchange", () => {
    const hash = location.hash.replace("#", "");
    if (hash) switchTab(hash, false);
  });

  // Boot
  applyTheme(currentTheme);
  applyLang(currentLang);
  const initialHash = location.hash.replace("#", "");
  switchTab(initialHash || "compress", false);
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
