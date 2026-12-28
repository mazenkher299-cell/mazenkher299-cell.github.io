/* أداتي | Adaty — email signup (Google Form -> Google Sheet).
   Optional: every tool keeps working without signing up. */
(() => {
  if (document.getElementById("nl-root")) return;

  var FORM_ID = "1FAIpQLScIawljZSzhuIC-xMnyHGXZrlVacYKUYXKek_xbQ_FxbrbBoA";
  var ENTRY = "entry.1549299766";
  var ACTION = "https://docs.google.com/forms/d/e/" + FORM_ID + "/formResponse";
  var VIEWFORM = "https://docs.google.com/forms/d/e/" + FORM_ID + "/viewform";

  var path = location.pathname;
  var isHome = path === "/" || path === "" || /\/index\.html$/.test(path);

  var css = [
    ".nl-home{padding-block:6px 2px}",
    ".nl-card{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:22px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-sm);padding:24px;margin-top:40px}",
    ".nl-copy{flex:1 1 300px;min-width:0}",
    ".nl-title{font-size:1.12rem;font-weight:700;color:var(--text);margin:0 0 6px;line-height:1.4}",
    ".nl-sub{font-size:.92rem;color:var(--text-secondary);margin:0;line-height:1.65}",
    ".nl-form{flex:1 1 320px;min-width:0}",
    ".nl-row{display:flex;gap:8px;flex-wrap:wrap}",
    ".nl-input{flex:1 1 190px;height:42px;padding-inline:14px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);background:var(--surface-muted);color:var(--text);font-family:inherit;font-size:.92rem;direction:ltr;text-align:start}",
    ".nl-input:focus{outline:2px solid var(--accent-soft);border-color:var(--accent)}",
    ".nl-note{font-size:.78rem;color:var(--text-muted);margin:8px 0 0}",
    ".nl-msg{font-size:.85rem;margin:8px 0 0;line-height:1.5}",
    ".nl-msg:empty{display:none}",
    ".nl-msg.is-ok{color:var(--success)}",
    ".nl-msg.is-err{color:var(--danger)}",
    ".nl-fallback{display:none;font-size:.76rem;color:var(--text-muted);margin:6px 0 0}",
    ".nl-form.is-sent .nl-fallback{display:block}",
    ".nl-fallback a{color:var(--accent);text-decoration:underline}",
    ".nl-footer-wrap{padding-bottom:20px;margin-bottom:18px;border-bottom:1px solid var(--border)}",
    ".nl-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px}",
    ".nl-footer .nl-copy{flex:1 1 260px}",
    ".nl-footer .nl-title{font-size:.98rem;margin:0 0 3px}",
    ".nl-footer .nl-sub{font-size:.84rem}",
    ".nl-footer .nl-form{flex:1 1 300px;max-width:440px}",
    ".nl-sink{position:absolute;width:0;height:0;border:0;visibility:hidden}"
  ].join("");

  var ar = function (t) { return '<span class="lang-block" data-lang="ar">' + t + "</span>"; };
  var en = function (t) { return '<span class="lang-block" data-lang="en">' + t + "</span>"; };

  var titleAr = isHome ? "عايز تعرف الأدوات الجديدة؟" : "عايز تعرف الأدوات الجديدة؟ سيب إيميلك";
  var titleEn = isHome ? "Want to hear about new tools?" : "Want to hear about new tools? Leave your email";
  var subAr = isHome
    ? "سيب إيميلك ونبلّغك أول ما تنزل أداة جديدة. اختياري تماماً، وكل الأدوات شغالة من غير تسجيل."
    : "اختياري تماماً — الأدوات شغالة من غير تسجيل.";
  var subEn = isHome
    ? "Leave your email and we'll let you know when a new tool drops. Completely optional, and every tool works without signing up."
    : "Completely optional — every tool works without signing up.";

  function formMarkup(id) {
    return (
      '<form class="nl-form" id="' + id + '" novalidate>' +
      '<label class="nl-label" for="' + id + '-email" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">' +
      ar("البريد الإلكتروني") + en("Email address") +
      "</label>" +
      '<div class="nl-row">' +
      '<input class="nl-input" id="' + id + '-email" name="email" type="email" inputmode="email" autocomplete="email" spellcheck="false" placeholder="name@example.com" aria-label="Email" />' +
      '<button class="btn btn-primary nl-btn" type="submit">' + ar("سجّلني") + en("Notify me") + "</button>" +
      "</div>" +
      '<p class="nl-note">' + ar("مفيش سبام، وتقدر تطلب الحذف في أي وقت.") + en("No spam. Ask to be removed any time.") + "</p>" +
      '<p class="nl-msg" role="status" aria-live="polite"></p>' +
      '<p class="nl-fallback">' + ar("لو ماظهرش تأكيد، سجّل من هنا.") + en("No confirmation? Sign up here.") +
      ' <a href="' + VIEWFORM + '" target="_blank" rel="noopener">' + ar("افتح الفورم") + en("Open the form") + "</a></p>" +
      "</form>"
    );
  }

  function build() {
    var wrap = document.createElement("div");
    if (isHome) {
      wrap.innerHTML =
        '<section class="nl-home" id="nl-root" aria-labelledby="nl-title">' +
        '<div class="container"><div class="nl-card">' +
        '<div class="nl-copy">' +
        '<h2 class="nl-title" id="nl-title">' + ar(titleAr) + en(titleEn) + "</h2>" +
        '<p class="nl-sub">' + ar(subAr) + en(subEn) + "</p>" +
        "</div>" +
        formMarkup("nl-form") +
        "</div></div></section>";
    } else {
      wrap.innerHTML =
        '<div class="container nl-footer-wrap" id="nl-root">' +
        '<div class="nl-footer">' +
        '<div class="nl-copy">' +
        '<p class="nl-title">' + ar(titleAr) + en(titleEn) + "</p>" +
        '<p class="nl-sub">' + ar(subAr) + en(subEn) + "</p>" +
        "</div>" +
        formMarkup("nl-form") +
        "</div></div>";
    }
    return wrap.firstElementChild;
  }

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var node = build();
  var footer = document.querySelector("footer.site-footer");

  if (isHome) {
    if (footer && footer.parentNode) footer.parentNode.insertBefore(node, footer);
    else document.body.appendChild(node);
  } else if (footer) {
    footer.insertBefore(node, footer.firstChild);
  } else {
    document.body.appendChild(node);
  }

  // Hidden iframe receives Google's response page, so the visitor never leaves the site.
  var sink = document.createElement("iframe");
  sink.name = "nl-sink";
  sink.className = "nl-sink";
  sink.setAttribute("title", "newsletter");
  sink.setAttribute("aria-hidden", "true");
  sink.tabIndex = -1;
  document.body.appendChild(sink);

  var form = document.getElementById("nl-form");
  if (!form) return;
  var input = document.getElementById("nl-form-email");
  var msg = form.querySelector(".nl-msg");
  var btn = form.querySelector(".nl-btn");
  var sent = false;

  function setMsg(text, kind) {
    msg.textContent = text;
    msg.className = "nl-msg" + (kind ? " is-" + kind : "");
  }

  function say(key) {
    var lang = document.documentElement.getAttribute("lang") === "en" ? "en" : "ar";
    var dict = {
      ok: { ar: "تم! إيميلك وصل عندنا.", en: "Done! You're on the list." },
      err: { ar: "اكتب إيميل صحيح.", en: "Enter a valid email." },
      wait: { ar: "بنسجّل…", en: "Saving…" }
    };
    setMsg(dict[key][lang], key === "err" ? "err" : key === "ok" ? "ok" : "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sent) return;
    var value = (input.value || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      say("err");
      input.focus();
      return;
    }
    btn.disabled = true;
    say("wait");

    var relay = document.createElement("form");
    relay.method = "POST";
    relay.action = ACTION;
    relay.target = "nl-sink";
    relay.style.display = "none";
    var field = document.createElement("input");
    field.type = "hidden";
    field.name = ENTRY;
    field.value = value;
    relay.appendChild(field);
    document.body.appendChild(relay);
    relay.submit();

    setTimeout(function () {
      sent = true;
      form.classList.add("is-sent");
      input.value = "";
      input.disabled = true;
      btn.disabled = true;
      say("ok");
    }, 900);
  });

  input.addEventListener("input", function () {
    if (msg.classList.contains("is-err")) setMsg("", "");
  });
})();
