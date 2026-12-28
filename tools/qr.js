/* ==========================================================================
   QR Code Studio (Vendored qrcode-generator with UTF-8 Arabic Support)
   ========================================================================== */

(() => {
  const typeBtns = Array.from(document.querySelectorAll("[data-qr-type]"));
  const subForms = Array.from(document.querySelectorAll("[data-qr-form]"));

  const urlInput = document.getElementById("qrUrlInput");
  const textInput = document.getElementById("qrTextInput");
  const waPhoneInput = document.getElementById("qrWaPhoneInput");
  const waMsgInput = document.getElementById("qrWaMsgInput");
  const wifiSsidInput = document.getElementById("qrWifiSsidInput");
  const wifiPassInput = document.getElementById("qrWifiPassInput");
  const wifiEncSelect = document.getElementById("qrWifiEncSelect");
  const emailAddrInput = document.getElementById("qrEmailAddrInput");
  const emailSubjInput = document.getElementById("qrEmailSubjInput");

  const fgInput = document.getElementById("qrFgInput");
  const bgInput = document.getElementById("qrBgInput");
  const ecSelect = document.getElementById("qrEcSelect");
  const marginRange = document.getElementById("qrMarginRange");
  const marginVal = document.getElementById("qrMarginVal");
  const sizeSelect = document.getElementById("qrSizeSelect");
  const centerTextInput = document.getElementById("qrCenterTextInput");
  const swatchBtns = Array.from(document.querySelectorAll("[data-qr-swatch]"));

  const canvas = document.getElementById("qrCanvas");
  const ctx = canvas.getContext("2d");
  const downloadPngBtn = document.getElementById("qrDownloadPngBtn");
  const downloadSvgBtn = document.getElementById("qrDownloadSvgBtn");
  const copyImgBtn = document.getElementById("qrCopyImgBtn");
  const encodedPreview = document.getElementById("qrEncodedPreview");
  const fgHexLabel = document.getElementById("qrFgHex");
  const bgHexLabel = document.getElementById("qrBgHex");

  let activeType = "url";

  if (window.qrcode && window.qrcode.stringToBytesFuncs && window.qrcode.stringToBytesFuncs["UTF-8"]) {
    window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
  }

  function escapeWifi(str) {
    return String(str || "").replace(/([\\;,:"])/g, "\\$1");
  }

  function getPayload() {
    switch (activeType) {
      case "url": {
        const val = urlInput.value.trim();
        return val || "https://mazenkher299-cell.github.io/";
      }
      case "text":
        return textInput.value.trim();
      case "whatsapp": {
        const phone = waPhoneInput.value.replace(/\D/g, "");
        if (!phone) return "";
        const msg = waMsgInput.value.trim();
        return msg ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/${phone}`;
      }
      case "wifi": {
        const ssid = wifiSsidInput.value.trim();
        if (!ssid) return "";
        const enc = wifiEncSelect.value;
        const pass = enc === "nopass" ? "" : wifiPassInput.value;
        return `WIFI:T:${enc};S:${escapeWifi(ssid)};P:${escapeWifi(pass)};;`;
      }
      case "email": {
        const addr = emailAddrInput.value.trim();
        if (!addr) return "";
        const subj = emailSubjInput.value.trim();
        return subj ? `mailto:${addr}?subject=${encodeURIComponent(subj)}` : `mailto:${addr}`;
      }
      default:
        return "";
    }
  }

  function buildQr(payload) {
    const label = centerTextInput.value.trim();
    const ec = label ? "H" : ecSelect.value;
    const qr = window.qrcode(0, ec);
    qr.addData(payload, "Byte");
    qr.make();
    return qr;
  }

  function drawQrToCanvas(targetCanvas, qr, pxSize) {
    const tCtx = targetCanvas.getContext("2d");
    targetCanvas.width = pxSize;
    targetCanvas.height = pxSize;

    const count = qr.getModuleCount();
    const margin = parseInt(marginRange.value, 10) || 0;
    const totalModules = count + margin * 2;
    const cell = pxSize / totalModules;

    const fg = fgInput.value || "#0f172a";
    const bg = bgInput.value || "#ffffff";

    tCtx.fillStyle = bg;
    tCtx.fillRect(0, 0, pxSize, pxSize);

    tCtx.fillStyle = fg;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          const x = Math.floor((c + margin) * cell);
          const y = Math.floor((r + margin) * cell);
          const w = Math.ceil((c + margin + 1) * cell) - x;
          const h = Math.ceil((r + margin + 1) * cell) - y;
          tCtx.fillRect(x, y, w, h);
        }
      }
    }

    const label = centerTextInput.value.trim().slice(0, 10);
    if (label) {
      const fontSize = Math.round(pxSize * 0.085);
      tCtx.font = `700 ${fontSize}px "IBM Plex Sans Arabic", "IBM Plex Sans", sans-serif`;
      const metrics = tCtx.measureText(label);
      const padX = fontSize * 0.55;
      const padY = fontSize * 0.35;
      const boxW = Math.min(pxSize * 0.42, metrics.width + padX * 2);
      const boxH = fontSize + padY * 2;
      const bx = (pxSize - boxW) / 2;
      const by = (pxSize - boxH) / 2;
      const radius = boxH * 0.3;

      tCtx.fillStyle = bg;
      roundRect(tCtx, bx - 4, by - 4, boxW + 8, boxH + 8, radius + 3);
      tCtx.fill();

      tCtx.fillStyle = fg;
      roundRect(tCtx, bx, by, boxW, boxH, radius);
      tCtx.fill();

      tCtx.fillStyle = bg;
      tCtx.textAlign = "center";
      tCtx.textBaseline = "middle";
      tCtx.fillText(label, pxSize / 2, pxSize / 2 + 1, boxW - padX * 0.8);
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function buildSvgString(qr) {
    const count = qr.getModuleCount();
    const margin = parseInt(marginRange.value, 10) || 0;
    const total = count + margin * 2;
    const fg = fgInput.value || "#0f172a";
    const bg = bgInput.value || "#ffffff";
    const size = parseInt(sizeSelect.value, 10) || 1024;
    let rects = "";

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          rects += `<rect x="${c + margin}" y="${r + margin}" width="1" height="1"/>`;
        }
      }
    }

    const label = centerTextInput.value.trim().slice(0, 10);
    let labelSvg = "";
    if (label) {
      const safeLabel = label.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const boxW = Math.min(total * 0.42, Math.max(total * 0.2, label.length * 1.45 + 2.4));
      const boxH = total * 0.125;
      const bx = (total - boxW) / 2;
      const by = (total - boxH) / 2;
      labelSvg = `
        <rect x="${bx - 0.5}" y="${by - 0.5}" width="${boxW + 1}" height="${boxH + 1}" rx="1.4" fill="${bg}"/>
        <rect x="${bx}" y="${by}" width="${boxW}" height="${boxH}" rx="1.1" fill="${fg}"/>
        <text x="${total / 2}" y="${total / 2 + boxH * 0.08}" font-family="IBM Plex Sans Arabic, sans-serif" font-weight="700" font-size="${boxH * 0.52}" fill="${bg}" text-anchor="middle" dominant-baseline="middle">${safeLabel}</text>
      `;
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" shape-rendering="crispEdges">
  <rect width="${total}" height="${total}" fill="${bg}"/>
  <g fill="${fg}">${rects}</g>
  ${labelSvg}
</svg>`;
  }

  function render() {
    marginVal.textContent = `${marginRange.value}`;
    if (fgHexLabel) fgHexLabel.textContent = (fgInput.value || "#0f172a").toUpperCase();
    if (bgHexLabel) bgHexLabel.textContent = (bgInput.value || "#ffffff").toUpperCase();
    const payload = getPayload();

    if (!payload) {
      canvas.width = 512;
      canvas.height = 512;
      ctx.fillStyle = bgInput.value || "#ffffff";
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "#64748b";
      ctx.font = '600 22px "IBM Plex Sans Arabic", "IBM Plex Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(window.adatyT("qrEmptyMsg"), 256, 256);
      encodedPreview.textContent = "—";
      downloadPngBtn.disabled = true;
      downloadSvgBtn.disabled = true;
      copyImgBtn.disabled = true;
      return;
    }

    try {
      const qr = buildQr(payload);
      drawQrToCanvas(canvas, qr, 512);
      encodedPreview.textContent = payload.length > 90 ? `${payload.slice(0, 90)}…` : payload;
      downloadPngBtn.disabled = false;
      downloadSvgBtn.disabled = false;
      copyImgBtn.disabled = false;
    } catch (err) {
      console.error("QR error:", err);
      encodedPreview.textContent = "Content too long for QR code.";
      downloadPngBtn.disabled = true;
      downloadSvgBtn.disabled = true;
      copyImgBtn.disabled = true;
    }
  }

  function setType(type) {
    activeType = type;
    typeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.qrType === type));
    subForms.forEach((f) => f.classList.toggle("hidden", f.dataset.qrForm !== type));
    render();
  }

  typeBtns.forEach((btn) => btn.addEventListener("click", () => setType(btn.dataset.qrType)));

  swatchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      swatchBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const [fg, bg] = btn.dataset.qrSwatch.split(",");
      fgInput.value = fg;
      bgInput.value = bg;
      render();
    });
  });

  [
    urlInput, textInput, waPhoneInput, waMsgInput,
    wifiSsidInput, wifiPassInput, wifiEncSelect,
    emailAddrInput, emailSubjInput,
    fgInput, bgInput, ecSelect, marginRange, centerTextInput
  ].forEach((el) => {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  downloadPngBtn.addEventListener("click", () => {
    const payload = getPayload();
    if (!payload) return;
    const qr = buildQr(payload);
    const outCanvas = document.createElement("canvas");
    const size = parseInt(sizeSelect.value, 10) || 1024;
    drawQrToCanvas(outCanvas, qr, size);
    const a = document.createElement("a");
    a.href = outCanvas.toDataURL("image/png");
    a.download = `adaty-qr-${size}px.png`;
    a.click();
    window.adatyToast(window.adatyT("qrDownloadedToast"));
  });

  downloadSvgBtn.addEventListener("click", () => {
    const payload = getPayload();
    if (!payload) return;
    const qr = buildQr(payload);
    const svg = buildSvgString(qr);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "adaty-qr.svg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.adatyToast(window.adatyT("qrDownloadedToast"));
  });

  copyImgBtn.addEventListener("click", async () => {
    const payload = getPayload();
    if (!payload || !navigator.clipboard || !window.ClipboardItem) return;
    const qr = buildQr(payload);
    const outCanvas = document.createElement("canvas");
    drawQrToCanvas(outCanvas, qr, 1024);
    outCanvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        window.adatyToast(window.adatyT("qrCopiedToast"));
      } catch {
        window.adatyToast("Clipboard unavailable — use Download PNG.");
      }
    });
  });

  // Public helper used by WhatsApp tab
  window.adatyOpenQrWithUrl = (url) => {
    urlInput.value = url;
    setType("url");
    window.adatySwitchTab("qr");
  };

  window.addEventListener("adaty:langchange", render);
  render();
})();
