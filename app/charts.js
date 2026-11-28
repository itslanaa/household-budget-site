/* RumahKu charts: one job — turn computed numbers into SVG.
   No chart library, no canvas, no network. Every bar and slice is drawn
   from the numbers the budget module computed, so the pictures always
   match the tables beside them. */

function rumahkuEsc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function rumahkuProgressBar(pct, color, label) {
  var capped = Math.max(0, Math.min(100, pct));
  var over = pct > 100;
  return '<div class="bar-track" role="img" aria-label="' + rumahkuEsc(label || "") + '">' +
    '<div class="bar-fill' + (over ? " bar-over" : "") + '" style="width:' + capped + '%;background:' + color + '"></div>' +
    "</div>";
}

function rumahkuCategoryBars(rows, maxLabel) {
  var max = 1;
  for (var i = 0; i < rows.length; i++) if (rows[i].used > max) max = rows[i].used;
  var html = '<div class="cat-bars">';
  for (var j = 0; j < rows.length; j++) {
    var r = rows[j];
    var w = Math.round(r.used / max * 100);
    html += '<div class="cat-row">' +
      '<span class="cat-dot" style="background:' + r.color + '"></span>' +
      '<span class="cat-name">' + rumahkuEsc(r.name) + '</span>' +
      '<span class="cat-track"><span class="cat-fill" style="width:' + w + '%;background:' + r.color + '"></span></span>' +
      '<span class="cat-amount">' + rumahkuFormatRupiah(r.used) + "</span>" +
      "</div>";
  }
  return html + "</div>";
}

function rumahkuDonut(rows, total) {
  var size = 190, radius = 72, cx = 95, cy = 95;
  var circumference = 2 * Math.PI * radius;
  var offset = 0;
  var parts = "";
  for (var i = 0; i < rows.length; i++) {
    var share = total > 0 ? rows[i].used / total : 0;
    var len = share * circumference;
    var gap = share > 0 ? 2 : 0;
    parts += '<circle cx="' + cx + '" cy="' + cy + '" r="' + radius + '" fill="none" stroke="' +
      rows[i].color + '" stroke-width="26" stroke-dasharray="' +
      Math.max(0, len - gap).toFixed(1) + " " + (circumference - Math.max(0, len - gap)).toFixed(1) +
      '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 ' + cx + " " + cy + ')" />';
    offset += len;
  }
  var top = rows.length ? rows[0] : null;
  var center = top ? rumahkuFormatRupiah(top.used) : "Rp0";
  var centerLabel = top ? top.name : "";
  return '<svg class="donut" viewBox="0 0 190 190" role="img" aria-label="Pembagian pengeluaran per kategori">' +
    parts +
    '<text x="95" y="90" text-anchor="middle" class="donut-big">' + center + "</text>" +
    '<text x="95" y="110" text-anchor="middle" class="donut-small">' + rumahkuEsc(centerLabel) + "</text>" +
    "</svg>";
}

function rumahkuTrendChart(trend) {
  var width = 640, height = 260, padL = 58, padB = 30, padT = 14;
  var max = 1000000;
  for (var i = 0; i < trend.length; i++) {
    if (trend[i].income > max) max = trend[i].income;
    if (trend[i].spent > max) max = trend[i].spent;
  }
  max = Math.ceil(max / 5000000) * 5000000;
  var innerW = width - padL - 16, innerH = height - padT - padB;
  var slot = innerW / trend.length;
  var barW = Math.min(26, Math.floor(slot / 3));
  var html = '<svg class="trend" viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Tren pemasukan dan pengeluaran Juni sampai November 2026">';
  for (var g = 0; g <= 2; g++) {
    var val = max * g / 2;
    var y = padT + innerH - innerH * g / 2;
    html += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - 16) + '" y2="' + y.toFixed(1) + '" class="grid-line" />' +
      '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="axis-label">' + (val / 1000000) + " jt</text>";
  }
  for (var j = 0; j < trend.length; j++) {
    var cx = padL + slot * j + slot / 2;
    var inH = trend[j].income / max * innerH;
    var outH = trend[j].spent / max * innerH;
    html += '<rect x="' + (cx - barW - 3).toFixed(1) + '" y="' + (padT + innerH - inH).toFixed(1) +
      '" width="' + barW + '" height="' + inH.toFixed(1) + '" rx="3" fill="#0e5a4e" />' +
      '<rect x="' + (cx + 3).toFixed(1) + '" y="' + (padT + innerH - outH).toFixed(1) +
      '" width="' + barW + '" height="' + outH.toFixed(1) + '" rx="3" fill="#c4552d" />' +
      '<text x="' + cx.toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" class="axis-label">' + trend[j].month + "</text>";
  }
  return html + "</svg>" +
    '<p class="legend"><span class="swatch" style="background:#0e5a4e"></span> Pemasukan &nbsp; <span class="swatch" style="background:#c4552d"></span> Pengeluaran</p>';
}

function rumahkuSplitBars(split) {
  var items = [
    { label: "Kebutuhan", actual: split.needs, target: 50, color: "#0e5a4e" },
    { label: "Keinginan", actual: split.wants, target: 30, color: "#d97b9f" },
    { label: "Tabungan", actual: split.saved, target: 20, color: "#b8860b" }
  ];
  var html = '<div class="split-bars">';
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var actualPct = split.income > 0 ? Math.round(it.actual / split.income * 100) : 0;
    html += '<div class="split-row"><div class="split-head"><strong>' + it.label + "</strong>" +
      "<span>Aktual " + actualPct + "% &middot; target " + it.target + "% &middot; " + rumahkuFormatRupiah(it.actual) + "</span></div>" +
      rumahkuProgressBar(actualPct, it.color, it.label + " " + actualPct + " persen dari pemasukan") +
      '<div class="split-target" style="left:' + it.target + '%" title="Target ' + it.target + '%"></div></div>';
  }
  return html + "</div>";
}
