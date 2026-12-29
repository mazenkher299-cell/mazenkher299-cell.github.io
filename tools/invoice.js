/* ==========================================================================
   Simple Bilingual Invoice Maker (Live Preview + Crisp Vector PDF via Print)
   ========================================================================== */

(() => {
  const logoInput = document.getElementById("invLogoInput");
  const logoBtn = document.getElementById("invLogoBtn");
  const logoClearBtn = document.getElementById("invLogoClearBtn");

  const bizNameInput = document.getElementById("invBizName");
  const bizPhoneInput = document.getElementById("invBizPhone");
  const bizAddrInput = document.getElementById("invBizAddr");
  const numberInput = document.getElementById("invNumber");
  const dateInput = document.getElementById("invDate");
  const clientNameInput = document.getElementById("invClientName");
  const clientPhoneInput = document.getElementById("invClientPhone");
  const currencySelect = document.getElementById("invCurrency");
  const discountInput = document.getElementById("invDiscount");
  const taxInput = document.getElementById("invTax");
  const notesInput = document.getElementById("invNotes");

  const itemsContainer = document.getElementById("invItemsEditor");
  const addItemBtn = document.getElementById("invAddItemBtn");
  const printBtn = document.getElementById("invPrintBtn");
  const waShareBtn = document.getElementById("invWaShareBtn");

  // Site link added to every shared invoice so the client discovers Adaty
  const SITE_URL = "https://mazenkher299-cell.github.io/";
  function siteCreditLine() {
    return document.documentElement.lang === "en"
      ? `Made with Adaty — free tools for creators: ${SITE_URL}`
      : `صُنعت هذه الفاتورة بأداتي — أدوات مجانية لصنّاع المحتوى: ${SITE_URL}`;
  }

  // Preview targets
  const pvLogo = document.getElementById("pvInvLogo");
  const pvBizName = document.getElementById("pvInvBizName");
  const pvBizMeta = document.getElementById("pvInvBizMeta");
  const pvNumber = document.getElementById("pvInvNumber");
  const pvDate = document.getElementById("pvInvDate");
  const pvClientName = document.getElementById("pvInvClientName");
  const pvClientPhone = document.getElementById("pvInvClientPhone");
  const pvRows = document.getElementById("pvInvRows");
  const pvSubtotal = document.getElementById("pvInvSubtotal");
  const pvDiscountRow = document.getElementById("pvInvDiscountRow");
  const pvDiscount = document.getElementById("pvInvDiscount");
  const pvTaxRow = document.getElementById("pvInvTaxRow");
  const pvTax = document.getElementById("pvInvTax");
  const pvTotal = document.getElementById("pvInvTotal");
  const pvNotesWrap = document.getElementById("pvInvNotesWrap");
  const pvNotes = document.getElementById("pvInvNotes");

  if (!bizNameInput || !itemsContainer) return;

  const today = new Date().toISOString().slice(0, 10);
  dateInput.value = today;

  let lineItems = [
    { desc: "تصميم بوستات سوشيال ميديا", qty: 2, price: 350 },
    { desc: "إدارة وتنسيق المحتوى", qty: 1, price: 500 }
  ];

  function fmtMoney(num) {
    const val = Number.isFinite(num) ? num : 0;
    const cur = currencySelect.value || "ج.م";
    return `${val.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${cur}`;
  }

  function renderEditorRows() {
    itemsContainer.innerHTML = "";
    lineItems.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "inv-editor-row";

      const desc = document.createElement("input");
      desc.type = "text";
      desc.className = "input";
      desc.placeholder = window.adatyT("invItemDescPh");
      desc.value = item.desc;
      desc.addEventListener("input", () => {
        item.desc = desc.value;
        renderPreview();
      });

      const qty = document.createElement("input");
      qty.type = "number";
      qty.className = "input input-ltr";
      qty.min = "0";
      qty.step = "any";
      qty.value = String(item.qty);
      qty.addEventListener("input", () => {
        item.qty = parseFloat(qty.value) || 0;
        renderPreview();
      });

      const price = document.createElement("input");
      price.type = "number";
      price.className = "input input-ltr";
      price.min = "0";
      price.step = "any";
      price.value = String(item.price);
      price.addEventListener("input", () => {
        item.price = parseFloat(price.value) || 0;
        renderPreview();
      });

      const del = document.createElement("button");
      del.type = "button";
      del.className = "icon-btn btn-mini btn-del";
      del.textContent = "×";
      del.disabled = lineItems.length <= 1;
      del.addEventListener("click", () => {
        lineItems.splice(idx, 1);
        renderEditorRows();
        renderPreview();
      });

      row.appendChild(desc);
      row.appendChild(qty);
      row.appendChild(price);
      row.appendChild(del);
      itemsContainer.appendChild(row);
    });
  }

  function calcTotals() {
    const subtotal = lineItems.reduce((sum, it) => sum + (it.qty || 0) * (it.price || 0), 0);
    const discPct = Math.max(0, Math.min(100, parseFloat(discountInput.value) || 0));
    const discAmt = subtotal * (discPct / 100);
    const afterDisc = subtotal - discAmt;
    const taxPct = Math.max(0, Math.min(100, parseFloat(taxInput.value) || 0));
    const taxAmt = afterDisc * (taxPct / 100);
    const total = afterDisc + taxAmt;
    return { subtotal, discPct, discAmt, taxPct, taxAmt, total };
  }

  function renderPreview() {
    pvBizName.textContent = bizNameInput.value.trim() || window.adatyT("invDefaultBiz");
    const metaParts = [bizPhoneInput.value.trim(), bizAddrInput.value.trim()].filter(Boolean);
    pvBizMeta.textContent = metaParts.join(" • ");
    pvNumber.textContent = numberInput.value.trim() || "INV-001";
    pvDate.textContent = dateInput.value || today;
    pvClientName.textContent = clientNameInput.value.trim() || window.adatyT("invDefaultClient");
    pvClientPhone.textContent = clientPhoneInput.value.trim();

    pvRows.innerHTML = "";
    lineItems.forEach((item) => {
      const tr = document.createElement("tr");
      const tdDesc = document.createElement("td");
      tdDesc.textContent = item.desc || "—";
      const tdQty = document.createElement("td");
      tdQty.className = "inv-num";
      tdQty.textContent = String(item.qty || 0);
      const tdPrice = document.createElement("td");
      tdPrice.className = "inv-num";
      tdPrice.textContent = fmtMoney(item.price || 0);
      const tdSum = document.createElement("td");
      tdSum.className = "inv-num";
      tdSum.textContent = fmtMoney((item.qty || 0) * (item.price || 0));
      tr.appendChild(tdDesc);
      tr.appendChild(tdQty);
      tr.appendChild(tdPrice);
      tr.appendChild(tdSum);
      pvRows.appendChild(tr);
    });

    const { subtotal, discPct, discAmt, taxPct, taxAmt, total } = calcTotals();
    pvSubtotal.textContent = fmtMoney(subtotal);

    pvDiscountRow.classList.toggle("hidden", discAmt <= 0);
    pvDiscount.textContent = `- ${fmtMoney(discAmt)} (${discPct}%)`;

    pvTaxRow.classList.toggle("hidden", taxAmt <= 0);
    pvTax.textContent = `+ ${fmtMoney(taxAmt)} (${taxPct}%)`;

    pvTotal.textContent = fmtMoney(total);

    const noteVal = notesInput.value.trim();
    pvNotesWrap.classList.toggle("hidden", !noteVal);
    pvNotes.textContent = noteVal;
  }

  logoBtn.addEventListener("click", () => logoInput.click());
  logoInput.addEventListener("change", () => {
    const file = logoInput.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      pvLogo.src = reader.result;
      pvLogo.classList.remove("hidden");
      logoClearBtn.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });
  logoClearBtn.addEventListener("click", () => {
    pvLogo.src = "";
    pvLogo.classList.add("hidden");
    logoClearBtn.classList.add("hidden");
    logoInput.value = "";
  });

  addItemBtn.addEventListener("click", () => {
    lineItems.push({ desc: "", qty: 1, price: 0 });
    renderEditorRows();
    renderPreview();
  });

  [
    bizNameInput, bizPhoneInput, bizAddrInput, numberInput,
    dateInput, clientNameInput, clientPhoneInput, currencySelect,
    discountInput, taxInput, notesInput
  ].forEach((el) => {
    el.addEventListener("input", renderPreview);
    el.addEventListener("change", renderPreview);
  });

  printBtn.addEventListener("click", () => {
    window.print();
  });

  waShareBtn.addEventListener("click", () => {
    const { total } = calcTotals();
    const num = numberInput.value.trim() || "INV-001";
    const biz = bizNameInput.value.trim() || window.adatyT("invDefaultBiz");
    const lines = [
      `${biz} — ${window.adatyT("invPreviewTitle")} #${num}`,
      ...lineItems.filter((i) => i.desc.trim()).map((i) => `• ${i.desc} (${i.qty} × ${i.price})`),
      `${window.adatyT("invTotal")}: ${fmtMoney(total)}`
    ];
    if (notesInput.value.trim()) lines.push(notesInput.value.trim());

    lines.push("", siteCreditLine());

    let phone = clientPhoneInput.value.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g, "");
    if (phone.startsWith("01") && phone.length === 11) phone = `20${phone.slice(1)}`;
    const base = phone ? `https://wa.me/${phone}` : "https://wa.me/";
    window.open(`${base}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  });

  window.addEventListener("adaty:langchange", () => {
    renderEditorRows();
    renderPreview();
  });

  renderEditorRows();
  renderPreview();
})();
