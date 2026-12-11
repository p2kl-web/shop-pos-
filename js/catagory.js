const compo = {

};
const cat = {

};

let now = '';



// src func
function src(e){
  let str = e.value;
  [...document.querySelectorAll(".catbutton")].forEach(element =>{
    if(element.style.display!="none"&&element.id!='add'){

      let l = true;
      for(let i=0;i<element.querySelector("p").textContent.length-str.length+1;i++){
        console.log(element.querySelector("p").textContent.substring(i,i+str.length));
        if(str==element.querySelector("p").textContent.substring(i,i+str.length)){
          l=false;
          break;
        }
      }
      if(l){
        element.style.display="none";
      }
    }
    
  });
}



async function fetchall() {

  await fetch("html/catpopup.html")
    .then(res => res.text())
    .then(data => compo["popup"] = data);
  await fetch("html/delpopup.html")
    .then(res => res.text())
    .then(data => compo["delpopup"] = data);

  await fetch("php/fetchcatagory.php")
    .then(res => res.json())
    .then(data => {
      for(const key in data){
        cat[key] = data[key];
      }
      console.log(cat);
    });
}

//popcreate
async function createpop(){
  
  let temp=document.createElement('div');
  temp.innerHTML = compo["popup"];
  temp = temp.firstElementChild;
  if(now!=""){
    temp.querySelector('input').value = cat[parseInt(now)];

  }
  document.querySelector("body").append(temp);
  
  temp.querySelector(".cancel").addEventListener('click',e=>{
    temp.remove();
    now="";
  });
  if(now==''){
    temp.querySelector(".submit").addEventListener('click',async e=>{
      try{
        const form = new FormData();
        form.append('name',temp.querySelector("input").value);

        const res = await fetch("php/addcatagory.php",{method:'POST',body:form});
        const data = await res.text();
        alert("Response: "+data);
        window.location.reload();
      }catch(error){
        alert("Error: "+error)
      }
    });
  }else{
    temp.querySelector(".submit").addEventListener('click',async e=>{
      try{
        const form = new FormData();
        form.append('name',temp.querySelector("input").value);
        form.append('id',now);

        const res = await fetch("php/editcatagory.php",{method:'POST',body:form});
        const data = await res.text();
        alert("Response: "+data);
        window.location.reload();
      }catch(error){
        alert("Error: "+error)
      }
    });
  }
  
  temp.querySelector(".del").addEventListener('click',async e=>{
    await createdel(temp.querySelector("input").value);
    
      
    });
}

//delcreate
async function createdel(name){
  let temp=document.createElement('div');
  temp.innerHTML = compo["delpopup"];
  temp = temp.firstElementChild;
  document.querySelector("body").append(temp);
  temp.querySelector(".cancel").addEventListener('click',e=>{
    temp.remove();
  });
  temp.querySelector(".submit").addEventListener('click',async e=>{
try{
        const form = new FormData();
        form.append('name',name);
        form.append('id',now);

        const res = await fetch("php/delcatagory.php",{method:'POST',body:form});
        const data = await res.text();
        alert("Response: "+data);
        window.location.reload();
      }catch(error){
        alert("Error: "+error)
      }
  });
}

document.querySelector("#add").addEventListener("click",async e=>{
  await createpop();
});


async function main() {
  await fetchall();
  const thebox = document.querySelector(".box");
  for(const key in cat){
    const a = document.createElement('button');
    a.id = key;
    a.innerHTML = "<p>"+escapeHTML(cat[key])+"</p>";
    a.classList.add("catbutton");
    thebox.append(a);
    a.addEventListener("click",async e=>{
      now = key;
      await createpop();
    });
  }
  document.querySelector("#src").addEventListener("input",e=>{
    [...document.querySelectorAll(".catbutton")].forEach(ele=>{
      ele.style.display = "";                   
    });
    src(e.target);
  });
  
}
main();