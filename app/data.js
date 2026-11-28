/* RumahKu sample data: one Indonesian household, November 2026.
   Every figure below is the seed state. The app recomputes all totals,
   charts and progress bars from these rows, so editing a row in the
   browser changes every number on every page. Amounts are in rupiah. */

var RUMAHKU_MONTH = "November 2026";
var RUMAHKU_HOUSEHOLD = "Keluarga Andi & Sari";
var RUMAHKU_CITY = "Bekasi, Jawa Barat";
var RUMAHKU_MEMBERS = 4;

var RUMAHKU_CATEGORIES = [
  { id: "perumahan", name: "Perumahan", color: "#0e5a4e", hint: "Sewa rumah" },
  { id: "belanja", name: "Belanja & Makan", color: "#c4552d", hint: "Pasar, warung, makan di luar" },
  { id: "transport", name: "Transport", color: "#2f6fb2", hint: "Bensin, servis, ojek" },
  { id: "tagihan", name: "Tagihan", color: "#7a5ea8", hint: "Listrik, air, internet, pulsa" },
  { id: "pendidikan", name: "Pendidikan", color: "#b8860b", hint: "SPP, buku, alat tulis" },
  { id: "kesehatan", name: "Kesehatan", color: "#3d8b6f", hint: "BPJS, obat, vitamin" },
  { id: "hiburan", name: "Hiburan", color: "#d97b9f", hint: "Nonton, streaming, jalan-jalan" },
  { id: "lainnya", name: "Lainnya", color: "#6b7a72", hint: "Iuran, pakaian, tak terduga" }
];

var RUMAHKU_BUDGETS = {
  perumahan: 2200000,
  belanja: 4800000,
  transport: 800000,
  tagihan: 850000,
  pendidikan: 850000,
  kesehatan: 400000,
  hiburan: 300000,
  lainnya: 400000
};

/* kind: "in" pemasukan, "out" pengeluaran. id is stable for edit/delete. */
var RUMAHKU_TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", desc: "Gaji Andi — PT Sinar Jaya", cat: "lainnya", kind: "in", amount: 9500000 },
  { id: "t02", date: "2026-11-01", desc: "Gaji Sari — toko kelontong paruh waktu", cat: "lainnya", kind: "in", amount: 3000000 },
  { id: "t03", date: "2026-11-02", desc: "Sewa rumah bulan November", cat: "perumahan", kind: "out", amount: 2200000 },
  { id: "t04", date: "2026-11-03", desc: "Belanja pasar mingguan", cat: "belanja", kind: "out", amount: 685000 },
  { id: "t05", date: "2026-11-04", desc: "Token listrik PLN", cat: "tagihan", kind: "out", amount: 325000 },
  { id: "t06", date: "2026-11-05", desc: "Bensin motor", cat: "transport", kind: "out", amount: 150000 },
  { id: "t07", date: "2026-11-06", desc: "Tagihan air PDAM", cat: "tagihan", kind: "out", amount: 110000 },
  { id: "t08", date: "2026-11-07", desc: "SPP SD Harapan Bangsa", cat: "pendidikan", kind: "out", amount: 650000 },
  { id: "t09", date: "2026-11-08", desc: "Belanja pasar mingguan", cat: "belanja", kind: "out", amount: 720000 },
  { id: "t10", date: "2026-11-09", desc: "Internet rumah", cat: "tagihan", kind: "out", amount: 250000 },
  { id: "t11", date: "2026-11-10", desc: "Belanja pasar mingguan", cat: "belanja", kind: "out", amount: 640000 },
  { id: "t12", date: "2026-11-12", desc: "Servis motor dan ganti oli", cat: "transport", kind: "out", amount: 285000 },
  { id: "t13", date: "2026-11-13", desc: "Buku dan alat tulis anak", cat: "pendidikan", kind: "out", amount: 145000 },
  { id: "t14", date: "2026-11-14", desc: "Belanja pasar dan daging ayam", cat: "belanja", kind: "out", amount: 815000 },
  { id: "t15", date: "2026-11-15", desc: "Iuran BPJS Kesehatan", cat: "kesehatan", kind: "out", amount: 210000 },
  { id: "t16", date: "2026-11-16", desc: "Jajan dan bekal sekolah", cat: "belanja", kind: "out", amount: 180000 },
  { id: "t17", date: "2026-11-17", desc: "Nonton bioskop sekeluarga", cat: "hiburan", kind: "out", amount: 180000 },
  { id: "t18", date: "2026-11-18", desc: "Belanja pasar mingguan", cat: "belanja", kind: "out", amount: 695000 },
  { id: "t19", date: "2026-11-19", desc: "Iuran RT dan keamanan", cat: "lainnya", kind: "out", amount: 50000 },
  { id: "t20", date: "2026-11-20", desc: "Pulsa dan paket data", cat: "tagihan", kind: "out", amount: 110000 },
  { id: "t21", date: "2026-11-21", desc: "Makan malam di luar", cat: "belanja", kind: "out", amount: 165000 },
  { id: "t22", date: "2026-11-22", desc: "Belanja pasar mingguan", cat: "belanja", kind: "out", amount: 705000 },
  { id: "t23", date: "2026-11-23", desc: "Ojek online", cat: "transport", kind: "out", amount: 120000 },
  { id: "t24", date: "2026-11-24", desc: "Obat dan vitamin", cat: "kesehatan", kind: "out", amount: 135000 },
  { id: "t25", date: "2026-11-25", desc: "Bensin motor", cat: "transport", kind: "out", amount: 150000 },
  { id: "t26", date: "2026-11-26", desc: "Langganan streaming", cat: "hiburan", kind: "out", amount: 59000 },
  { id: "t27", date: "2026-11-27", desc: "Belanja pasar mingguan", cat: "belanja", kind: "out", amount: 640000 },
  { id: "t28", date: "2026-11-28", desc: "Sepatu sekolah anak", cat: "lainnya", kind: "out", amount: 275000 }
];

var RUMAHKU_GOALS = [
  { id: "g1", name: "Dana darurat", detail: "Target 3 bulan pengeluaran — Rp30.000.000", target: 30000000, saved: 9300000 },
  { id: "g2", name: "Liburan keluarga ke Yogyakarta", detail: "Berangkat libur sekolah Desember — Rp6.000.000", target: 6000000, saved: 2700000 },
  { id: "g3", name: "DP motor baru", detail: "Ganti motor lama tahun depan — Rp8.000.000", target: 8000000, saved: 2000000 }
];

/* Saving plan for November: what the household sets aside this month. */
var RUMAHKU_SAVING_PLAN = [
  { goal: "g1", amount: 1000000 },
  { goal: "g2", amount: 350000 },
  { goal: "g3", amount: 150000 }
];

/* Monthly trend, June to November 2026. November matches the rows above. */
var RUMAHKU_TREND = [
  { month: "Jun", income: 12500000, spent: 10120000 },
  { month: "Jul", income: 12500000, spent: 10485000 },
  { month: "Agu", income: 12500000, spent: 9870000 },
  { month: "Sep", income: 12500000, spent: 10230000 },
  { month: "Okt", income: 12500000, spent: 10640000 },
  { month: "Nov", income: 12500000, spent: 10649000 }
];

/* BPS grounding, quoted in the Guide page with its source and year. */
var RUMAHKU_BPS_NOTE = "BPS, Susenas Maret 2026: rata-rata pengeluaran per kapita Rp1.657.281 per bulan — makanan 49,8%, bukan makanan 50,2%, perumahan dan fasilitas rumah tangga Rp424.251 (25,6%).";
