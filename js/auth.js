// ตรวจการล็อกอินก่อนแสดงหน้าเว็บ (ต้องใส่เป็น script แรกใน <head>)
(function () {
  const page = location.pathname.split("/").pop();
  const loginUrl = "login.php" + (page ? "?next=" + encodeURIComponent(page) : "");
  const goLogin = () => location.replace(loginUrl);

  // ซ่อนหน้าไว้จนกว่าจะตรวจเสร็จ
  document.documentElement.style.visibility = "hidden";

  // ถ้าคำขอใดตอบ 401 (เช่น เลยเที่ยงคืนขณะเปิดหน้าค้างไว้) ให้กลับไปหน้า login
  const _fetch = window.fetch.bind(window);
  window.fetch = async function (...args) {
    const res = await _fetch(...args);
    if (res.status === 401) goLogin();
    return res;
  };

  _fetch("php/checkauth.php", { cache: "no-store" })
    .then(res => res.json())
    .then(data => {
      if (data && data.ok) document.documentElement.style.visibility = "";
      else goLogin();
    })
    .catch(() => {
      // เชื่อมต่อเซิร์ฟเวอร์ไม่ได้: แสดงหน้าไว้ (ข้อมูลยังถูกป้องกันฝั่ง server)
      document.documentElement.style.visibility = "";
    });
})();
