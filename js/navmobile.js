// เมนู popup สำหรับหน้ามือถือ (html/navmobile.html) ใช้ร่วมกันใน salermobile.html และ historymobile.html
// ใช้ event delegation เพราะเมนูถูกโหลดผ่าน data-include แบบ async (js/all.js)
// หน้าใดต้องการถามยืนยันก่อนออก ให้กำหนด window.mnavBeforeLeave = (go, leave) => { ...; return false เพื่อหยุดไว้ก่อน }
document.addEventListener("click", e => {
  const pop = document.querySelector(".navpop");
  if (!pop || pop.style.display === "none") return;

  // ปุ่มปิด หรือแตะพื้นหลังรอบกล่อง
  if (e.target === pop || e.target.closest(".mnavclose")) {
    pop.style.display = "none";
    return;
  }

  const bt = e.target.closest(".navpop .navbt[data-href]");
  if (!bt) return;

  const go = bt.dataset.go;
  if (go === document.body.dataset.page) {
    pop.style.display = "none"; // อยู่หน้านี้อยู่แล้ว
    return;
  }

  const leave = () => { window.location.href = bt.dataset.href; };
  if (typeof window.mnavBeforeLeave === "function" && window.mnavBeforeLeave(go, leave) === false) {
    pop.style.display = "none";
    return;
  }
  leave();
});
