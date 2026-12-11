const payment = {

}
const compo ={

};

let his = {

};

let alltime = [

];
let timefil = {
  start:new Date(),
  end:new Date()
};
let fil={
  payment:[],
  cash:[],
  accept:[],
  maihad:[]
};

const loadding = ()=>{document.querySelector(".download-container").style.display="flex";console.log(1);}
const exloadding = ()=>document.querySelector(".download-container").style.display="none";
window.printhis = (key) => console.log(his[key]);

async function fetchall() {

    await fetch("html/hisbox.html")
    .then(res => res.text())
    .then(data => compo["hisbox"] = data);
    await fetch("html/hisbucketbox.html")
    .then(res => res.text())
    .then(data => compo["hisbucketbox"] = data);

    await fetch("php/fetchhistory.php")
    .then(res => res.json())
    .then(data => {
      for(const key in data){
        his[key] = data[key];
        his[key].bill=JSON.parse(data[key].bill);
        his[key].detail=JSON.parse(data[key].detail);
        his[key].time  = new Date(data[key].time.replace(" ", "T"));
      }
      //console.log(data);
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

function getAllDaysInThatMonth(year, month) {
  const days = [];
  const date = new Date(year, month, 1); // วันที่ 1 ของเดือน

  while (date.getMonth() === month) {
    days.push(new Date(date)); // เก็บสำเนา
    date.setDate(date.getDate() + 1);
  }

  return days;
}

function getAllWeekInThatMonth(year, month) {
  const days = [];
  const date = new Date(year, month, 1); 
  date.setDate(date.getDate()-date.getDay());
  days.push(new Date(date));
  date.setDate(date.getDate() + 7);

  while (date.getMonth() === month) {
    days.push(new Date(date)); // เก็บสำเนา
    date.setDate(date.getDate() + 7);
  }
  return days;
}

function parseLocalDate(dateStr) {
  const parts = dateStr.split("-"); // ["2025", "02", "01"]
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // month เริ่ม 0
  const day = parseInt(parts[2], 10);
  return new Date(year, month, day); // เวลา 00:00 local
}

const dayboxevent = (e)=>{
  value = e.target.value;
  timefil.start = parseLocalDate(value);
  timefil.end = new Date(timefil.start); 
  timefil.end.setDate(timefil.end.getDate() + 1);
  //console.log(timefil);
  search();
}

const search = () => {
  // สร้าง map เก็บ element ไว้ครั้งเดียว ไม่ query ซ้ำ
  const elMap = new Map();
  document.querySelectorAll('[hid]').forEach(el => {
    elMap.set(el.getAttribute('hid'), el);
  });

  const timeopVal = document.querySelector("#timeop").value;
  const searchStr = document.querySelector(".src #src").value;

  // reset
  for (const key in his) {
    elMap.get(key).style.display = "";
  }

  // time filter
  if (timeopVal != "4") {
    for (const key in his) {
      const target = his[key].time;
      const el = elMap.get(key);
      el.style.display = (target >= timefil.start && target <= timefil.end) ? "" : "none";
    }
  }

  // fil
  for (const key in his) {
    const target = his[key];
    const el = elMap.get(key);

    for (const t in fil) {
      if (el.style.display != "") break;

      // หมายเหตุ
      if (t == "maihad") {
        if (target.bill.type != -1) {
          for (let i = 0; i < fil[t].length; i++) {
            if ((fil[t][i] == 0 && target.bill.more != "") ||
                (fil[t][i] == 1 && target.bill.more == "")) {
              el.style.display = "none";
            }
          }
        } else {
          for (let i = 0; i < fil[t].length; i++) {
            if (fil[t][i] != 0) {
              el.style.display = "none";
            }
          }
        }
        continue;
      }

      let c = -1;
      for (let i = 0; i < fil[t].length; i++) {
        c = 0;
        if (fil[t][i] == target[t]) {
          c = 1;
          break;
        }
      }
      if (c == 0) {
        el.style.display = "none";
      }
    }

    // ค้นหา
    if (el.style.display == "" && his[key].bill.type != -1) {
      if (searchStr != "" && !his[key].bill.name.includes(searchStr)) {
        el.style.display = "none";
      }
    } else if (his[key].bill.type == -1) {
      if (searchStr != "") {
        el.style.display = "none";
      }
    }
  }

  // sum
  let sum = 0, s = 0;
  for (const key in his) {
    if (elMap.get(key).style.display == "") {
      if (his[key].accept == 0) {
        s += his[key].money;
      } else if (his[key].accept == 1) {
        sum += his[key].money;
      }
    }
  }
  document.querySelector("#total").innerHTML = "รวม " + sum + " บาท";
  document.querySelector("#noac").innerHTML = "ค้างชำระ " + s + " บาท";
};

const weekboxevent = (e)=>{
  value = e.target.value;
  timefil.start = parseLocalDate(value);
  timefil.end = new Date(timefil.start); 
  timefil.end.setDate(timefil.end.getDate() + 7);
  //console.log(timefil);
  search();
}



const createdaybox = ()=>{
  
  const type = document.querySelector("#timeop").value;
  const month = document.querySelector("#month").value;
  const year = document.querySelector("#year").value;
  const daybox = document.querySelector("#day");
  removedaybox();
  daybox.style.display = "";
  daybox.innerHTML = "";
  if(type =="0"){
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
  }else{
    const days = getAllWeekInThatMonth(parseInt(year)+2500-543,parseInt(month)-1);
    for(let i =0;i<days.length;i++){
      const a= document.createElement("option");
      a.value=days[i].toLocaleDateString('sv');
      a.innerHTML = formatThaiDate(days[i]);
      daybox.append(a);
      
    }
    daybox.addEventListener('change',weekboxevent);

    daybox.value=days[0].toLocaleDateString('sv');
    daybox.dispatchEvent(new Event('change'));
  }
};
const removedaybox = ()=>{
  document.querySelector("#day").removeEventListener("change",dayboxevent);
  document.querySelector("#day").style.display="none";
}

function getDaysUntilToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0 = มกราคม
  const days = [];

  const date = new Date(year, month, 1); // วันที่ 1 ของเดือน

  while (date <= today) {
    days.push(new Date(date)); // เก็บสำเนา
    date.setDate(date.getDate() + 1);
  }
  alltime = days;
}
function getShortThaiYear(date) {
  const d = new Date(date);
  const yearBE = d.getFullYear() + 543; // แปลงเป็น พ.ศ.
  return String(yearBE).slice(-2); // เอา 2 หลักท้าย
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




function changetimebox(){
      const type = document.querySelector("#timeop").value;
      document.querySelector("#month").style.display = "";
      document.querySelector("#year").style.display = "";
      if(type=="0"||type=="1"){
        createdaybox();
      }else{
        removedaybox();
      }
      if(type=="2"){
        timefil.start = new Date(parseInt(document.querySelector("#year").value)+2000-43,parseInt(document.querySelector("#month").value)-1,1);
        timefil.end = new Date(parseInt(document.querySelector("#year").value)+2000-43,parseInt(document.querySelector("#month").value),1);
        //console.log(timefil);
      }else if(type=="3"){
        document.querySelector("#month").style.display = "none";
        timefil.start = new Date(parseInt(document.querySelector("#year").value)+2500-543,0,1);
        timefil.end = new Date(parseInt(document.querySelector("#year").value)+2500-543+1,0,1);
        //console.log(timefil);
      }else if(type=="4"){
        document.querySelector("#month").style.display = "none";
        document.querySelector("#year").style.display = "none";
        timefil.start = new Date(parseInt(document.querySelector("#year").value)+2500-543,0,1);
        timefil.end = new Date(parseInt(document.querySelector("#year").value)+2500-543+1,0,1);
      }

      search();
}
async function updatehis(key,val) {
  //console.log (val);
  let form = new FormData();
  
  if(val==2){
    form.append("name",his[key].name);
    form.append("detail",JSON.stringify(his[key].detail));
    form.append("payment",his[key].payment);
    form.append("bill",JSON.stringify(his[key].bill));
    form.append("accept",1);
    form.append("money",his[key].money);
    form.append("cash",his[key].cash);
    const res = await fetch("php/addhistory.php",{method:'POST',body:form});
    const data = await res.text();
    alert("Response: 1"+data);
    //window.location.reload();
  }
  form = new FormData();
  form.append("id",key);
  form.append("accept",val);
  const res = await fetch("php/edithistory.php",{method:'POST',body:form});
      const data = await res.text();
      alert("Response: 2"+data);
    window.location.reload();
}

async function confirmpopup(key){
  let temp=document.createElement('div');
  temp.innerHTML = `<div class="popup" style="position: fixed;z-index: 1; background-color: rgba(0, 0, 0, 0.505);width: 100%;height: 100%;">
    <div class="box" style="">
        <header><h2>คุณต้องการลบใช่หรือไม่</h2></header>
        
        <div style="width: 100%;height: 100%;display: flex;gap:10px;justify-content: space-between;margin-top: 30px;"><button style="width:50%;" class="cancel">ยกเลิก</button><button style="width: 50%;" class="submit">บันทึก</button></div>
    </div>
</div>`;
  temp = temp.firstElementChild;
  //console.log(temp);
  let val;
  
  document.querySelector("body").append(temp);
  
  if(his[key].accept==0){
    temp.querySelector("h2").innerHTML = `ชำระแล้วใช่หรือไม่`;val=2;
  }else{
    temp.querySelector("h2").innerHTML = `ค้างชำระใช่หรือไม่`;val=0;
  }
  temp.querySelector(".cancel").addEventListener('click',e=>{
    temp.remove();
  });
  temp.querySelector(".submit").addEventListener('click',async e=>{
    await updatehis(key,val);
    window.location.href = "";
  });
}

function createall(his){
  const sect = document.querySelector("section");
  const fragment = document.createDocumentFragment(); // append ทีเดียวตอนจบ
  let totalp = 0;
  let totalna = 0;
  const keys = Object.keys(his); // เร็วกว่า for...in + push

  for(let i = keys.length - 1; i >= 0; i--){
    const key = keys[i];
    const record = his[key]; // cache ไว้ ไม่ต้อง his[key] ซ้ำๆ

    const temp = document.createElement('div');
    temp.innerHTML = compo["hisbox"];
    temp.style.marginBottom = "20px";
    temp.setAttribute("hid", key);

    // cache querySelector ที่ใช้ซ้ำ
    const dateEl = temp.querySelector("#date");
    const acceptEl = temp.querySelector(".accept");
    const moreBtn = temp.querySelector("#more");
    const hideBtn = temp.querySelector("#hide");
    const bottomEl = temp.querySelector(".bottom");
    const productbox = temp.querySelector("#productbox");

    const dateStr = record.time.toLocaleDateString('th-TH', { day:'numeric', month:'numeric' })
                      + "/" + (record.time.getFullYear() + 543);
    dateEl.innerHTML = dateStr;
    temp.querySelector("#name").textContent = record.name;

    if(record.accept == 0){
      acceptEl.classList.add("noaccept");
      acceptEl.innerHTML = "ค้างชำระ";
      totalna += record.money;
    } else if(record.accept == 2){
      acceptEl.classList.add("acceptafter");
      acceptEl.innerHTML = "เคยค้างชำระ";
    }
    acceptEl.addEventListener("click", () => confirmpopup(parseInt(key)));

    temp.querySelector("#payment").textContent = payment[record.payment];
    temp.querySelector("#price").innerHTML = record.money;

    if(!record.cash){
      const typeEl = temp.querySelector(".type");
      typeEl.classList.remove("cash");
      typeEl.classList.add("trans");
      typeEl.innerHTML = "ส่ง";
    }

    moreBtn.addEventListener('click', () => {
      bottomEl.style.display = "";
      moreBtn.style.display = "none";
      hideBtn.style.display = "";
    });
    hideBtn.addEventListener('click', () => {
      bottomEl.style.display = "none";
      moreBtn.style.display = "";
      hideBtn.style.display = "none";
    });

    // สร้างรายการสินค้าเป็น fragment ย่อยก่อน แล้วค่อย append รวดเดียว
    let total = 0;
    const detailFragment = document.createDocumentFragment();
    for(let k = 0; k < record.detail.length; k++){
      const d = record.detail[k];
      total += d.price * d.count;
      const a = document.createElement('div');
      a.innerHTML = compo["hisbucketbox"];
      a.style.marginBottom = "20px";
      a.querySelector("#name").textContent = d.name;
      a.querySelector("#price").innerHTML = d.price + " บาท";
      a.querySelector("#sumprice").innerHTML = (d.price * d.count) + " บาท";
      a.querySelector("#count").textContent = 'x' + d.count;
      detailFragment.append(a);
    }
    productbox.append(detailFragment);

    temp.querySelector("#total").innerHTML = "รวม " + total + " บาท";
    temp.querySelector("#sale").innerHTML = "ขาย " + record.money + " บาท";
    temp.querySelector("#pay").innerHTML = "จ่าย " + record.pay + " บาท";
    temp.querySelector("#charge").innerHTML = "ทอน " + (record.pay - record.money) + " บาท";
    totalp += record.money;

    temp.querySelector(".edit").addEventListener("click", () => {
      const form = document.createElement("form");
      form.method = "POST";
      form.action = "index.php";
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = "id";
      input.value = key;
      const input1 = document.createElement("input");
      input1.type = "hidden";
      input1.name = "time";
      input1.value = dateStr; // ใช้ค่าที่คำนวณไว้แล้ว ไม่ต้องคำนวณซ้ำ
      form.append(input, input1);
      document.body.appendChild(form);
      form.submit();
    });

    if(record.bill.type != -1 && record.bill.more != ""){
      const mai = temp.querySelector("#maihad");
      const box1 = document.createElement("h3");
      box1.innerHTML = "หมายเหตุ";
      const box2 = document.createElement("label");
      box2.textContent = record.bill.more;
      mai.append(box1, box2);
    }

    fragment.append(temp); // เก็บใน fragment ก่อน ไม่ append เข้า DOM จริง
  }

  sect.append(fragment); // append ทีเดียวตอนจบ = reflow แค่ 1 ครั้ง
  document.querySelector("#total").innerHTML = "รวม " + totalp + " บาท";
  document.querySelector("#noac").innerHTML = "ค้างชำระ " + totalna + " บาท";
}

async function main(){
    loadding();

    await fetchall();
    
    timefil.start=timefil.start.now;
    createall(his);
    exloadding();
    
    const datebox = document.querySelector("#day");
    datebox.addEventListener('change',dayboxevent);

    const now = new Date();
    getDaysUntilToday();
    for(let i=0;i<alltime.length;i++){
      const a= document.createElement("option");
      a.value=alltime[i].toLocaleDateString('sv');
      a.innerHTML = formatThaiDate(alltime[i]);
      datebox.append(a);
      if(i==alltime.length-1){
        datebox.value = alltime[i].toLocaleDateString('sv');
      }
    }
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
    document.querySelector("#month").addEventListener("change",e=>{
      changetimebox();
    });
    document.querySelector("#year").addEventListener("change",e=>{
      changetimebox();
    });
    document.querySelector("#timeop").addEventListener("change",e=>{
      changetimebox();
    });
    document.querySelector("#filter").addEventListener("click",e=>{
      document.querySelector("#filterpop").style.display = "";
    });
    document.querySelector("#filterpop").addEventListener("click",e=>{
      if(e.target!=document.querySelector("#filterpop")){return;}
      document.querySelector("#filterpop").style.display="none";
    });
    const filpop =document.querySelector("#filterpop");
    for(p in payment){
      const box = document.createElement("button");
      box.classList.add("catbutton");
      box.setAttribute("fid",`${p}`);
      box.textContent=payment[p];
      filpop.querySelector("#payment").append(box);
    }
    filpop.querySelectorAll("#payment button").forEach(e=>{
      e.addEventListener("click",t=>{
        if(e.classList[1]=="selected"){
          e.classList.remove("selected");
          const index = fil.payment.indexOf(parseInt(e.getAttribute("fid")));
          if (index > -1) {
            fil.payment.splice(index, 1); 
          }
        }else{
          e.classList.add("selected");
          fil.payment.push(parseInt(e.getAttribute("fid")));
        }
        //console.log(fil);
        search();
      });
    });
    filpop.querySelectorAll("#cash button").forEach(e=>{
      e.addEventListener("click",t=>{
        if(e.classList[1]=="selected"){
          e.classList.remove("selected");
          const index = fil.cash.indexOf(parseInt(e.getAttribute("fid")));
          if (index > -1) {
            fil.cash.splice(index, 1); 
          }
        }else{
          e.classList.add("selected");
          fil.cash.push(parseInt(e.getAttribute("fid")));
        }
        //console.log(fil);
        search();
      });
    });
    filpop.querySelectorAll("#accept button").forEach(e=>{
      e.addEventListener("click",t=>{
        if(e.classList[1]=="selected"){
          e.classList.remove("selected");
          const index = fil.accept.indexOf(parseInt(e.getAttribute("fid")));
          if (index > -1) {
            fil.accept.splice(index, 1); 
          }
        }else{
          e.classList.add("selected");
          fil.accept.push(parseInt(e.getAttribute("fid")));
        }
        //console.log(fil);
        search();
      });
    });
    //หมายเหตุ
    filpop.querySelectorAll("#maihad button").forEach(e=>{
      e.addEventListener("click",t=>{
        if(e.classList[1]=="selected"){
          e.classList.remove("selected");
          const index = fil.maihad.indexOf(parseInt(e.getAttribute("fid")));
          if (index > -1) {
            fil.maihad.splice(index, 1); 
          }
        }else{
          e.classList.add("selected");
          fil.maihad.push(parseInt(e.getAttribute("fid")));
        }
        //console.log(fil);
        search();
      });
    });
    filpop.querySelector(".cancel").addEventListener("click",e=>{
      filpop.querySelectorAll(".catbutton").forEach(e=>{
        if(e.classList[1]=="selected"){
          e.click();
        }
      });
    });
    changetimebox();
    document.querySelector(".src #src").addEventListener("input",e=>{
      //console.log(1);
      search();

    });
    
}
main();