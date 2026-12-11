// แปลงข้อความให้ปลอดภัยก่อนใส่ลงใน HTML (กันการฝังสคริปต์ผ่านชื่อสินค้า/ชื่อลูกค้า/หมายเหตุ)
// ถ้าใส่เป็นข้อความล้วน ให้ใช้ .textContent แทน .innerHTML
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
window.escapeHTML = escapeHTML;

//include element
document.querySelectorAll("[data-include]").forEach(async el => {
    await fetch(el.getAttribute("data-include"))
      .then(res => res.text())
      .then(data =>{
        el.innerHTML = data});
        el = el.firstElementChild;
        if(el.classList[1]=="navpop"){
          document.querySelector('.navpop').addEventListener("click",e=>{
            if(e.target.classList[1]=='navpop')document.querySelector('.navpop').style.display='none';
          });
        }
});

document.querySelector(".nav").addEventListener("click",e=>{
    document.querySelector(".navpop").style.display="";
});


document.querySelectorAll('.subbox').forEach(box => {
  box.addEventListener('wheel', function(e) {
    if (e.deltaY !== 0) {         
      e.preventDefault();         
      box.scrollLeft += e.deltaY; 
    }
  });
});




