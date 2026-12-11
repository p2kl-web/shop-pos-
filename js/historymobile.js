// หน้าประวัติการขาย "วันนี้" สำหรับมือถือ (historymobile.html) — ดูอย่างเดียว
// logic การแสดงผล/ค้นหา/กรอง/รวมยอด อิงจาก js/his.js แต่ตัดส่วนแก้ไข ทำบิล เปลี่ยนสถานะชำระ และการเลือกช่วงเวลาออก
// ข้อมูลมาจาก php/fetchtodayhistory.php ซึ่งส่งเฉพาะรายการของวันนี้เท่านั้น

const payment = {};
const compo = {};
let his = {};
let lastRaw = "";               // ข้อมูลดิบครั้งล่าสุด ใช้เช็คว่ามีอะไรเปลี่ยนไหมตอนรีเฟรช
const openKeys = new Set();     // การ์ดที่เปิดรายละเอียดไว้ (คงไว้หลังรีเฟรช)
const fil = {
  payment: [],
  cash: [],
  accept: [],
  maihad: []
};

const REFRESH_MS = 60 * 1000;
const loadedDay = new Date().toDateString();

/* ---------- ตัวช่วย ---------- */
const $ = s => document.querySelector(s);
const fmt = n => Number(n || 0).toLocaleString("th-TH");
const loadding = () => $(".download-container").style.display = "flex";
const exloadding = () => $(".download-container").style.display = "none";

let toastTimer = null;
function mtoast(text, warn = false, ms = 1800) {
  const t = $("#mtoast");
  t.textContent = text;
  t.classList.toggle("warn", warn);
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}

// รอ element ที่มาจาก data-include (js/all.js โหลดแบบ async)
function waitFor(selector, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    (function check() {
      const el = document.querySelector(selector);
      if (el) return resolve(el);
      if (Date.now() - start > timeout) return reject(new Error("ไม่พบ " + selector));
      setTimeout(check, 50);
    })();
  });
}

// ถ้าข้ามวันแล้ว (เปิดหน้าค้างไว้ข้ามเที่ยงคืน) ให้โหลดหน้าใหม่ จะได้ไม่เห็นข้อมูลของเมื่อวาน
function checkNewDay() {
  if (new Date().toDateString() !== loadedDay) {
    window.location.reload();
    return true;
  }
  return false;
}

/* ---------- โหลดข้อมูล ---------- */
async function fetchTemplates() {
  compo.hisbox = await (await fetch("html/hisbox.html")).text();
  compo.hisbucketbox = await (await fetch("html/hisbucketbox.html")).text();

  const pay = await (await fetch("php/fetchpayment.php")).json();
  for (const key in pay) payment[key] = pay[key];
}

// คืนค่า true ถ้าข้อมูลเปลี่ยนจากครั้งก่อน
async function fetchToday() {
  const res = await fetch("php/fetchtodayhistory.php", { cache: "no-store" });
  const raw = await res.text();
  const data = JSON.parse(raw);
  if (data && data.status === "error") throw new Error(data.message);
  if (raw === lastRaw) return false;
  lastRaw = raw;

  const next = {};
  for (const key in data) {
    const r = data[key];
    next[key] = r;
    r.bill = JSON.parse(r.bill);
    r.detail = JSON.parse(r.detail);
    r.time = new Date(r.time.replace(" ", "T"));
  }
  his = next;
  return true;
}

/* ---------- สร้างการ์ด (ดัดแปลงจาก createall ใน his.js) ---------- */
function setOpen(card, key, open) {
  card.querySelector(".bottom").style.display = open ? "" : "none";
  card.querySelector("#more").style.display = open ? "none" : "";
  card.querySelector("#hide").style.display = open ? "" : "none";
  card.classList.toggle("open", open);
  open ? openKeys.add(key) : openKeys.delete(key);
}

function buildCard(key, record) {
  const temp = document.createElement("div");
  temp.className = "hitem";
  temp.innerHTML = compo.hisbox;
  temp.setAttribute("hid", key);

  // ดูอย่างเดียว: เอาปุ่มทำบิล/แก้ไขออก
  temp.querySelectorAll(".bottom button").forEach(b => b.remove());

  temp.querySelector("#date").innerHTML =
    record.time.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) + " น.";
  temp.querySelector("#name").textContent = record.name;

  // สถานะชำระ: แสดงอย่างเดียว ไม่ผูก click
  const acceptEl = temp.querySelector(".accept");
  if (record.accept == 0) {
    acceptEl.classList.add("noaccept");
    acceptEl.innerHTML = "ค้างชำระ";
  } else if (record.accept == 2) {
    acceptEl.classList.add("acceptafter");
    acceptEl.innerHTML = "เคยค้างชำระ";
  }

  temp.querySelector("#payment").textContent = payment[record.payment] ?? "-";
  temp.querySelector("#price").innerHTML = fmt(record.money);

  if (!record.cash) {
    const typeEl = temp.querySelector(".type");
    typeEl.classList.remove("cash");
    typeEl.classList.add("trans");
    typeEl.innerHTML = "ส่ง";
  }

  // รายการสินค้า
  let total = 0;
  const detailFragment = document.createDocumentFragment();
  for (const d of record.detail) {
    total += d.price * d.count;
    const a = document.createElement("div");
    a.innerHTML = compo.hisbucketbox;
    a.querySelector("#name").textContent = d.name;
    a.querySelector("#price").innerHTML = fmt(d.price) + " บาท";
    a.querySelector("#sumprice").innerHTML = fmt(d.price * d.count) + " บาท";
    a.querySelector("#count").textContent = "x" + d.count;
    detailFragment.append(a);
  }
  temp.querySelector("#productbox").append(detailFragment);

  temp.querySelector("#total").innerHTML = "รวม " + fmt(total) + " บาท";
  temp.querySelector("#sale").innerHTML = "ขาย " + fmt(record.money) + " บาท";
  temp.querySelector("#pay").innerHTML = "จ่าย " + fmt(record.pay) + " บาท";
  temp.querySelector("#charge").innerHTML = "ทอน " + fmt(record.pay - record.money) + " บาท";

  if (record.bill.type != -1 && record.bill.more) {
    const mai = temp.querySelector("#maihad");
    const box1 = document.createElement("h3");
    box1.innerHTML = "หมายเหตุ";
    const box2 = document.createElement("label");
    box2.textContent = record.bill.more;
    mai.append(box1, box2);
  }

  // เปิด/ปิดรายละเอียด: ปุ่มเดิม หรือแตะที่หัวการ์ด
  temp.querySelector(".top").addEventListener("click", () => {
    setOpen(temp, key, !openKeys.has(key));
  });
  setOpen(temp, key, openKeys.has(key));

  return temp;
}

function createall() {
  const sect = $("section.disp");
  const fragment = document.createDocumentFragment();
  const keys = Object.keys(his);
  for (let i = keys.length - 1; i >= 0; i--) { // ล่าสุดอยู่บน
    fragment.append(buildCard(keys[i], his[keys[i]]));
  }
  sect.innerHTML = "";
  sect.append(fragment);
  search();
}

/* ---------- ค้นหา + กรอง + รวมยอด (อิง search ใน his.js ตัดส่วนช่วงเวลาออก) ---------- */
function matchFilter(record) {
  for (const t of ["payment", "cash", "accept"]) {
    if (fil[t].length && !fil[t].some(v => v == record[t])) return false;
  }
  // หมายเหตุ
  if (fil.maihad.length) {
    if (record.bill.type != -1) {
      const hasMore = !!record.bill.more;
      for (const v of fil.maihad) {
        if ((v == 0 && hasMore) || (v == 1 && !hasMore)) return false;
      }
    } else if (fil.maihad.some(v => v != 0)) {
      return false;
    }
  }
  return true;
}

function matchSearch(record, str) {
  if (!str) return true;
  const parts = [record.name];
  if (record.bill.type != -1) parts.push(record.bill.name);
  for (const d of record.detail) parts.push(d.name);
  return parts.join(" ").toLowerCase().includes(str);
}

function search() {
  const srcEl = $(".src #src");
  const str = srcEl ? srcEl.value.trim().toLowerCase() : "";

  let sum = 0, unpaid = 0, count = 0, cash = 0, trans = 0;
  document.querySelectorAll("section.disp [hid]").forEach(el => {
    const record = his[el.getAttribute("hid")];
    const show = matchFilter(record) && matchSearch(record, str);
    el.style.display = show ? "" : "none";
    if (!show) return;
    count++;
    record.cash ? cash++ : trans++;
    if (record.accept == 1) sum += Number(record.money);
    else if (record.accept == 0) unpaid += Number(record.money);
  });

  const all = Object.keys(his).length;
  $("#total").textContent = fmt(sum);
  $("#noac").textContent = fmt(unpaid);
  $("#hcount").textContent = count;
  $("#hcountall").textContent = `จาก ${all} บิล`;
  $("#hcashtrans").textContent = `${cash} / ${trans}`;

  const empty = $("#hempty");
  if (all === 0) {
    empty.textContent = "วันนี้ยังไม่มีการขาย";
    empty.style.display = "";
  } else if (count === 0) {
    empty.textContent = "ไม่พบรายการที่ตรงกับเงื่อนไข";
    empty.style.display = "";
  } else {
    empty.style.display = "none";
  }

  const n = fil.payment.length + fil.cash.length + fil.accept.length + fil.maihad.length;
  const badge = $("#filbadge");
  badge.textContent = n;
  badge.style.display = n ? "" : "none";
}

/* ---------- รีเฟรช ---------- */
let refreshing = false;
async function refresh(manual = false) {
  if (refreshing || checkNewDay()) return;
  refreshing = true;
  const btn = $("#refresh");
  btn.classList.add("spin");
  try {
    const before = Object.keys(his).length;
    const changed = await fetchToday();
    if (changed) {
      createall();
      const added = Object.keys(his).length - before;
      if (added > 0) mtoast(`มีรายการใหม่ ${added} รายการ`);
      else if (manual) mtoast("อัปเดตข้อมูลแล้ว");
    } else if (manual) {
      mtoast("ข้อมูลเป็นปัจจุบันแล้ว");
    }
    $("#hupdated").textContent = "อัปเดตล่าสุด " + new Date().toLocaleTimeString("th-TH") + " น.";
  } catch (err) {
    if (manual) mtoast("โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่", true, 3000);
  } finally {
    refreshing = false;
    btn.classList.remove("spin");
  }
}

/* ---------- ตัวกรอง (popup เดิมจาก html/hisfilter.html) ---------- */
async function setupFilter() {
  const filpop = await waitFor("#filterpop");

  for (const p in payment) {
    const box = document.createElement("button");
    box.classList.add("catbutton");
    box.setAttribute("fid", p);
    box.textContent = payment[p];
    filpop.querySelector("#payment").append(box);
  }

  for (const t of ["payment", "cash", "accept", "maihad"]) {
    filpop.querySelectorAll(`#${t} button`).forEach(bt => {
      bt.addEventListener("click", () => {
        const v = parseInt(bt.getAttribute("fid"));
        if (bt.classList.contains("selected")) {
          bt.classList.remove("selected");
          const i = fil[t].indexOf(v);
          if (i > -1) fil[t].splice(i, 1);
        } else {
          bt.classList.add("selected");
          fil[t].push(v);
        }
        search();
      });
    });
  }

  filpop.querySelector(".cancel").addEventListener("click", () => {
    filpop.querySelectorAll(".catbutton.selected").forEach(bt => bt.click());
  });
  filpop.addEventListener("click", e => {
    if (e.target === filpop) filpop.style.display = "none";
  });
  $("#filter").addEventListener("click", () => filpop.style.display = "");
}

/* ---------- ปุ่ม Back ของ Android: ปิด popup ก่อนออกจากหน้า ---------- */
function pushGuard() {
  history.pushState({ mobileGuard: true }, "");
}
window.addEventListener("popstate", () => {
  const filpop = $("#filterpop");
  const navpop = $(".navpop");
  if (filpop && filpop.style.display !== "none") {
    filpop.style.display = "none";
  } else if (navpop && navpop.style.display !== "none") {
    navpop.style.display = "none";
  } else {
    history.back(); // ไม่มี popup ค้าง ออกจากหน้าได้ตามปกติ
    return;
  }
  pushGuard();
});

/* ---------- เริ่มทำงาน ---------- */
async function main() {
  $("#hdate").textContent = new Date().toLocaleDateString("th-TH", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });

  loadding();
  try {
    await fetchTemplates();
    await fetchToday();
    createall();
    $("#hupdated").textContent = "อัปเดตล่าสุด " + new Date().toLocaleTimeString("th-TH") + " น.";
  } catch (err) {
    mtoast("โหลดข้อมูลไม่สำเร็จ กรุณารีเฟรช", true, 4000);
  }
  exloadding();

  await setupFilter().catch(() => {});

  const srcEl = await waitFor(".src #src").catch(() => null);
  if (srcEl) {
    srcEl.setAttribute("placeholder", "ค้นหาชื่อลูกค้า / สินค้า...");
    srcEl.addEventListener("input", search);
  }

  $("#refresh").addEventListener("click", () => refresh(true));

  // รีเฟรชอัตโนมัติขณะเปิดหน้าจออยู่
  setInterval(() => {
    if (document.visibilityState === "visible") refresh();
  }, REFRESH_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refresh();
  });

  // ถึงเที่ยงคืนให้โหลดหน้าใหม่ (เริ่มวันใหม่)
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2);
  setTimeout(() => window.location.reload(), midnight - now);

  pushGuard();
}
main();
