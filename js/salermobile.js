// ฟังก์ชันเสริมสำหรับหน้าขายบนมือถือ (salermobile.html)
// logic การขายทั้งหมดมาจาก js/saler.js — ไฟล์นี้ห่อ (wrap) ฟังก์ชันเดิมเพื่อเพิ่มสิ่งที่จำเป็นบนมือถือเท่านั้น

const mobile = {
  cartbar: document.querySelector("#cartbar"),
  panel: document.querySelector("#cartpanel"),
  toastEl: document.querySelector("#mtoast"),
  saving: document.querySelector("#msaving"),
  toastTimer: null,
};

/* ---------- ข้อความแจ้งเตือนสั้น ---------- */
function mtoast(text, warn = false, ms = 1600) {
  const t = mobile.toastEl;
  t.textContent = text;
  t.classList.toggle("warn", warn);
  t.classList.add("show");
  clearTimeout(mobile.toastTimer);
  mobile.toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}

function mvibrate(ms = 30) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

function bucketKeys() {
  return Object.keys(bucket);
}

/* ---------- เปิด/ปิดตะกร้า ---------- */
function openCart() {
  mobile.panel.classList.add("open");
  document.body.classList.add("lock");
  mobile.panel.scrollTop = 0;
}

function closeCart() {
  mobile.panel.classList.remove("open");
  document.body.classList.remove("lock");
}

/* ---------- แถบตะกร้าล่างจอ ---------- */
function updateCartBar() {
  const keys = bucketKeys();
  let total = 0;
  keys.forEach(k => total += product[k].price * bucket[k].count);
  const bar = mobile.cartbar;
  bar.classList.toggle("empty", keys.length === 0);
  bar.querySelector("#mcount").textContent =
    keys.length === 0 ? "ตะกร้าว่าง" : `ตะกร้า ${keys.length} รายการ`;
  bar.querySelector("#mtotal").textContent =
    keys.length === 0 ? "" : `${total.toLocaleString("th-TH")} บาท`;
}

/* ---------- ปุ่ม − จำนวน + ในแต่ละแถวของตะกร้า ---------- */
function addQtyControls() {
  [...document.querySelector("section").children].forEach(row => {
    const id = parseInt(row.id);
    if (!bucket[id]) return;

    const qty = document.createElement("div");
    qty.className = "mqty";
    qty.innerHTML = `
      <button type="button" class="mminus" aria-label="ลดจำนวน">−</button>
      <input class="mnum" type="number" inputmode="decimal" min="0">
      <button type="button" class="mplus" aria-label="เพิ่มจำนวน">+</button>
      <span class="munit"></span>`;
    qty.querySelector(".mnum").value = bucket[id].count;
    qty.querySelector(".munit").textContent = `${product[id].unit} · ${product[id].price} บาท/${product[id].unit}`;
    row.append(qty);

    // กันไม่ให้การกดในส่วนนี้ไปเปิด popup แก้จำนวนของแถว (listener เดิมผูกที่ row)
    qty.addEventListener("click", e => e.stopPropagation());

    qty.querySelector(".mplus").addEventListener("click", () => {
      bucket[id].count = parseFloat(bucket[id].count) + 1;
      mvibrate();
      createbucket();
    });
    qty.querySelector(".mminus").addEventListener("click", () => {
      const next = parseFloat(bucket[id].count) - 1;
      mvibrate();
      if (next <= 0) {
        createdel(id); // ใช้ popup ยืนยันการลบเดิม
        return;
      }
      bucket[id].count = next;
      createbucket();
    });
    qty.querySelector(".mnum").addEventListener("change", e => {
      const v = parseFloat(e.target.value);
      if (!(v > 0)) {
        e.target.value = bucket[id].count;
        createdel(id);
        return;
      }
      bucket[id].count = v;
      createbucket();
    });
  });
}

/* ---------- ห่อฟังก์ชันเดิมจาก saler.js ---------- */
const _createbucket = createbucket;
createbucket = function () {
  _createbucket();
  addQtyControls();
  updateCartBar();
  // คงสถานะช่องรับเงินเมื่อไม่ใช่เงินสด (createbucket เดิมเขียนค่า cash-sale ทับ)
  if (document.querySelector("#cash-sale").disabled) {
    document.querySelector("#charge").innerHTML = 0;
  }
};

const _createchagepopup = createchagepopup;
createchagepopup = function (id) {
  _createchagepopup(id);
  const input = document.querySelector("body > .popup:last-of-type input");
  if (input) {
    input.setAttribute("inputmode", "decimal");
    input.addEventListener("focus", () => input.select());
  }
};

function telInputs() {
  const pop = document.querySelector("body > .popup:last-of-type");
  if (!pop) return;
  const tel = pop.querySelector("#tel");
  if (tel) { tel.type = "tel"; tel.setAttribute("inputmode", "tel"); }
}
const _createcashbillpopup = createcashbillpopup;
createcashbillpopup = function () { _createcashbillpopup(); telInputs(); };
const _createtransportbillpopup = createtransportbillpopup;
createtransportbillpopup = function () { _createtransportbillpopup(); telInputs(); };

// บันทึกการขาย: แสดงหน้ากำลังบันทึก และจำไว้เพื่อแจ้ง "บันทึกเรียบร้อย" หลังหน้าโหลดใหม่
// (savetohis เดิมจะ reload หน้าเองเมื่อบันทึกสำเร็จ ถ้าไม่ reload ภายในเวลาที่กำหนดถือว่าผิดพลาด)
const _savetohis = savetohis;
savetohis = async function () {
  mobile.saving.style.display = "flex";
  sessionStorage.setItem("mobileSaved", "1");
  await _savetohis();
  setTimeout(() => {
    sessionStorage.removeItem("mobileSaved");
    mobile.saving.style.display = "none";
    mtoast("บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง", true, 4000);
  }, 5000);
};

// ยืนยันการขาย (ไม่มีใบเสร็จ): เหมือนของเดิม แต่รอให้บันทึกเสร็จก่อน ไม่เปลี่ยนหน้าทันที
confirmpopup = async function () {
  let temp = document.createElement("div");
  temp.innerHTML = compo["delpopup"];
  temp = temp.firstElementChild;
  document.querySelector("body").append(temp);
  let total = 0;
  bucketKeys().forEach(k => total += product[k].price * bucket[k].count);
  temp.querySelector("h2").innerHTML =
    `ยืนยันการขาย<br>${bucketKeys().length} รายการ<br>ราคา ${document.querySelector("#real-sale").value} บาท`;
  temp.querySelector(".submit").innerHTML = "ขาย";
  temp.querySelector(".cancel").addEventListener("click", () => temp.remove());
  temp.querySelector(".submit").addEventListener("click", async () => {
    temp.remove();
    await savetohis();
  });
};

/* ---------- popup ยืนยันทั่วไป (ใช้ template delpopup เดิม) ---------- */
function mconfirm(html, yesText, onYes) {
  let temp = document.createElement("div");
  temp.innerHTML = compo["delpopup"];
  temp = temp.firstElementChild;
  document.querySelector("body").append(temp);
  temp.querySelector("h2").innerHTML = html;
  temp.querySelector(".submit").innerHTML = yesText;
  temp.querySelector(".cancel").addEventListener("click", () => temp.remove());
  temp.querySelector(".submit").addEventListener("click", () => {
    temp.remove();
    onYes();
  });
}

/* ---------- ปุ่ม Back ของ Android: ปิด popup / ตะกร้า แทนการออกจากหน้า ---------- */
function pushGuard() {
  history.pushState({ mobileGuard: true }, "");
}

window.addEventListener("popstate", () => {
  const pops = [...document.querySelectorAll("body > .popup")];
  const dynamicPop = pops[pops.length - 1];
  const catpop = document.querySelector(".catpop");
  const navpop = document.querySelector(".navpop");

  if (dynamicPop) {
    const c = dynamicPop.querySelector(".cancel");
    c ? c.click() : dynamicPop.remove();
  } else if (catpop && catpop.style.display !== "none") {
    catpop.style.display = "none";
  } else if (navpop && navpop.style.display !== "none") {
    navpop.style.display = "none";
  } else if (mobile.panel.classList.contains("open")) {
    closeCart();
  } else if (bucketKeys().length === 0) {
    history.back(); // ไม่มีอะไรค้าง ออกจากหน้าได้ตามปกติ
    return;
  } else {
    mtoast("ยังมีสินค้าในตะกร้า กด \"ล้างตะกร้า\" ก่อนออก", true, 2500);
  }
  pushGuard();
});

/* ---------- ผูกเหตุการณ์ ---------- */
mobile.cartbar.addEventListener("click", () => {
  if (bucketKeys().length === 0) {
    mtoast("ยังไม่มีสินค้าในตะกร้า แตะรูปสินค้าเพื่อเพิ่ม", true);
    return;
  }
  openCart();
});
document.querySelector("#mback").addEventListener("click", closeCart);

// แตะการ์ดสินค้า: listener เดิมเพิ่มสินค้าเข้าตะกร้าแล้ว ตรงนี้แค่แจ้งให้ผู้ใช้รู้
document.querySelector(".gbox").addEventListener("click", e => {
  const wrap = e.target.closest(".gbox > div");
  if (!wrap) return;
  const id = parseInt(wrap.id);
  if (!bucket[id]) return;
  mvibrate();
  mtoast(`เพิ่ม ${product[id].name} แล้ว (${bucket[id].count} ${product[id].unit})`);
  const card = wrap.querySelector(".card");
  card.classList.remove("mflash");
  void card.offsetWidth;
  card.classList.add("mflash");
  mobile.cartbar.classList.remove("bump");
  void mobile.cartbar.offsetWidth;
  mobile.cartbar.classList.add("bump");
});

// กันการกด "ขาย" ตอนตะกร้าว่าง (capture เพื่อให้ทำงานก่อน listener ของ saler.js)
document.querySelector(".cartpanel .submit").addEventListener("click", e => {
  if (bucketKeys().length === 0) {
    e.stopImmediatePropagation();
    mtoast("ยังไม่มีสินค้าในตะกร้า", true);
  }
}, true);

document.querySelector("#mclear").addEventListener("click", () => {
  if (bucketKeys().length === 0) {
    window.location.reload();
    return;
  }
  mconfirm("ต้องการล้างตะกร้า<br>และเริ่มขายใหม่ใช่หรือไม่", "ล้างตะกร้า", () => window.location.reload());
});

// หลังโหลดหน้าใหม่จากการขายสำเร็จ
if (sessionStorage.getItem("mobileSaved")) {
  sessionStorage.removeItem("mobileSaved");
  setTimeout(() => mtoast("บันทึกการขายเรียบร้อยแล้ว ✓", false, 3000), 300);
}

updateCartBar();
pushGuard();

/* ---------- เมนู popup: ถามก่อนออกจากหน้าเมื่อยังมีสินค้าในตะกร้า (ใช้กับ js/navmobile.js) ---------- */
window.mnavBeforeLeave = (go, leave) => {
  if (bucketKeys().length === 0) return true;
  mconfirm(`ยังมีสินค้าในตะกร้า ${bucketKeys().length} รายการ<br>ออกจากหน้านี้ตะกร้าจะถูกล้าง<br>ต้องการออกใช่หรือไม่`, "ออก", leave);
  return false;
};
