const his = {};
const payment = {};
const timefil ={};
const compo ={

};

async function fetchall() {
    await fetch("html/table.html")
    .then(res => res.text())
    .then(data => compo["table"] = data);
    await fetch("php/fetchhistory.php")
    .then(res => res.json())
    .then(data => {
      for(const key in data){
        his[key] = data[key];
        his[key].bill=JSON.parse(data[key].bill);
        his[key].detail=JSON.parse(data[key].detail);
        his[key].time  = new Date(data[key].time.replace(" ", "T"));
      }
      console.log(data);
    });

    await fetch("php/fetchpayment.php")
    .then(res => res.json())
    .then(data => {
      for(const key in data){
        payment[key] = data[key];
      }
      //console.log(payment);
    });
}

function parseLocalDate(dateStr) {
  const parts = dateStr.split("-"); // ["2025", "02", "01"]
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // month เริ่ม 0
  const day = parseInt(parts[2], 10);
  return new Date(year, month, day); // เวลา 00:00 local
}


function formatThaiDate(date) {
  const monthNames = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  const d = new Date(date);
  const day = d.getDate();
  const month = monthNames[d.getMonth()];
  const year = d.getFullYear() + 543; // ปรับเป็น พ.ศ.

  return `${day} ${month} ${year}`;
}

function getAllDaysInThatMonth(year, month) {
  const days = [];
  const date = new Date(year, month, 1); // วันที่ 1 ของเดือน

  while (date.getMonth() === month) {
    days.push(new Date(date)); // เก็บสำเนา
    date.setDate(date.getDate() + 1);
  }

  return days;
}


function getShortThaiYear(date) {
  const d = new Date(date);
  const yearBE = d.getFullYear() + 543; // แปลงเป็น พ.ศ.
  return String(yearBE).slice(-2); // เอา 2 หลักท้าย
}

const dayboxevent = (e)=>{
  value = e.target.value;
  timefil.start = parseLocalDate(value);
  timefil.end = new Date(timefil.start); 
  timefil.end.setDate(timefil.end.getDate() + 1);
  createa4();
  console.log(timefil);
}

function updatetimebox(){
  
  const month = document.querySelector("#month").value;
  const year = document.querySelector("#year").value;
  const daybox = document.querySelector("#day");
  daybox.style.display = "";
  daybox.innerHTML = "";
  
    const days = getAllDaysInThatMonth(parseInt(year)+2500-543,parseInt(month)-1);
    for(let i =0;i<days.length;i++){
      const a= document.createElement("option");
      a.value=days[i].toLocaleDateString('sv');
      a.innerHTML = formatThaiDate(days[i]);
      daybox.append(a);
      
    }
    daybox.addEventListener('change',dayboxevent);

    daybox.value=days[0].toLocaleDateString('sv');
    daybox.dispatchEvent(new Event('change'));
}

function src(){
    const res ={};
    for(const key in his){
        let target = his[key].time;
        if (target >= timefil.start && target <= timefil.end) {
          res[key] = his[key];
        } 
    }
    return res;
}

function createa4(){
    const val = src();
    console.log(val);
    const disp = document.querySelector(".disp")
    disp.innerHTML="";
    let a4 = document.createElement("div");
    a4.classList.add("a4-page");
    disp.append(a4);
    //วันที่
    const head = document.createElement("h3");
    const date = new Date(document.querySelector("#day").value);
    const thaiDate = date.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    head.innerHTML = thaiDate;
    a4.append(head);
    //table
    a4.innerHTML+=compo["table"];

    //add table
    let tbody = a4.querySelector('tbody');
    let total = 0;
    let totalno = 0;
    let totalpay = {};
    for(key in val){
      const data = val[key];
      if(data.accept==1){
        total+=data.money;
        if(isNaN(totalpay[data.payment]))totalpay[data.payment]=0;
        totalpay[data.payment]+=data.money;
      }else if(data.accept==2){
        totalno+=data.money;
      }
      tbody.insertAdjacentHTML('beforeend', `
            <tr style="color:${data.accept==0?"red":data.accept==2?"purple":"black"};">
                <td>${data.time.toLocaleTimeString('th-TH', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })
                  }</td>
                <td id="amount-${key}"></td>
                <td id="product-${key}"></td>
                <td id="price-${key}"></td>
                <td id="sumprice-${key}"></td>
                <td id="sale-${key}">${data.money}</td>
                <td>
                  <div>${escapeHTML(payment[data.payment])}</div>
                  <div>${data.bill.type != -1?escapeHTML(data.bill.name):""}</div>
                  <div>${data.bill.type != -1?escapeHTML(data.bill.more):""}</div>
                </td>
            </tr>
        `);
      let s=0;
      data.detail.forEach(element => {
        let div = document.createElement("div");
        div.textContent=element.count;
        div.textContent+=" "+element.unit;
        tbody.querySelector(`#amount-${key}`).append(div);

        div = document.createElement("div");
        div.textContent=element.name;
        
        tbody.querySelector(`#product-${key}`).append(div);

        div = document.createElement("div");
        div.innerHTML=element.price;
        tbody.querySelector(`#price-${key}`).append(div);

        div = document.createElement("div");
        div.innerHTML=element.count*element.price;
        tbody.querySelector(`#sumprice-${key}`).append(div);
        s+=element.count*element.price;

      });
      if(data.money != s){
        tbody.querySelector(`#sale-${key}`).innerHTML = `<div>${s}</div style="text-align:center;"><div>|</div><div style="color:darkred;">${data.money}</div>`;
      }

      const tr = tbody.querySelector(`#amount-${key}`).parentElement;
      if (a4.scrollHeight > a4.clientHeight) {
          // เอาแถวล่าสุดออก
          tbody.removeChild(tr);

          // สร้างหน้าใหม่
          a4 = document.createElement("div");
          a4.classList.add("a4-page");
          disp.append(a4);

          //table
          a4.innerHTML+=compo["table"];
          tbody = a4.querySelector('tbody');

          // ย้ายแถวไปหน้าใหม่
          tbody.append(tr);
      }
    }

    //sumation
    let summa = document.createElement("div");
    summa.classList.add("sumation");
    let div = document.createElement("div");
    summa.append(div);
    let inner = document.createElement("div");
    inner.innerHTML="รวม "+total+" บาท";
    div.append(inner);

    inner = document.createElement("div");
    inner.innerHTML="ค้างชำระ "+totalno+" บาท";
    div.append(inner);
    
    div = document.createElement("div");
    summa.append(div);
    for(key in totalpay){
      inner = document.createElement("div");
      inner.textContent=payment[key]+"รวม "+totalpay[key]+" บาท";
      div.append(inner);
    }
    a4.append(summa);
    if (a4.scrollHeight > a4.clientHeight) {
       // เอาแถวล่าสุดออก
       a4.removeChild(summa);

       // สร้างหน้าใหม่
       a4 = document.createElement("div");
       a4.classList.add("a4-page");
       disp.append(a4);

       //add
       a4.append(summa);
    }
}

const main = async ()=>{
    await fetchall();
    console.log(his);

    const now = new Date();
    document.querySelector("#month").value=now.getMonth()+1;
    const keys = Object.keys(his);
    const yearbox = document.querySelector("#year");
    for (let y = parseInt(getShortThaiYear(his[keys[keys.length-1]].time)); y >=parseInt(getShortThaiYear(his[keys[0]].time)) ; y--) {
      const a= document.createElement("option");
      a.value=y;
      a.innerHTML = y;
      yearbox.append(a);
      if(y==parseInt(getShortThaiYear(his[keys[0]].time))){
        yearbox.value = y;
      }
    }
    updatetimebox();
    document.querySelector("#month").addEventListener("change",e=>{
      updatetimebox();
    });
    document.querySelector("#year").addEventListener("change",e=>{
      updatetimebox();
    });
    createa4();
    document.querySelector(".submit").addEventListener("click",e=>{
      const body = document.querySelector("body");
      [...document.querySelectorAll(".a4-page")].forEach(e=>{
        body.append(e);
      });
      window.print();
    });
};
main();