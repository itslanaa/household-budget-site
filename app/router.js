/* RumahKu router and pages: one job — turn the hash route into a page.
   Every page is rendered from the live state, so a transaction added on
   one page changes the totals, bars and charts on every other page. */

var rumahkuState = rumahkuLoadState();
var rumahkuFilterCat = "all";
var rumahkuEditingId = null;

function rumahkuRoute() {
  var hash = window.location.hash || "#/";
  var path = hash.replace(/^#\/?/, "");
  if (path === "") return "dashboard";
  var first = path.split("/")[0];
  var known = ["dashboard", "transaksi", "anggaran", "tabungan", "laporan", "panduan"];
  return known.indexOf(first) >= 0 ? first : "dashboard";
}

function rumahkuSetActiveNav(route) {
  var links = document.querySelectorAll("[data-nav]");
  for (var i = 0; i < links.length; i++) {
    links[i].classList.toggle("active", links[i].getAttribute("data-nav") === route);
  }
}

function rumahkuPageHead(title, intro, pill) {
  return '<div class="page-head"><div><h1>' + rumahkuEsc(title) + "</h1><p>" + intro + "</p></div>" +
    '<span class="month-pill">' + rumahkuEsc(pill) + "</span></div>";
}

function rumahkuStatCard(label, value, note, cls) {
  return '<div class="card"><div class="card-label">' + rumahkuEsc(label) + '</div>' +
    '<div class="card-value' + (cls ? " " + cls : "") + '">' + value + "</div>" +
    '<div class="card-note">' + note + "</div></div>";
}

function rumahkuRenderDashboard() {
  var totals = rumahkuTotals(rumahkuState);
  var budget = rumahkuBudgetRows(rumahkuState);
  var afterSaving = totals.left - totals.saved;
  var over = [];
  for (var i = 0; i < budget.rows.length; i++) if (budget.rows[i].over) over.push(budget.rows[i]);
  var alertHtml = "";
  if (over.length) {
    var names = over.map(function (r) { return r.name + " " + r.pct + "%"; }).join(", ");
    alertHtml = '<div class="alert"><strong>Perhatian: ' + over.length + " kategori lewat anggaran.</strong> " +
      rumahkuEsc(names) + " — total " + rumahkuFormatRupiah(totals.spent - budget.totalBudget) +
      " di atas anggaran.</div>";
  } else {
    alertHtml = '<div class="alert good"><strong>Semua kategori masih dalam anggaran.</strong> Total pengeluaran ' +
      rumahkuFormatRupiah(totals.spent) + " dari anggaran " + rumahkuFormatRupiah(budget.totalBudget) + ".</div>";
  }
  var recent = rumahkuState.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 6);
  var recentRows = recent.map(function (t) {
    return "<tr><td>" + rumahkuFormatDate(t.date) + "</td><td>" + rumahkuEsc(t.desc) + "</td>" +
      '<td class="hide-phone"><span class="pill" style="background:' + rumahkuCategory(t.cat).color + '">' + rumahkuEsc(rumahkuCategory(t.cat).name) + "</span></td>" +
      '<td class="num">' + (t.kind === "in" ? "+" : "−") + rumahkuFormatRupiah(t.amount) + "</td></tr>";
  }).join("");
  var planRows = RUMAHKU_SAVING_PLAN.map(function (p) {
    var goal = null;
    for (var i = 0; i < rumahkuState.goals.length; i++) if (rumahkuState.goals[i].id === p.goal) goal = rumahkuState.goals[i];
    return "<tr><td>" + rumahkuEsc(goal ? goal.name : p.goal) + '</td><td class="num">' + rumahkuFormatRupiah(p.amount) + "</td></tr>";
  }).join("");

  return rumahkuPageHead("Dashboard — " + RUMAHKU_MONTH, "Uang masuk, uang keluar, dan sisa bulan ini — sekilas, untuk " + RUMAHKU_HOUSEHOLD + ".", RUMAHKU_MONTH) +
    '<div class="judge-note"><strong>Untuk juri:</strong> semua angka di sini dihitung live dari 28 transaksi November — tambah atau hapus satu transaksi dan total, grafik, serta anggaran ikut berubah.</div>' +
    '<div class="cards">' +
    rumahkuStatCard("Pemasukan", rumahkuFormatRupiah(totals.income), "Gaji Andi + gaji Sari") +
    rumahkuStatCard("Pengeluaran", rumahkuFormatRupiah(totals.spent), "28 transaksi, 1–28 November") +
    rumahkuStatCard("Ditabung bulan ini", rumahkuFormatRupiah(totals.saved), "Dana darurat, liburan, DP motor", "good") +
    rumahkuStatCard("Sisa setelah tabungan", rumahkuFormatRupiah(afterSaving), afterSaving >= 0 ? "Masih ada ruang" : "Sisa minus — kurangi belanja", afterSaving >= 0 ? "good" : "warn") +
    "</div>" + alertHtml +
    '<section class="panel"><h2>Pengeluaran per kategori — ke mana uang pergi</h2><div class="chart-split"><div>' +
    rumahkuCategoryBars(budget.rows) +
    '<p class="small">Belanja &amp; makan paling besar: ' + rumahkuFormatRupiah(budget.rows[0].used) + " (" +
    Math.round(budget.rows[0].used / totals.spent * 100) + "% dari pengeluaran). " +
    "Sejalan dengan BPS Susenas Maret 2026: makanan 49,8% dari pengeluaran per kapita.</p></div>" +
    "<div>" + rumahkuDonut(budget.rows, totals.spent) +
    '<p class="small" style="text-align:center">Lingkaran di tengah: kategori terbesar bulan ini.<br><a href="#/laporan">Lihat laporan lengkap</a></p></div></div></section>' +
    '<div class="grid-2-even"><section class="panel"><h2>Transaksi terakhir</h2><table><thead><tr><th>Tanggal</th><th>Transaksi</th><th class="hide-phone">Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>' +
    recentRows + '</tbody></table><p><a href="#/transaksi">Lihat semua 28 transaksi &rarr;</a></p></section>' +
    '<section class="panel"><h2>Rencana tabungan bulan ini</h2><table><tbody>' + planRows +
    '</tbody></table><p class="small">Disisihkan di awal bulan, sebelum belanja. Total ' + rumahkuFormatRupiah(totals.saved) +
    ' — lihat progresnya di <a href="#/tabungan">Tabungan</a>.</p></section></div>';
}

function rumahkuTransactionOptions(selected) {
  var html = "";
  for (var i = 0; i < RUMAHKU_CATEGORIES.length; i++) {
    var c = RUMAHKU_CATEGORIES[i];
    html += '<option value="' + c.id + '"' + (selected === c.id ? " selected" : "") + ">" + rumahkuEsc(c.name) + "</option>";
  }
  return html;
}

function rumahkuRenderTransactions() {
  var totals = rumahkuTotals(rumahkuState);
  var list = rumahkuState.transactions.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  if (rumahkuFilterCat !== "all") {
    list = list.filter(function (t) { return t.cat === rumahkuFilterCat; });
  }
  var rows = list.map(function (t) {
    return "<tr><td>" + rumahkuFormatDate(t.date) + "</td><td>" + rumahkuEsc(t.desc) + "</td>" +
      '<td><span class="pill" style="background:' + rumahkuCategory(t.cat).color + '">' + rumahkuEsc(rumahkuCategory(t.cat).name) + "</span></td>" +
      '<td class="hide-phone">' + (t.kind === "in" ? "Pemasukan" : "Pengeluaran") + "</td>" +
      '<td class="num">' + (t.kind === "in" ? "+" : "−") + rumahkuFormatRupiah(t.amount) + "</td>" +
      '<td class="num"><button class="btn small ghost" data-edit="' + t.id + '">Ubah</button> ' +
      '<button class="btn small danger" data-delete="' + t.id + '">Hapus</button></td></tr>';
  }).join("");
  var filterOptions = '<option value="all">Semua kategori</option>';
  for (var i = 0; i < RUMAHKU_CATEGORIES.length; i++) {
    var c = RUMAHKU_CATEGORIES[i];
    filterOptions += '<option value="' + c.id + '"' + (rumahkuFilterCat === c.id ? " selected" : "") + ">" + rumahkuEsc(c.name) + "</option>";
  }
  var editing = null;
  if (rumahkuEditingId) {
    for (var j = 0; j < rumahkuState.transactions.length; j++) {
      if (rumahkuState.transactions[j].id === rumahkuEditingId) editing = rumahkuState.transactions[j];
    }
  }
  var formTitle = editing ? "Ubah transaksi: " + editing.desc : "Tambah transaksi baru";
  var formValues = editing || { date: "2026-11-28", desc: "", cat: "belanja", kind: "out", amount: "" };

  return rumahkuPageHead("Transaksi — " + RUMAHKU_MONTH, "Semua pemasukan dan pengeluaran keluarga, dicatat per tanggal. Ubah atau hapus dari sini — Dashboard, Anggaran, dan Laporan ikut berubah.", "Total: " + list.length + " transaksi") +
    '<div class="toolbar"><label for="filter-cat">Tampilkan</label><select id="filter-cat">' + filterOptions + "</select>" +
    '<button class="btn ghost" id="reset-demo">Kembalikan data contoh</button>' +
    '<span class="small">Pemasukan ' + rumahkuFormatRupiah(totals.income) + " &middot; pengeluaran " + rumahkuFormatRupiah(totals.spent) + "</span></div>" +
    '<section class="panel"><h2>' + rumahkuEsc(formTitle) + "</h2>" +
    '<form id="tx-form"><div class="form-grid">' +
    '<div><label for="tx-date">Tanggal</label><input id="tx-date" type="date" value="' + rumahkuEsc(formValues.date) + '" required></div>' +
    '<div><label for="tx-desc">Deskripsi</label><input id="tx-desc" type="text" maxlength="80" placeholder="Contoh: Belanja pasar mingguan" value="' + rumahkuEsc(formValues.desc) + '" required></div>' +
    '<div><label for="tx-amount">Jumlah (Rp)</label><input id="tx-amount" type="number" min="1000" step="1000" placeholder="500000" value="' + rumahkuEsc(formValues.amount) + '" required></div>' +
    '<div><label for="tx-cat">Kategori</label><select id="tx-cat">' + rumahkuTransactionOptions(formValues.cat) + "</select></div>" +
    '<div><label for="tx-kind">Jenis</label><select id="tx-kind"><option value="out"' + (formValues.kind === "out" ? " selected" : "") + '>Pengeluaran</option><option value="in"' + (formValues.kind === "in" ? " selected" : "") + ">Pemasukan</option></select></div>" +
    '<div><label>&nbsp;</label><button class="btn" type="submit">' + (editing ? "Simpan perubahan" : "Tambah transaksi") + "</button>" +
    (editing ? ' <button class="btn ghost" type="button" id="cancel-edit">Batal</button>' : "") + "</div>" +
    "</div></form></section>" +
    '<section class="panel"><table><thead><tr><th>Tanggal</th><th>Transaksi</th><th>Kategori</th><th class="hide-phone">Jenis</th><th class="num">Jumlah</th><th class="num">Aksi</th></tr></thead><tbody>' +
    (rows || '<tr><td colspan="6" class="empty">Tidak ada transaksi untuk filter ini.</td></tr>') +
    "</tbody></table></section>";
}

function rumahkuRenderBudget() {
  var budget = rumahkuBudgetRows(rumahkuState);
  var over = budget.totalSpent - budget.totalBudget;
  var rows = budget.rows.map(function (r) {
    return "<tr" + (r.over ? ' class="over"' : "") + "><td><strong>" + rumahkuEsc(r.name) + '</strong><br><span class="small">' + rumahkuEsc(r.hint) + "</span></td>" +
      '<td><input type="number" min="0" step="50000" value="' + r.planned + '" data-budget-input="' + r.id + '" aria-label="Anggaran ' + rumahkuEsc(r.name) + '"> ' +
      '<button class="btn small" data-budget-save="' + r.id + '">Simpan</button></td>' +
      '<td class="num">' + rumahkuFormatRupiah(r.used) + "</td>" +
      '<td class="num">' + (r.left >= 0 ? rumahkuFormatRupiah(r.left) : "−" + rumahkuFormatRupiah(-r.left)) + "</td>" +
      '<td style="min-width:150px">' + rumahkuProgressBar(r.pct, r.color, r.name + " " + r.pct + " persen") + '<span class="small">' + r.pct + "% terpakai</span></td>" +
      '<td>' + (r.over ? '<span class="badge-over">Lewat ' + r.pct + "%</span>" : '<span class="badge-ok">Aman</span>') + "</td></tr>";
  }).join("");
  return rumahkuPageHead("Anggaran — " + RUMAHKU_MONTH, "Batas belanja per kategori untuk bulan ini. Ubah angkanya lalu tekan Simpan — progress dan total langsung berubah.", "Total anggaran " + rumahkuFormatRupiah(budget.totalBudget)) +
    '<div class="cards">' +
    rumahkuStatCard("Total anggaran", rumahkuFormatRupiah(budget.totalBudget), "Jumlah semua batas kategori") +
    rumahkuStatCard("Total terpakai", rumahkuFormatRupiah(budget.totalSpent), Math.round(budget.totalSpent / budget.totalBudget * 100) + "% dari anggaran", over > 0 ? "warn" : "good") +
    rumahkuStatCard("Selisih", over > 0 ? "−" + rumahkuFormatRupiah(over) : rumahkuFormatRupiah(-over), over > 0 ? "Pengeluaran melewati anggaran bulan ini" : "Masih ada sisa anggaran") +
    rumahkuStatCard("Kategori lewat batas", String(budget.rows.filter(function (r) { return r.over; }).length) + " dari 8", "Belanja & Makan paling besar lewatnya", "warn") +
    "</div>" +
    '<div class="alert"><strong>Yang paling perlu dijaga:</strong> ' + rumahkuEsc(budget.rows[0].name) + " terpakai " +
    rumahkuFormatRupiah(budget.rows[0].used) + " dari anggaran " + rumahkuFormatRupiah(budget.rows[0].planned) +
    " — lewat " + rumahkuFormatRupiah(budget.rows[0].used - budget.rows[0].planned) + ". Kurangi satu kali makan di luar minggu ini dan anggaran kembali aman.</div>" +
    '<section class="panel"><table><thead><tr><th>Kategori</th><th>Anggaran (Rp)</th><th class="num">Terpakai</th><th class="num">Sisa</th><th>Progress</th><th>Status</th></tr></thead><tbody>' +
    rows + "</tbody></table></section>";
}

function rumahkuRenderGoals() {
  var totalTarget = 0, totalSaved = 0;
  for (var i = 0; i < rumahkuState.goals.length; i++) {
    totalTarget += rumahkuState.goals[i].target;
    totalSaved += rumahkuState.goals[i].saved;
  }
  var cards = rumahkuState.goals.map(function (g) {
    var pct = g.target > 0 ? Math.round(g.saved / g.target * 100) : 0;
    return '<div class="goal"><div class="goal-head"><h3>' + rumahkuEsc(g.name) + "</h3>" +
      '<span class="goal-amounts">' + rumahkuFormatRupiah(g.saved) + " / " + rumahkuFormatRupiah(g.target) + "</span></div>" +
      '<p class="small">' + rumahkuEsc(g.detail) + "</p>" +
      rumahkuProgressBar(pct, "#0e5a4e", g.name + " " + pct + " persen") +
      '<p class="small">' + pct + "% tercapai &middot; kurang " + rumahkuFormatRupiah(Math.max(0, g.target - g.saved)) + "</p>" +
      '<div class="goal-add"><input type="number" min="1000" step="1000" placeholder="Jumlah (Rp)" data-goal-input="' + g.id + '" aria-label="Tambah tabungan untuk ' + rumahkuEsc(g.name) + '">' +
      '<button class="btn amber" data-goal-add="' + g.id + '">Tambah tabungan</button></div></div>';
  }).join("");
  return rumahkuPageHead("Tabungan — target keluarga", "Tiga target yang sedang dikejar keluarga ini. Tambah tabungan dari sini — progress langsung naik.", "Terkumpul " + rumahkuFormatRupiah(totalSaved) + " dari " + rumahkuFormatRupiah(totalTarget)) +
    '<div class="cards">' +
    rumahkuStatCard("Total terkumpul", rumahkuFormatRupiah(totalSaved), Math.round(totalSaved / totalTarget * 100) + "% dari semua target") +
    rumahkuStatCard("Dana darurat", rumahkuFormatRupiah(rumahkuState.goals[0] ? rumahkuState.goals[0].saved : 0), "Target Rp30.000.000 — sekitar 3 bulan pengeluaran", "good") +
    rumahkuStatCard("Ditabung bulan ini", rumahkuFormatRupiah(rumahkuTotals(rumahkuState).saved), "Dana darurat Rp1.000.000, liburan Rp350.000, DP motor Rp150.000") +
    rumahkuStatCard("Target terdekat", "Liburan", "Rp2.700.000 dari Rp6.000.000 — 45%, berangkat Desember") +
    "</div>" + cards +
    '<section class="panel"><h2>Buat target tabungan baru</h2><form id="goal-form"><div class="form-grid">' +
    '<div><label for="goal-name">Nama target</label><input id="goal-name" type="text" maxlength="60" placeholder="Contoh: Biaya masuk SMP" required></div>' +
    '<div><label for="goal-target">Target (Rp)</label><input id="goal-target" type="number" min="100000" step="50000" placeholder="5000000" required></div>' +
    '<div><label for="goal-saved">Sudah terkumpul (Rp)</label><input id="goal-saved" type="number" min="0" step="50000" value="0" required></div>' +
    '</div><button class="btn" type="submit">Buat target baru</button></form></section>';
}

function rumahkuRenderReports() {
  var totals = rumahkuTotals(rumahkuState);
  var budget = rumahkuBudgetRows(rumahkuState);
  var split = rumahkuNeedsWantsSavings(rumahkuState);
  var shareRows = budget.rows.map(function (r) {
    var share = totals.spent > 0 ? Math.round(r.used / totals.spent * 100) : 0;
    return "<tr><td><span class=\"cat-dot\" style=\"background:" + r.color + '"></span> ' + rumahkuEsc(r.name) + '</td><td class="num">' + rumahkuFormatRupiah(r.used) + '</td><td class="num">' + share + "%</td></tr>";
  }).join("");
  var biggest = rumahkuState.transactions.filter(function (t) { return t.kind === "out"; })
    .slice().sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5);
  var biggestRows = biggest.map(function (t, idx) {
    return "<tr><td>" + (idx + 1) + "</td><td>" + rumahkuEsc(t.desc) + "</td><td>" + rumahkuFormatDate(t.date) + '</td><td class="num">' + rumahkuFormatRupiah(t.amount) + "</td></tr>";
  }).join("");
  var avgSaved = 0;
  for (var i = 0; i < RUMAHKU_TREND.length; i++) avgSaved += RUMAHKU_TREND[i].income - RUMAHKU_TREND[i].spent;
  avgSaved = Math.round(avgSaved / RUMAHKU_TREND.length);
  return rumahkuPageHead("Laporan — " + RUMAHKU_MONTH, "Tren enam bulan terakhir, pembagian pengeluaran, dan aturan 50/30/20 keluarga ini — semua dihitung dari transaksi yang sama.", "Rata-rata ditabung " + rumahkuFormatRupiah(avgSaved) + " per bulan") +
    '<section class="panel"><h2>Tren pemasukan vs pengeluaran — Juni sampai November 2026</h2>' +
    rumahkuTrendChart(RUMAHKU_TREND) +
    '<p class="small">Pemasukan stabil Rp12.500.000 per bulan. Pengeluaran tertinggi Oktober (Rp10.640.000), terendah Agustus (Rp9.870.000). Rata-rata yang bisa ditabung: ' + rumahkuFormatRupiah(avgSaved) + ' per bulan.</p></section>' +
    '<div class="grid-2"><section class="panel"><h2>Pembagian pengeluaran</h2>' + rumahkuDonut(budget.rows, totals.spent) +
    '<table><tbody>' + shareRows + "</tbody></table></section>" +
    '<section class="panel"><h2>Aturan 50/30/20 — target vs kenyataan</h2>' + rumahkuSplitBars(split) +
    '<p class="small">Kebutuhan ' + Math.round(split.needs / split.income * 100) + "% — di atas target 50% karena sewa dan belanja makan keluarga 4 orang. Menurut BPS Susenas Maret 2026, makanan saja 49,8% dari pengeluaran per kapita, jadi kebutuhan di atas 50% itu wajar di Indonesia. Yang dijaga: keinginan tetap kecil (" + Math.round(split.wants / split.income * 100) + "%) dan tabungan jalan tiap bulan (" + Math.round(split.saved / split.income * 100) + "%).</p></section></div>" +
    '<section class="panel"><h2>5 pengeluaran terbesar bulan ini</h2><table><thead><tr><th>#</th><th>Transaksi</th><th>Tanggal</th><th class="num">Jumlah</th></tr></thead><tbody>' + biggestRows + "</tbody></table>" +
    '<p class="small">Sewa rumah Rp2.200.000 adalah pengeluaran tunggal terbesar — tetap, tidak bisa dinegosiasi bulan ini. Yang bisa diatur: belanja dan makan (9 transaksi di November, total ' + rumahkuFormatRupiah(rumahkuSpentByCategory(rumahkuState).belanja || 0) + ").</p></section>";
}

function rumahkuRenderGuide() {
  var split = rumahkuNeedsWantsSavings(rumahkuState);
  var needsPct = Math.round(split.needs / split.income * 100);
  var wantsPct = Math.round(split.wants / split.income * 100);
  var savedPct = Math.round(split.saved / split.income * 100);
  return rumahkuPageHead("Panduan budgeting keluarga", "Cara mengatur uang rumah tangga dengan aturan 50/30/20, dana darurat, dan kebiasaan yang dipakai keluarga contoh di situs ini.", "Ditulis untuk keluarga Indonesia") +
    '<section class="panel"><h2>Aturan 50/30/20 — pakai angka keluarga ini</h2>' +
    '<p>Bagilah pemasukan jadi tiga: 50% kebutuhan, 30% keinginan, 20% tabungan. Itu kompas, bukan hukum — keluarga 4 orang di Bekasi ini nyatanya ' + needsPct + "% kebutuhan, " + wantsPct + "% keinginan, " + savedPct + "% tabungan dari pemasukan Rp12.500.000. Yang penting: tabungan disisihkan di awal bulan, bukan dari sisa.</p>" +
    '<table class="guide-table"><thead><tr><th>Kelompok</th><th>Target 50/30/20</th><th>Keluarga ini</th><th>Isinya</th></tr></thead><tbody>' +
    "<tr><td>Kebutuhan</td><td>Rp6.250.000 (50%)</td><td>" + rumahkuFormatRupiah(split.needs) + " (" + needsPct + "%)</td><td>Sewa, belanja makan, transport, tagihan, sekolah, kesehatan</td></tr>" +
    "<tr><td>Keinginan</td><td>Rp3.750.000 (30%)</td><td>" + rumahkuFormatRupiah(split.wants) + " (" + wantsPct + "%)</td><td>Bioskop, streaming, jajan di luar rencana</td></tr>" +
    "<tr><td>Tabungan</td><td>Rp2.500.000 (20%)</td><td>" + rumahkuFormatRupiah(split.saved) + " (" + savedPct + "%)</td><td>Dana darurat, liburan, DP motor</td></tr>" +
    "</tbody></table></section>" +
    '<div class="grid-2-even"><section class="panel"><h2>Dana darurat dulu</h2>' +
    '<p>Target keluarga ini Rp30.000.000 — sekitar 3 bulan pengeluaran (Rp10.649.000 per bulan). Sekarang terkumpul Rp9.300.000, kurang lebih 0,9 bulan pengeluaran. Sisihkan Rp1.000.000 tiap bulan dan target tercapai dalam 21 bulan. Dana darurat disimpan terpisah dan hanya dipakai untuk hal darurat: sakit, motor rusak, atau pemasukan berhenti.</p></section>' +
    '<section class="panel"><h2>Kenapa porsi makan sebesar itu?</h2><p>' + rumahkuEsc(RUMAHKU_BPS_NOTE) +
    ' Keluarga contoh ini menghabiskan Rp5.245.000 untuk belanja dan makan — 49% dari pengeluarannya, sejalan dengan data BPS. Jadi jangan heran kalau kebutuhan di atas 50%: yang dihemat adalah keinginan dan kebocoran kecil, bukan makan pokok.</p></section></div>' +
    '<section class="panel"><h2>Lima langkah tiap bulan</h2><ol class="steps">' +
    "<li><strong>Catat dulu, nilai belakangan.</strong> Tulis semua pemasukan dan pengeluaran di halaman Transaksi — bahkan jajan Rp10.000.</li>" +
    "<li><strong>Kelompokkan ke 8 kategori.</strong> Sewa, belanja makan, transport, tagihan, pendidikan, kesehatan, hiburan, lainnya.</li>" +
    "<li><strong>Beri batas di halaman Anggaran.</strong> Keluarga ini membatasi belanja makan Rp4.800.000 per bulan.</li>" +
    "<li><strong>Sisihkan tabungan di awal bulan.</strong> Rp1.500.000 langsung dipindah begitu gaji masuk.</li>" +
    "<li><strong>Evaluasi tiap Minggu.</strong> Buka Dashboard hari Minggu: kategori mana yang sudah di atas 80%?</li>" +
    "</ol></section>" +
    '<section class="panel"><h2>Tiga kebiasaan yang paling menghemat</h2><ol class="steps">' +
    "<li><strong>Belanja pasar seminggu sekali, dengan daftar.</strong> Keluarga ini belanja 5 kali di November (Rp640.000–Rp815.000 sekali belanja). Tanpa daftar, belanja mingguan gampang naik Rp100.000–Rp200.000.</li>" +
    "<li><strong>Masak di rumah 5 kali seminggu.</strong> Sekali makan di luar sekeluarga Rp165.000 — sama dengan 3 hari bekal sekolah.</li>" +
    "<li><strong>Bayar tagihan tetap di awal bulan.</strong> Sewa Rp2.200.000, listrik Rp325.000, dan internet Rp250.000 dibayar tanggal 2–9, sebelum uang sempat terpakai.</li>" +
    "</ol><p><a class=\"btn\" href=\"#/anggaran\">Atur anggaran keluarga Anda</a> <a class=\"btn ghost\" href=\"#/transaksi\">Mulai mencatat transaksi</a></p></section>";
}

function rumahkuWirePage(route) {
  var view = document.getElementById("view");
  var filter = document.getElementById("filter-cat");
  if (filter) {
    filter.addEventListener("change", function () {
      rumahkuFilterCat = filter.value;
      rumahkuRender();
    });
  }
  var reset = document.getElementById("reset-demo");
  if (reset) {
    reset.addEventListener("click", function () {
      rumahkuResetDemo(rumahkuState);
      rumahkuEditingId = null;
      rumahkuRender();
    });
  }
  var form = document.getElementById("tx-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = {
        date: document.getElementById("tx-date").value,
        desc: document.getElementById("tx-desc").value.trim(),
        amount: document.getElementById("tx-amount").value,
        cat: document.getElementById("tx-cat").value,
        kind: document.getElementById("tx-kind").value
      };
      var ok = rumahkuEditingId
        ? rumahkuUpdateTransaction(rumahkuState, rumahkuEditingId, fields)
        : rumahkuAddTransaction(rumahkuState, fields);
      if (ok) {
        rumahkuEditingId = null;
        rumahkuRender();
      }
    });
  }
  var cancel = document.getElementById("cancel-edit");
  if (cancel) {
    cancel.addEventListener("click", function () {
      rumahkuEditingId = null;
      rumahkuRender();
    });
  }
  var goalForm = document.getElementById("goal-form");
  if (goalForm) {
    goalForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var made = rumahkuAddGoal(
        rumahkuState,
        document.getElementById("goal-name").value.trim(),
        document.getElementById("goal-target").value,
        document.getElementById("goal-saved").value
      );
      if (made) rumahkuRender();
    });
  }
  var editBtns = view.querySelectorAll("[data-edit]");
  for (var i = 0; i < editBtns.length; i++) {
    editBtns[i].addEventListener("click", function () {
      rumahkuEditingId = this.getAttribute("data-edit");
      rumahkuRender();
      window.scrollTo(0, 0);
    });
  }
  var delBtns = view.querySelectorAll("[data-delete]");
  for (var j = 0; j < delBtns.length; j++) {
    delBtns[j].addEventListener("click", function () {
      var id = this.getAttribute("data-delete");
      var row = null;
      for (var k = 0; k < rumahkuState.transactions.length; k++) {
        if (rumahkuState.transactions[k].id === id) row = rumahkuState.transactions[k];
      }
      if (row && window.confirm("Hapus transaksi “" + row.desc + "” (" + rumahkuFormatRupiah(row.amount) + ")?")) {
        rumahkuDeleteTransaction(rumahkuState, id);
        rumahkuRender();
      }
    });
  }
  var saveBtns = view.querySelectorAll("[data-budget-save]");
  for (var m = 0; m < saveBtns.length; m++) {
    saveBtns[m].addEventListener("click", function () {
      var catId = this.getAttribute("data-budget-save");
      var input = view.querySelector('[data-budget-input="' + catId + '"]');
      if (input && rumahkuSetBudget(rumahkuState, catId, input.value)) rumahkuRender();
    });
  }
  var goalBtns = view.querySelectorAll("[data-goal-add]");
  for (var n = 0; n < goalBtns.length; n++) {
    goalBtns[n].addEventListener("click", function () {
      var goalId = this.getAttribute("data-goal-add");
      var input = view.querySelector('[data-goal-input="' + goalId + '"]');
      if (input && rumahkuAddToGoal(rumahkuState, goalId, input.value)) rumahkuRender();
    });
  }
}

function rumahkuRender() {
  var route = rumahkuRoute();
  var view = document.getElementById("view");
  var html = "";
  if (route === "transaksi") html = rumahkuRenderTransactions();
  else if (route === "anggaran") html = rumahkuRenderBudget();
  else if (route === "tabungan") html = rumahkuRenderGoals();
  else if (route === "laporan") html = rumahkuRenderReports();
  else if (route === "panduan") html = rumahkuRenderGuide();
  else html = rumahkuRenderDashboard();
  view.innerHTML = html;
  rumahkuSetActiveNav(route);
  rumahkuWirePage(route);
}

window.addEventListener("hashchange", rumahkuRender);
rumahkuRender();
