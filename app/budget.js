/* RumahKu state and maths: one job — hold the household's money state,
   recompute every total from it, and save it to localStorage.
   No page reads the seed rows directly; every page reads these functions. */

var RUMAHKU_STORE_KEY = "rumahku-state-v1";

function rumahkuSeedState() {
  return {
    budgets: JSON.parse(JSON.stringify(RUMAHKU_BUDGETS)),
    transactions: JSON.parse(JSON.stringify(RUMAHKU_TRANSACTIONS)),
    goals: JSON.parse(JSON.stringify(RUMAHKU_GOALS))
  };
}

function rumahkuLoadState() {
  try {
    var raw = window.localStorage.getItem(RUMAHKU_STORE_KEY);
    if (!raw) return rumahkuSeedState();
    var parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) {
      return rumahkuSeedState();
    }
    return parsed;
  } catch (e) {
    return rumahkuSeedState();
  }
}

function rumahkuSaveState(state) {
  try {
    window.localStorage.setItem(RUMAHKU_STORE_KEY, JSON.stringify(state));
  } catch (e) {
    /* Storage full or blocked: the page still works for this visit. */
  }
}

function rumahkuResetDemo(state) {
  var fresh = rumahkuSeedState();
  state.budgets = fresh.budgets;
  state.transactions = fresh.transactions;
  state.goals = fresh.goals;
  rumahkuSaveState(state);
}

function rumahkuFormatRupiah(n) {
  var num = Math.round(Number(n) || 0);
  return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function rumahkuFormatDate(iso) {
  var parts = String(iso || "").split("-");
  if (parts.length !== 3) return String(iso || "");
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}

function rumahkuCategory(id) {
  for (var i = 0; i < RUMAHKU_CATEGORIES.length; i++) {
    if (RUMAHKU_CATEGORIES[i].id === id) return RUMAHKU_CATEGORIES[i];
  }
  return { id: id, name: "Lainnya", color: "#6b7a72", hint: "" };
}

function rumahkuTotals(state) {
  var income = 0, spent = 0;
  for (var i = 0; i < state.transactions.length; i++) {
    var t = state.transactions[i];
    if (t.kind === "in") income += t.amount;
    else spent += t.amount;
  }
  var saved = 0;
  for (var j = 0; j < RUMAHKU_SAVING_PLAN.length; j++) saved += RUMAHKU_SAVING_PLAN[j].amount;
  return { income: income, spent: spent, left: income - spent, saved: saved };
}

function rumahkuSpentByCategory(state) {
  var out = {};
  for (var i = 0; i < RUMAHKU_CATEGORIES.length; i++) out[RUMAHKU_CATEGORIES[i].id] = 0;
  for (var j = 0; j < state.transactions.length; j++) {
    var t = state.transactions[j];
    if (t.kind !== "out") continue;
    if (out[t.cat] === undefined) out[t.cat] = 0;
    out[t.cat] += t.amount;
  }
  return out;
}

function rumahkuBudgetRows(state) {
  var spent = rumahkuSpentByCategory(state);
  var rows = [];
  var totalBudget = 0, totalSpent = 0;
  for (var i = 0; i < RUMAHKU_CATEGORIES.length; i++) {
    var cat = RUMAHKU_CATEGORIES[i];
    var planned = state.budgets[cat.id] || 0;
    var used = spent[cat.id] || 0;
    totalBudget += planned;
    totalSpent += used;
    rows.push({
      id: cat.id, name: cat.name, color: cat.color, hint: cat.hint,
      planned: planned, used: used, left: planned - used,
      pct: planned > 0 ? Math.round(used / planned * 100) : 0,
      over: used > planned
    });
  }
  rows.sort(function (a, b) { return b.used - a.used; });
  return { rows: rows, totalBudget: totalBudget, totalSpent: totalSpent };
}

function rumahkuNeedsWantsSavings(state) {
  var totals = rumahkuTotals(state);
  var spent = rumahkuSpentByCategory(state);
  var needs = (spent.perumahan || 0) + (spent.belanja || 0) + (spent.transport || 0) +
    (spent.tagihan || 0) + (spent.pendidikan || 0) + (spent.kesehatan || 0);
  var wants = (spent.hiburan || 0) + (spent.lainnya || 0);
  var saved = totals.saved;
  var unallocated = totals.income - needs - wants - saved;
  return { needs: needs, wants: wants, saved: saved, unallocated: unallocated, income: totals.income };
}

function rumahkuAddTransaction(state, fields) {
  var amount = Math.round(Number(fields.amount) || 0);
  if (!fields.desc || amount <= 0 || !fields.date) return null;
  var id = "u" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  var row = {
    id: id, date: fields.date, desc: fields.desc,
    cat: fields.cat || "lainnya", kind: fields.kind || "out", amount: amount
  };
  state.transactions.push(row);
  state.transactions.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  rumahkuSaveState(state);
  return row;
}

function rumahkuUpdateTransaction(state, id, fields) {
  for (var i = 0; i < state.transactions.length; i++) {
    if (state.transactions[i].id !== id) continue;
    var amount = Math.round(Number(fields.amount) || 0);
    if (!fields.desc || amount <= 0 || !fields.date) return false;
    state.transactions[i] = {
      id: id, date: fields.date, desc: fields.desc,
      cat: fields.cat || "lainnya", kind: fields.kind || "out", amount: amount
    };
    state.transactions.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    rumahkuSaveState(state);
    return true;
  }
  return false;
}

function rumahkuDeleteTransaction(state, id) {
  for (var i = 0; i < state.transactions.length; i++) {
    if (state.transactions[i].id === id) {
      state.transactions.splice(i, 1);
      rumahkuSaveState(state);
      return true;
    }
  }
  return false;
}

function rumahkuSetBudget(state, catId, amount) {
  var value = Math.round(Number(amount) || 0);
  if (value < 0) return false;
  state.budgets[catId] = value;
  rumahkuSaveState(state);
  return true;
}

function rumahkuAddToGoal(state, goalId, amount) {
  var value = Math.round(Number(amount) || 0);
  if (value <= 0) return false;
  for (var i = 0; i < state.goals.length; i++) {
    if (state.goals[i].id === goalId) {
      state.goals[i].saved += value;
      rumahkuSaveState(state);
      return true;
    }
  }
  return false;
}

function rumahkuAddGoal(state, name, target, saved) {
  var t = Math.round(Number(target) || 0);
  var s = Math.round(Number(saved) || 0);
  if (!name || t <= 0 || s < 0) return null;
  var goal = {
    id: "g" + Date.now().toString(36),
    name: name, detail: "Target tabungan baru", target: t, saved: Math.min(s, t)
  };
  state.goals.push(goal);
  rumahkuSaveState(state);
  return goal;
}
