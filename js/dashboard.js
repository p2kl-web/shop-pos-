// หน้าแดชบอร์ดยอดขาย — ดึงผลสรุปจาก php/salesummary.php (ประมวลผลฝั่ง server แล้ว)
// วาดกราฟด้วย Chart.js ที่เก็บไว้ในเครื่อง (js/vendor/chart.umd.min.js)

const C = { navy: "#2D336B", lav: "#A9B5DF", ink: "#1d2143", muted: "#6b6f8e", grid: "#e3e5f3" };
Chart.defaults.font.family = '"Noto Serif Thai", serif';
Chart.defaults.color = C.muted;

const state = {
  data: null,
  range: { key: "month", start: null, end: null },
  catId: null,          // null = ดูทุกหมวด, ตัวเลข = ดูสินค้าในหมวดนั้น
  metric: "revenue",    // revenue | qty
  sort: { key: "revenue", dir: -1 },
  search: "",
};
const charts = {};

// ---------- utils ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n, d = 2) => Number(n || 0).toLocaleString("th-TH", { maximumFractionDigits: d });
const baht = (n) => fmt(n) + " ฿";
const pct = (a, b) => (b > 0 ? (a / b) * 100 : 0);
const loading = (on) => ($(".download-container").style.display = on ? "flex" : "none");

const TH_MONTH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const ymd = (d) => d.toLocaleDateString("sv"); // YYYY-MM-DD (เวลาท้องถิ่น)
function parseYmd(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
function thaiDate(d) {
  return `${d.getDate()} ${TH_MONTH[d.getMonth()]} ${d.getFullYear() + 543}`;
}
function trendLabel(key, unit) {
  const d = parseYmd(key);
  return unit === "month"
    ? `${TH_MONTH[d.getMonth()]} ${String(d.getFullYear() + 543).slice(-2)}`
    : `${d.getDate()} ${TH_MONTH[d.getMonth()]}`;
}

// ---------- ช่วงเวลา ----------
function computeRange(key) {
  const t = new Date();
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  switch (key) {
    case "today": return { start: today, end: addDays(today, 1) };
    case "7d": return { start: addDays(today, -6), end: addDays(today, 1) };
    case "month": return { start: new Date(t.getFullYear(), t.getMonth(), 1), end: new Date(t.getFullYear(), t.getMonth() + 1, 1) };
    case "lastmonth": return { start: new Date(t.getFullYear(), t.getMonth() - 1, 1), end: new Date(t.getFullYear(), t.getMonth(), 1) };
    case "year": return { start: new Date(t.getFullYear(), 0, 1), end: new Date(t.getFullYear() + 1, 0, 1) };
    case "custom": {
      const s = $("#dstart").value, e = $("#dend").value;
      if (!s || !e) { alert("กรุณาเลือกวันเริ่มต้นและวันสิ้นสุด"); return null; }
      if (e < s) { alert("วันสิ้นสุดต้องไม่อยู่ก่อนวันเริ่มต้น"); return null; }
      return { start: parseYmd(s), end: addDays(parseYmd(e), 1) };
    }
    default: return { start: null, end: null }; // all
  }
}

async function load(key) {
  const r = computeRange(key);
  if (!r) return;
  state.range = { key, ...r };
  document.querySelectorAll(".dash-range .catbutton").forEach((b) => b.classList.toggle("selected", b.dataset.range === key));

  const qs = key === "all" ? "all=1" : `start=${ymd(r.start)}&end=${ymd(r.end)}`;
  loading(true);
  try {
    const res = await fetch("php/salesummary.php?" + qs, { cache: "no-store" });
    const data = await res.json();
    if (data.status !== "ok") throw new Error(data.message || "โหลดข้อมูลไม่สำเร็จ");
    state.data = data;
    renderAll();
  } catch (err) {
    console.error(err);
    alert("โหลดข้อมูลไม่สำเร็จ: " + err.message);
  } finally {
    loading(false);
  }
}

// ---------- render ----------
function renderAll() {
  renderRangeLabel();
  renderKpis();
  renderTrend();
  renderShares();
  renderCategorySection();
  renderTop();
  renderHours();
}

function renderRangeLabel() {
  const { start, end } = state.data.range;
  const s = parseYmd(start), e = parseYmd(end);
  e.setDate(e.getDate() - 1);
  $("#rangeLabel").textContent = ymd(s) === ymd(e) ? thaiDate(s) : `${thaiDate(s)} – ${thaiDate(e)}`;
  if (!$("#dstart").value) $("#dstart").value = ymd(s);
  if (!$("#dend").value) $("#dend").value = ymd(e);
}

// prev ต้องมากกว่า 0 (ตรวจไว้แล้วใน renderKpis)
function setDelta(el, cur, prev) {
  const p = ((cur - prev) / prev) * 100;
  const up = p >= 0;
  el.className = "kpi-delta " + (Math.abs(p) < 0.05 ? "muted" : up ? "up" : "down");
  el.textContent = `${up ? "▲" : "▼"} ${fmt(Math.abs(p), 1)}% จากช่วงก่อนหน้า`;
}

function renderKpis() {
  const { kpi, prev } = state.data;
  $("#kRevenue").textContent = baht(kpi.revenue);
  $("#kOutstanding").textContent = baht(kpi.outstanding);
  $("#kBills").textContent = fmt(kpi.bills, 0);
  $("#kAvg").textContent = baht(kpi.avgBill);
  $("#kItems").textContent = fmt(kpi.itemsSold);
  $("#dOutstanding").textContent = kpi.unpaidBills ? `${fmt(kpi.unpaidBills, 0)} บิลยังไม่ชำระ` : "";

  const p = prev || null;
  [["#dRevenue", "revenue"], ["#dBills", "bills"], ["#dAvg", "avgBill"]].forEach(([id, k]) => {
    const el = $(id);
    if (!p) { el.textContent = ""; el.className = "kpi-delta"; return; }
    if (!p[k]) { el.className = "kpi-delta muted"; el.textContent = kpi[k] > 0 ? "ช่วงก่อนหน้าไม่มียอด" : ""; return; }
    setDelta(el, kpi[k], p[k]);
  });
}

function makeChart(id, config) {
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart(document.getElementById(id), config);
  return charts[id];
}

const baseScales = (horizontal = false) => {
  const valueAxis = { beginAtZero: true, grid: { color: C.grid }, ticks: { callback: (v) => fmt(v, 0) } };
  const catAxis = { grid: { display: false } };
  return horizontal ? { x: valueAxis, y: catAxis } : { x: catAxis, y: valueAxis };
};

function renderTrend() {
  const { trend, range } = state.data;
  $("#trendTitle").textContent = range.trendUnit === "month" ? "แนวโน้มยอดขายรายเดือน" : "แนวโน้มยอดขายรายวัน";
  makeChart("cTrend", {
    type: "bar",
    data: {
      labels: trend.map((t) => trendLabel(t.key, range.trendUnit)),
      datasets: [{ data: trend.map((t) => t.revenue), backgroundColor: C.navy, borderRadius: 4, maxBarThickness: 36 }],
    },
    options: {
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => ` ${baht(c.raw)} · ${fmt(trend[c.dataIndex].bills, 0)} บิล` } },
      },
      scales: baseScales(),
    },
  });
}

function shareList(el, rows) {
  const total = rows.reduce((s, r) => s + r.revenue, 0);
  if (!rows.length) { el.innerHTML = `<div class="dash-empty">ไม่มีข้อมูล</div>`; return; }
  el.innerHTML = rows.map((r) => {
    const p = pct(r.revenue, total);
    return `<div class="share-item">
      <span>${esc(r.name)}</span><span class="val">${baht(r.revenue)} · ${fmt(p, 1)}%</span>
      <div class="bar"><span style="width:${p}%"></span></div>
    </div>`;
  }).join("");
}

function renderShares() {
  shareList($("#paymentList"), state.data.payment);
  shareList($("#channelList"), state.data.channel);
}

function renderTop() {
  const rows = state.data.topProducts;
  $("#topTable tbody").innerHTML = rows.length
    ? rows.map((p, i) => `<tr>
        <td>${i + 1}</td>
        <td>${esc(p.name)} <span class="unit">(${esc(p.unit)})</span></td>
        <td class="num">${fmt(p.revenue)}</td>
        <td class="num">${fmt(p.qty)}</td>
        <td class="num">${fmt(p.bills, 0)}</td>
      </tr>`).join("")
    : `<tr><td colspan="5" class="dash-empty">ไม่มียอดขายในช่วงนี้</td></tr>`;
}

function renderHours() {
  const hours = state.data.hours;
  let lo = 7, hi = 19; // แสดงช่วงเปิดร้านเป็นอย่างน้อย และขยายถ้ามีการขายนอกช่วง
  hours.forEach((h, i) => { if (h.bills) { lo = Math.min(lo, i); hi = Math.max(hi, i); } });
  const idx = [];
  for (let i = lo; i <= hi; i++) idx.push(i);
  makeChart("cHours", {
    type: "bar",
    data: {
      labels: idx.map((i) => `${String(i).padStart(2, "0")}:00`),
      datasets: [{ data: idx.map((i) => hours[i].revenue), backgroundColor: C.navy, borderRadius: 4, maxBarThickness: 28 }],
    },
    options: {
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => ` ${baht(c.raw)} · ${fmt(hours[idx[c.dataIndex]].bills, 0)} บิล` } },
      },
      scales: baseScales(),
    },
  });
}

// ---------- หมวดหมู่ + drill-down ----------
const metricLabel = () => (state.metric === "revenue" ? "ยอดขาย (บาท)" : "จำนวนชิ้น");

function sortRows(rows) {
  const { key, dir } = state.sort;
  return [...rows].sort((a, b) => {
    const x = a[key], y = b[key];
    if (typeof x === "string") return dir * x.localeCompare(y, "th");
    return dir * ((x || 0) - (y || 0));
  });
}

function filterRows(rows) {
  const q = state.search.trim().toLowerCase();
  return q ? rows.filter((r) => r.name.toLowerCase().includes(q)) : rows;
}

function headerRow(cols) {
  return "<tr>" + cols.map((c) => {
    if (!c.key) return `<th class="${c.cls || ""}">${c.label}</th>`;
    const arrow = state.sort.key === c.key ? (state.sort.dir < 0 ? " ▼" : " ▲") : "";
    return `<th class="sortable ${c.cls || ""}" data-sort="${c.key}">${c.label}${arrow}</th>`;
  }).join("") + "</tr>";
}

function barChart(rows, onPick) {
  const top = [...rows].sort((a, b) => b[state.metric] - a[state.metric]).slice(0, 10);
  $("#catChartBox").style.height = Math.max(160, top.length * 34 + 40) + "px";
  makeChart("cCat", {
    type: "bar",
    data: {
      labels: top.map((r) => (r.unit ? `${r.name} (${r.unit})` : r.name)),
      datasets: [{ data: top.map((r) => r[state.metric]), backgroundColor: C.navy, hoverBackgroundColor: C.lav, borderRadius: 4, maxBarThickness: 24 }],
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,
      onClick: onPick ? (_e, els) => { if (els.length) onPick(top[els[0].index]); } : undefined,
      onHover: (e, els) => { e.native.target.style.cursor = onPick && els.length ? "pointer" : "default"; },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => ` ${state.metric === "revenue" ? baht(c.raw) : fmt(c.raw) + " ชิ้น"}` } },
      },
      scales: baseScales(true),
    },
  });
}

function renderCategorySection() {
  if (state.catId === null) renderCategories();
  else openCategory(state.catId);
}

function renderCategories() {
  state.catId = null;
  const all = state.data.categories;
  const total = state.data.kpi.revenue;
  $("#catCrumb").textContent = "หมวดหมู่ขายดี";
  $("#catSummary").style.display = "none";
  $("#catNote").style.display = "";

  if (!all.length) {
    if (charts.cCat) { charts.cCat.destroy(); delete charts.cCat; }
    $("#catChartBox").style.height = "0px";
    $("#catTable thead").innerHTML = "";
    $("#catTable tbody").innerHTML = `<tr><td class="dash-empty">ไม่มียอดขายในช่วงนี้</td></tr>`;
    return;
  }

  barChart(all, (r) => openCategory(r.id));

  const rows = sortRows(filterRows(all));
  $("#catTable thead").innerHTML = headerRow([
    { label: "#" },
    { label: "หมวดหมู่", key: "name" },
    { label: "ยอดขาย (บาท)", key: "revenue", cls: "num" },
    { label: "% ของยอดขาย", key: "revenue", cls: "num" },
    { label: "ชิ้น", key: "qty", cls: "num" },
    { label: "บิล", key: "bills", cls: "num" },
    { label: "" },
  ]);
  $("#catTable tbody").innerHTML = rows.length
    ? rows.map((c, i) => `<tr class="clickable" data-cat="${c.id}">
        <td>${i + 1}</td>
        <td>${esc(c.name)}</td>
        <td class="num">${fmt(c.revenue)}</td>
        <td class="num">${fmt(pct(c.revenue, total), 1)}%</td>
        <td class="num">${fmt(c.qty)}</td>
        <td class="num">${fmt(c.bills, 0)}</td>
        <td class="go">›</td>
      </tr>`).join("")
    : `<tr><td colspan="7" class="dash-empty">ไม่พบหมวดที่ค้นหา</td></tr>`;
}

function openCategory(id) {
  const cat = state.data.categories.find((c) => c.id === id);
  const firstOpen = state.catId !== id;
  state.catId = id;
  if (firstOpen && state.sort.key === "bills") state.sort = { key: state.metric, dir: -1 };

  const name = cat ? cat.name : "";
  $("#catCrumb").innerHTML = `<button class="dash-back" id="catBack">‹ กลับ</button><span class="crumb-link" id="catHome">ทุกหมวด</span><span class="crumb-sep">›</span>${esc(name || "หมวดนี้")}`;
  $("#catNote").style.display = "none";

  if (!cat) {
    $("#catSummary").style.display = "none";
    if (charts.cCat) { charts.cCat.destroy(); delete charts.cCat; }
    $("#catChartBox").style.height = "0px";
    $("#catTable thead").innerHTML = "";
    $("#catTable tbody").innerHTML = `<tr><td class="dash-empty">หมวดนี้ไม่มียอดขายในช่วงที่เลือก</td></tr>`;
    return;
  }

  const total = state.data.kpi.revenue;
  $("#catSummary").style.display = "";
  $("#catSummary").innerHTML = [
    ["ยอดขายของหมวด", baht(cat.revenue)],
    ["สัดส่วนของยอดขายทั้งหมด", fmt(pct(cat.revenue, total), 1) + "%"],
    ["จำนวนชิ้น", fmt(cat.qty)],
    ["จำนวนบิล / สินค้าที่ขายได้", `${fmt(cat.bills, 0)} / ${fmt(cat.products.length, 0)}`],
  ].map(([l, v]) => `<div class="dash-card kpi"><span class="kpi-label">${l}</span><span class="kpi-value">${v}</span></div>`).join("");

  barChart(cat.products, null);

  const rows = sortRows(filterRows(cat.products));
  $("#catTable thead").innerHTML = headerRow([
    { label: "#" },
    { label: "สินค้า", key: "name" },
    { label: "ยอดขาย (บาท)", key: "revenue", cls: "num" },
    { label: "% ในหมวด", key: "revenue", cls: "num" },
    { label: "จำนวน", key: "qty", cls: "num" },
    { label: "บิล", key: "bills", cls: "num" },
  ]);
  $("#catTable tbody").innerHTML = rows.length
    ? rows.map((p, i) => `<tr>
        <td>${i + 1}</td>
        <td>${esc(p.name)} <span class="unit">(${esc(p.unit)})</span></td>
        <td class="num">${fmt(p.revenue)}</td>
        <td class="num">${fmt(pct(p.revenue, cat.revenue), 1)}%</td>
        <td class="num">${fmt(p.qty)}</td>
        <td class="num">${fmt(p.bills, 0)}</td>
      </tr>`).join("")
    : `<tr><td colspan="6" class="dash-empty">ไม่พบสินค้าที่ค้นหา</td></tr>`;
}

// ---------- events ----------
function bindEvents() {
  document.querySelectorAll(".dash-range .catbutton").forEach((b) =>
    b.addEventListener("click", () => load(b.dataset.range)));

  document.querySelectorAll(".dash-toggle .catbutton").forEach((b) =>
    b.addEventListener("click", () => {
      state.metric = b.dataset.metric;
      state.sort = { key: state.metric, dir: -1 };
      document.querySelectorAll(".dash-toggle .catbutton").forEach((x) => x.classList.toggle("selected", x === b));
      if (state.data) renderCategorySection();
    }));

  $("#catSection").addEventListener("click", (e) => {
    if (e.target.closest("#catBack") || e.target.closest("#catHome")) {
      state.search = "";
      const src = $(".src #src");
      if (src) src.value = "";
      renderCategories();
      return;
    }
    const th = e.target.closest("th.sortable");
    if (th) {
      const key = th.dataset.sort;
      state.sort = state.sort.key === key ? { key, dir: -state.sort.dir } : { key, dir: key === "name" ? 1 : -1 };
      renderCategorySection();
      return;
    }
    const tr = e.target.closest("tr[data-cat]");
    if (tr) {
      state.search = "";
      const src = $(".src #src");
      if (src) src.value = "";
      openCategory(Number(tr.dataset.cat));
    }
  });

  // ช่องค้นหา (html/src.html ถูกโหลดภายหลังด้วย data-include จึงผูกแบบ delegation)
  document.addEventListener("input", (e) => {
    if (e.target.id !== "src") return;
    state.search = e.target.value;
    if (state.data) renderCategorySection();
  });
  document.addEventListener("focusin", (e) => {
    if (e.target.id === "src") e.target.placeholder = "ค้นหาหมวด / สินค้า...";
  });
}

bindEvents();
load("month");
