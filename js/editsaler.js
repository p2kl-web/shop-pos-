const compo = {

}
const cat = {

};
const image={

};

const product={

};
const bucket = {

};

let bill={
  type:-1
};

const payment={

};

let his = {

};

let old ={

};

let nowproduct = '';

function setdata(){
  const detail = JSON.parse(his["detail"]);
  const bill = JSON.parse(his["bill"]);
  his["bill"]=bill;
  his["detail"]=detail;
  let main = document.querySelector(".main");
  
  detail.forEach(d=>{
    const e = document.querySelector(`[id="${d["id"]}"]`);
    for(let i=0;i<d["count"];i++)e.click();
  });
  document.querySelector(`#real-sale`).value = his["money"];
  if(his.cash!=1){
    document.querySelector(`#transport`).click();
  }
  if(bill.type!=-1){
    document.querySelector(`#bill`).click();
  }
  if(his.accept!=1){
    document.querySelector(`#accept`).click();
  }
  if(his.payment!=1){
    document.querySelector(`select [value="${his.payment}"]`).selected = true;
  }
  
}
async function fetchhis() {
  const id =document.querySelector("#edit").innerHTML;
  const form = new FormData();
  form.append("id",parseInt(id));
    await fetch("php/fetchonehis.php",{method:'POST',body:form})
    .then(res => res.json())
    .then(data => {
      old = {...data};
      his = data;
      console.log(his);
    });
    his.old = JSON.parse(his.old);
    console.log(his.old);
    delete old.old;
    if(Object.keys(his.old).length === 0){
      his.old=[];
    }
    const now = new Date();
    old.timeupdate =
      now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0') + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0') + ':' +
      String(now.getSeconds()).padStart(2, '0');
  his.old.push(old);
}

function search(){
  [...document.querySelector(".main").querySelectorAll(".hide")].forEach(e=>{
    e.classList.remove("hide");
  });
  const activecat = [];
  [...document.querySelector(".main").querySelectorAll(".subbox .selected")].forEach(e=>{
    activecat.push(parseInt(e.id.substring(1)));
  });
  [...document.querySelector(".main").querySelectorAll(".card")].forEach(card=>{
    let index=0;
    let id = parseInt(card.parentNode.id);
    let catarr = product[id].catagory;
    if(catarr.length<activecat.length){
      card.parentNode.classList.add("hide");
    }
    for(let i = 0;i<catarr.length;i++){
      if(index == activecat.length)break;
      while(catarr[i]<activecat[index]&&i!=catarr.length-1){
        i++;
      }

      if(catarr[i]!=activecat[index]){
        card.parentNode.classList.add("hide");
        break;
      }else{
        index++;
      } 
    } 

    if(card.parentNode.classList[0]!="hide"){
      let str = document.querySelector(".src #src").value;
      
      let l = true;
      for(let i=0;i<product[id].name.length-str.length+1;i++){
        if(str==product[id].name.substring(i,i+str.length)){
          l=false;
          break;
        }
      }
      if(l){
        card.parentNode.classList.add("hide");
      }
    }
    
  });

  
  
  
  //console.log(card);
}

function srccat(str){
  const fullcatbox = document.querySelector(".fullcatbox");
  [...fullcatbox.querySelectorAll(".hide")].forEach(e=>{
    e.classList.remove("hide");
  });
  [...fullcatbox.querySelectorAll(".card")].forEach(card=>{
    let id = parseInt(card.getAttribute("id").substring(1));
    let l = true;
    for(let i=0;i<cat[id].length-str.length+1;i++){
      if(str==cat[id].substring(i,i+str.length)){
        l=false;
        break;
      }
    }
    if(l){
      card.classList.add("hide");
    }
  });
 

}

function createcatpop(){
   document.querySelector(".catpop").style.display="none";
   document.querySelector(".catpop").addEventListener("click",e=>{
    if(e.target.classList[1] == "catpop"){
      e.target.style.display="none";
    }
      
   })
  const fullcatbox = document.querySelector(".fullcatbox");
  
  for(key in cat){
    let now = cat[key];
    //console.log(compo['catcard']);
    let card =document.createElement("div");
    card.innerHTML = compo["catcard"];
    card = card.querySelector(".card");
    document.querySelector(".fullcatbox").append(card);
    card.querySelector("h3").textContent = now;
    card.id=`c${key}`;
    card.addEventListener("click",e=>{
      let id = parseInt(card.getAttribute("id").substring(1));
      document.querySelector(`.main #c${id}`).click();
    });
    
  }
  const keys = Object.keys(cat);
  const lastKey = keys[keys.length - 1];
  const dp = Array(lastKey+1).fill(0);
  for(key in product){
    let now = product[key];
    now.catagory.forEach(c=>{
      if(dp[c]==1){
        return;
      }
      console.log(now.img);
      
      fullcatbox.querySelector(`#c${c}`).querySelector("img").src=image[now.img];
      dp[c]=1;
    });
  }
  ///console.log(document.querySelector(".catpop"));
  document.querySelector(".catpop input").addEventListener("input",e=>{
    srccat(document.querySelector(".catpop input").value);
  });
  
}

async function fetchimg() {
    await fetch("php/fetchimage.php")
    .then(res => res.json())
    .then(data => {
      for(const key in data){
        image[key] = data[key];
      }
      console.log(image);
    });
}

async function fetchcatagory() {
    await fetch("php/fetchcatagory.php")
    .then(res => res.json())
    .then(data => {
      for(const key in data){
        cat[key] = data[key];
      }
      
    });
}

async function fetchall() {
  await fetch("html/transportbill.html")
    .then(res => res.text())
    .then(data => compo["transportbill"] = data);
  await fetch("html/cashbill.html")
    .then(res => res.text())
    .then(data => compo["cashbill"] = data);



  await fetch("html/delpopup.html")
    .then(res => res.text())
    .then(data => compo["delpopup"] = data);

  await fetch("html/catpopup.html")
    .then(res => res.text())
    .then(data => compo["catpopup"] = data);

    await fetchcatagory();
    await fetchimg();
    await fetch("php/fetchproduct.php")
    .then(res => res.json())
    .then(data => {
      for(const key in data){
        product[key] = data[key];
        product[key].catagory=JSON.parse(data[key].catagory.slice(1,data[key].catagory.length-1));
      }
    });
     await fetch("php/fetchpayment.php")
    .then(res => res.json())
    .then(data => {
      for(const key in data){
        payment[key] = data[key];
      }
    });
    await fetch("html/bucketbox.html")
    .then(res => res.text())
    .then(data => compo["bucketbox"] = data);
    await fetch("html/changecountpopup.html")
    .then(res => res.text())
    .then(data => compo["changecountpopup"] = data);
    await fetch("html/productcard.html")
    .then(res => res.text())
    .then(data => compo["productcard"] = data);
    await fetch("html/catcard.html")
    .then(res => res.text())
    .then(data => compo["catcard"] = data);
}
function createtransportbillpopup(){
  let temp=document.createElement('div');
  temp.innerHTML = compo["transportbill"];
  temp = temp.firstElementChild;
  //console.log(temp);
  document.querySelector("body").append(temp);
  temp.querySelector('.cancel').addEventListener("click",()=>{
    bill={type:-1};
    temp.remove();
  });
  temp.querySelector('.submit').addEventListener("click",()=>{
    bill={type:1,
      name:temp.querySelector("#name").value,
      address:temp.querySelector("#address").value,
      tel:temp.querySelector("#tel").value,
      more:temp.querySelector("#more").value,
    };
    savetohis();
    temp.remove();
  });
  if(his["bill"].type==0){
    document.querySelector(".popup input[id='name']").value=his["bill"].name;
    document.querySelector(".popup input[id='tel']").value=his["bill"].tel;
    document.querySelector(".popup textarea[id='more']").value=his["bill"].more;
  }else if(his["bill"].type==1){
    document.querySelector(".popup input[id='name']").value=his["bill"].name;
    document.querySelector(".popup input[id='tel']").value=his["bill"].tel;
    document.querySelector(".popup textarea[id='more']").value=his["bill"].more;
    document.querySelector(".popup textarea[id='address']").value=his["bill"].address;
  }
}

function createcashbillpopup(){
  let temp=document.createElement('div');
  temp.innerHTML = compo["cashbill"];
  temp = temp.firstElementChild;
  //console.log(temp);
  document.querySelector("body").append(temp);
  temp.querySelector('.cancel').addEventListener("click",()=>{
    bill={type:-1};
    temp.remove();
  });
  temp.querySelector('.submit').addEventListener("click",()=>{
    bill={type:0,
      name:temp.querySelector("#name").value,
      tel:temp.querySelector("#tel").value,
       more:temp.querySelector("#more").value,
    };
    
    savetohis();
    temp.remove();
  });

  //adddata
  if(his["bill"].type!=-1){
    document.querySelector(".popup input[id='name']").value=his["bill"].name;
    document.querySelector(".popup input[id='tel']").value=his["bill"].tel;
    document.querySelector(".popup textarea[id='more']").value=his["bill"].more;
  }
}

async function createdel(key){
  let temp=document.createElement('div');
  temp.innerHTML = compo["delpopup"];
  temp = temp.firstElementChild;
  //console.log(temp);
  document.querySelector("body").append(temp);
  temp.querySelector("h2").innerHTML = `คุณต้องการลบ<br>สินค้า ${escapeHTML(product[key].name)} จำนวน ${escapeHTML(bucket[key].count)} ${escapeHTML(product[key].unit)}ใช่หรือไม่`;
  temp.querySelector(".cancel").addEventListener('click',e=>{
    temp.remove();
  });
  temp.querySelector(".submit").addEventListener('click',async e=>{
    delete bucket[key];
    createbucket();
    temp.remove();
  });
}
async function confirmpopup(key){
  let temp=document.createElement('div');
  temp.innerHTML = compo["delpopup"];
  temp = temp.firstElementChild;
  //console.log(temp);
  document.querySelector("body").append(temp);
  temp.querySelector("h2").innerHTML = `คุณต้องการขายใช่หรือไม่`;
  temp.querySelector(".cancel").addEventListener('click',e=>{
    temp.remove();
  });
  temp.querySelector(".submit").addEventListener('click',async e=>{
    savetohis();
    //window.location.href = "";
  });
}

async function savetohis() {
  const form = new FormData();
  let name;
  if(bill.type==-1){name='สด';}
  else{name=bill.name;}
  const detail=[];
  for(key in bucket){
    detail.push({
      id:key,
      name:product[key].name,
      price:product[key].price,
      unit:product[key].unit,
      cat:product[key].catagory,
      count:bucket[key].count
    });
  }
  let accept=0;
  let money = parseFloat(document.querySelector("#real-sale").value);
  if(document.querySelector('#accept .check'))accept=1;

  form.append("name",name);
  form.append("detail",JSON.stringify(detail));
  form.append("payment",document.querySelector("#payment").value);
  form.append("bill",JSON.stringify(bill));
  form.append("accept",accept);
  form.append("money",money);
  form.append("cash",document.querySelector("#cash .check")?1:0);
  form.append("id",his["id"]);
  form.append("old",JSON.stringify(his.old));

  
  try{
    const res = await fetch("php/updatehistory.php",{method:'POST',body:form});
    const data = await res.text();
    console.log(data);
    window.location.href="history.html";
  }catch(error){
    console.error("error :",error);
  }

}

function createbucket(){
  document.querySelector("section").innerHTML="";
  let total =0;
  for(key in bucket){
    total += product[key].price*bucket[key].count;
    let temp=document.createElement('div');

    temp.innerHTML = compo["bucketbox"];
    document.querySelector("section").append(temp);
    temp.id = key;
    //console.log( temp.querySelector("#name"));
    temp.querySelector("#name").textContent = `${product[key].name} (${product[key].unit})`;
    temp.querySelector("#price").innerHTML = `${product[key].price*bucket[key].count} บาท`;
    temp.querySelector("#count").textContent = `x${bucket[key].count}`;
    temp.addEventListener("click",e=>{
      if(e.target.id=='del'){
        return;
      }
      createchagepopup(parseInt(temp.id));
    });
    temp.querySelector("#del").addEventListener("click",e=>{
      createdel(parseInt(temp.id));
      //alert(`สินค้า ${product[key].name} จำนวน ${bucket[key].count} ${product[key].unit} ได้ถูกลบออกไปเรียบร้อยแล้ว`);
      //delete bucket[key];
      //createbucket();
    });
  }
  document.querySelector("#total").innerHTML = total;
  document.querySelector("#real-sale").value = total;

}



function createchagepopup(id){
  
  let temp=document.createElement('div');
  temp.innerHTML = compo["changecountpopup"];
  temp = temp.firstElementChild;
  document.querySelector("body").append(temp);
  temp.querySelector("span").textContent=product[id].name;
  temp.querySelector("p").textContent=product[id].unit;
  temp.querySelector("input").value=bucket[id].count;
  temp.querySelector(".cancel").addEventListener('click',e=>{
    temp.remove();
  });
  temp.querySelector(".submit").addEventListener('click',e=>{
    console.log(temp.querySelector("input").value);
    bucket[id].count = temp.querySelector("input").value;
    createbucket();
    temp.remove();
  });
  

}
async function createdelall(){
  let temp=document.createElement('div');
  temp.innerHTML = compo["delpopup"];
  temp = temp.firstElementChild;
  //console.log(temp);
  document.querySelector("body").append(temp);
  temp.querySelector("h2").innerHTML = `คุณต้องการลบ<br>การขายหมายเลข ${his.id} ใช่หรือไม่`;
  temp.querySelector(".cancel").addEventListener('click',e=>{
    temp.remove();
  });
  temp.querySelector(".submit").addEventListener('click',async e=>{
     const id =document.querySelector("#edit").innerHTML;
      const form = new FormData();
      form.append("id",parseInt(id));
        await fetch("php/delonehis.php",{method:'POST',body:form});
      window.location.href = "history.html";
  });
}

async function main(){
    await fetchall();
    const box=document.querySelector(".gbox");
    const subbox=document.querySelector(".subbox");
    for(const key in product){
        let a = document.createElement("div");
        a.innerHTML = compo["productcard"];
        
        a.id=key;
        a.querySelector("img").src = image[product[key].img];
        a.querySelector("#name").textContent = product[key].name;
        a.querySelector("#detail").textContent = `(${product[key].unit}) ${product[key].price}บาท`;
        box.append(a);
        a.addEventListener('click',()=>{
          if(bucket[parseInt(a.id)]){bucket[parseInt(a.id)].count++;}
          else{bucket[parseInt(a.id)]={
            count:1,
          }}
          createbucket();
        })
    }
    for(const key in cat){
        let a = document.createElement("button");
        a.classList.add("catbutton");
        a.innerHTML = "<p>"+escapeHTML(cat[key])+"</p>";
        a.id=`c${key}`;
        subbox.append(a);
        const event1 = e=>{
          a.classList.add("selected");
          document.querySelector(`.catpop #c${key}`).classList.add("selected");
          search();
          a.removeEventListener('click',event1);
          a.addEventListener('click',event2);
        }
        const event2 = e=>{
          a.classList.remove("selected");
          document.querySelector(`.catpop #c${key}`).classList.remove("selected");
          search();
          a.removeEventListener('click',event2);
          a.addEventListener('click',event1);
        }
        a.addEventListener('click',event1);
    }
    const select = document.querySelector("select");
    for(const key in payment){
      const op = document.createElement("option");
      op.value=key;

      op.textContent=payment[key]
      select.append(op);
    }
    select.value=1;

    subbox.querySelector("#clear").addEventListener('click',e=>{
      [...subbox.querySelectorAll(".selected")].forEach(e=>{
        e.click();
      });
    });
    console.log(document.querySelector("#transport"));
    document.querySelector(".src #src").addEventListener('input',search);
    document.querySelector("#transport").addEventListener('click',()=>{
      if(document.querySelector('#cash .check'))document.querySelector('#cash .check').classList.remove('check');
      document.querySelector('#transport .checkbox').classList.add('check');
    });
    document.querySelector("#cash").addEventListener('click',()=>{
      if(document.querySelector('#transport .check'))document.querySelector('#transport .checkbox').classList.remove('check');
      document.querySelector('#cash .checkbox').classList.add('check');
    });

    document.querySelector("#bill").addEventListener('click',()=>{
      if(document.querySelector('#bill .check'))document.querySelector('#bill .checkbox').classList.remove('check');
      else{document.querySelector('#bill .checkbox').classList.add('check');}
    });
    document.querySelector("#accept").addEventListener('click',()=>{
      if(document.querySelector('#accept .check'))document.querySelector('#accept .checkbox').classList.remove('check');
      else{document.querySelector('#accept .checkbox').classList.add('check');}
    });

    document.querySelector("#cash").click();
    document.querySelector("#accept").click();

    document.querySelector(".submit").addEventListener("click",()=>{
      if(!(document.querySelector('#bill .check'))){
        confirmpopup();
      }else if(!(document.querySelector("#transport .check"))){
        createcashbillpopup();
      }else{
        createtransportbillpopup();
      }
    });
    //createtransportbillpopup();
    createcatpop();
    await fetchhis();
    setdata();
    document.querySelector("#deleteall").addEventListener("click",async e=>{
     createdelall();
    });
}

main();