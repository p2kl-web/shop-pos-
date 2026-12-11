const compo = {

}
const cat = {

};
const image={

};

const product={

};
let nowproduct = '';


function search(){
  [...document.querySelectorAll(".hide")].forEach(e=>{
    e.classList.remove("hide");
  });
  const activecat = [];
  [...document.querySelectorAll(".subbox .selected")].forEach(e=>{
    activecat.push(parseInt(e.id));
  });
  [...document.querySelectorAll(".card")].forEach(card=>{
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
      console.log(str);
      console.log(product[id].name);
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
      console.log(product);
    });
    await fetch("html/imgpopup.html")
    .then(res => res.text())
    .then(data => compo["imgpopup"] = data);
    await fetch("html/productpopup.html")
    .then(res => res.text())
    .then(data => compo["productpopup"] = data);
    await fetch("html/productcard.html")
    .then(res => res.text())
    .then(data => compo["productcard"] = data);
}



function uploadimg(temp){
  document.getElementById('fileInput').addEventListener('change', async (event)=> {
    const file = event.target.files[0]; 
    if (!file) return;
    try{
      const formData = new FormData();
      formData.append("image", file); 
      
      const res = await fetch("php/upload.php", {
        method: "POST",
        body: formData
      });

      const result = await res.text();
      alert(result);
    }catch(error){
      alert("Error: "+error);
    }
    temp.remove();
    await fetchimg();
    createimgpop();
    

  });
  
  }
async function createimgpop() {
  let now = "";
  let temp=document.createElement('div');
  temp.innerHTML = compo["imgpopup"];
  temp = temp.firstElementChild;
  document.querySelector("body").append(temp);
  const box = temp.querySelector('.gbox');
  for(const key in image){
    let a = document.createElement('button');
    a.classList.add("imgpop");
    a.id = key;
    a.innerHTML = `<img src="${escapeHTML(image[key])}" alt="img" srcset="">`;
    a.addEventListener("click",e=>{
      if(temp.querySelector('.selected')){temp.querySelector('.selected').classList.remove("selected");}
      a.classList.add("selected");
      now = a.id;
    });
    box.append(a);
  }
  await uploadimg(temp);
  temp.querySelector(".cancel").addEventListener('click',()=>{
    temp.remove();
  });

  temp.querySelector(".submit").addEventListener('click',()=>{
    temp.remove();
    document.querySelector(".popup .imgpop").setAttribute("id",now);
    document.querySelector(".popup .imgpop img").setAttribute("src",image[parseInt(now)]);
  });
}
async function createproductpop(){
  let temp=document.createElement('div');
  temp.innerHTML = compo["productpopup"];
  temp = temp.firstElementChild;
  document.querySelector("body").append(temp);
  const subbox=temp.querySelector(".subbox");
  if(nowproduct!=''){
    temp.querySelector("#name").value=product[nowproduct].name;
    temp.querySelector("#unit").value=product[nowproduct].unit;
    temp.querySelector("#price").value=product[nowproduct].price;
    temp.querySelector(".imgpop").id = product[nowproduct].img;
    temp.querySelector(".imgpop img").src = image[product[nowproduct].img];
  }
  let ind = 0;
  for(const key in cat){
      let a = document.createElement("button");
      a.classList.add("catbutton");
      a.innerHTML = "<p>"+escapeHTML(cat[key])+"</p>";
      a.id = key;
      
      const event1 = e=>{
        const copy = a.cloneNode(1);
        temp.querySelector("#show").append(copy);
        
        a.classList.add("selected");
        a.removeEventListener('click',event1);
        a.addEventListener('click',event2);
        
      };
      const event2 = e=>{
        [...document.querySelectorAll("#show .catbutton")].forEach(e=>{
          if(e.id==a.id){
            e.remove();
            return
          }
        });
        a.classList.remove("selected");
        a.removeEventListener('click',event2);
        a.addEventListener('click',event1);
      };
      a.addEventListener("click",event1);
      subbox.append(a);
      if(nowproduct!=''){
        if(ind<product[nowproduct].catagory.length){
            if(product[nowproduct].catagory[ind]==key){
              a.click();
              ind++;
            }
        }

        
      }
      
      
  }

  temp.querySelector("#clear").addEventListener('click',e=>{
    [...subbox.querySelectorAll(".selected")].forEach(e=>{
      e.click();
    });
  });
  temp.querySelector(".cancel").addEventListener('click',e=>{
    nowproduct='';
    temp.remove();
  });
  if(nowproduct==''){
    temp.querySelector(".submit").addEventListener('click',async e=>{
      const form = new FormData();
      form.append('name',temp.querySelector("#name").value);
      form.append('price',temp.querySelector("#price").value);
      form.append('unit',temp.querySelector("#unit").value);
      form.append('img',temp.querySelector(".imgpop").id);
      let arr=[];
      [...document.querySelectorAll("#show .catbutton")].forEach(e=>{
      arr.push(parseInt(e.id));   
      });
      arr.sort((a,b)=>a-b);
      form.append('catagory',JSON.stringify(arr));
      const res = await fetch("php/addproduct.php",{method:'POST',body:form});
      const data = await res.text();
      console.log("Response: "+data);
      window.location.reload();
    });
  }else{
    temp.querySelector(".submit").addEventListener('click',async e=>{
      const form = new FormData();
      form.append('name',temp.querySelector("#name").value);
      form.append('id',nowproduct);

      form.append('price',temp.querySelector("#price").value);
      form.append('unit',temp.querySelector("#unit").value);
      form.append('img',temp.querySelector(".imgpop").id);
      let arr=[];
      [...document.querySelectorAll("#show .catbutton")].forEach(e=>{
      arr.push(parseInt(e.id));   
      });
      arr.sort((a,b)=>a-b);
      form.append('catagory',JSON.stringify(arr));
      const res = await fetch("php/editproduct.php",{method:'POST',body:form});
      const data = await res.text();
      alert("Response: "+data);
      window.location.reload();
    });
    const t = temp;
    temp.querySelector(".del").addEventListener('click',async e=>{
      let temp=document.createElement('div');
      temp.innerHTML = compo["delpopup"];
      temp = temp.firstElementChild;
      document.querySelector("body").append(temp);
      temp.querySelector(".cancel").addEventListener('click',e=>{
        temp.remove();
      });
      temp.querySelector(".submit").addEventListener('click',async e=>{
        const form = new FormData();
        form.append('name',t.querySelector("#name").value);
        form.append('id',nowproduct);

        form.append('price',t.querySelector("#price").value);
        form.append('unit',t.querySelector("#unit").value);
        form.append('img',t.querySelector(".imgpop").id);
        let arr=[];
        [...document.querySelectorAll("#show .catbutton")].forEach(e=>{
          arr.push(parseInt(e.id));   
        });
        arr.sort((a,b)=>a-b);
        form.append('catagory',JSON.stringify(arr));
        const res = await fetch("php/delproduct.php",{method:'POST',body:form});
        const data = await res.text();
        console.log("Response: "+data);
        window.location.reload();
        });
        
    });
  }
  

}


async function createcatpop(){
  
  let temp=document.createElement('div');
  temp.innerHTML = compo["catpopup"];
  temp = temp.firstElementChild;

  document.querySelector("body").append(temp);
  
  temp.querySelector(".cancel").addEventListener('click',e=>{

    temp.remove();
    
  });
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
        a.querySelector('.card').addEventListener('click',e=>{
          nowproduct = parseInt(a.id);
          createproductpop();
        });
    }
    for(const key in cat){
        let a = document.createElement("button");
        a.classList.add("catbutton");
        a.innerHTML = "<p>"+escapeHTML(cat[key])+"</p>";
        a.id=key;
        subbox.append(a);
        const event1 = e=>{
          a.classList.add("selected");
          search();
          a.removeEventListener('click',event1);
          a.addEventListener('click',event2);
        }
        const event2 = e=>{
          a.classList.remove("selected");
          search();
          a.removeEventListener('click',event2);
          a.addEventListener('click',event1);
        }
        a.addEventListener('click',event1);
    }
    subbox.querySelector("#clear").addEventListener('click',e=>{
      [...subbox.querySelectorAll(".selected")].forEach(e=>{
        e.click();
      });
    });
    document.querySelector(".src #src").addEventListener('input',search);
}

main();