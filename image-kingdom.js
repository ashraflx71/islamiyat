"use strict";
(() => {
  const $ = id => document.getElementById(id);
  // الصور وروابط صفحات أصحابها كما هي موثقة في قسم اعتمادات الصور بالموقع.
  const images = [
    {id:"mosque-interior",name:"جمال العمارة داخل المسجد",category:"mosques",author:"Ayşegül Aytören",page:"https://www.pexels.com/photo/intricate-islamic-architecture-of-mosque-interior-34219158/",src:"https://images.pexels.com/photos/34219158/pexels-photo-34219158.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"mosque-courtyard",name:"ساحة مسجد بعمارة عربية",category:"mosques",author:"Ali Akdemir",page:"https://www.pexels.com/photo/beautiful-mosque-courtyard-with-arabic-architecture-36025126/",src:"https://images.pexels.com/photos/36025126/pexels-photo-36025126.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"historic-mosque",name:"مئذنة وقبة مسجد تاريخي",category:"mosques",author:"Agung Pandit Wiguna",page:"https://www.pexels.com/photo/majestic-minaret-and-dome-of-historic-mosque-34967371/",src:"https://images.pexels.com/photos/34967371/pexels-photo-34967371.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"cairo-mosque",name:"فناء تاريخي في القاهرة",category:"mosques",author:"Mido Makasardi",page:"https://www.pexels.com/photo/historic-courtyard-in-cairo-with-islamic-architecture-35048659/",src:"https://images.pexels.com/photos/35048659/pexels-photo-35048659.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"kaaba",name:"الكعبة المشرفة والمسجد الحرام",category:"haramain",author:"Earth Photart",page:"https://www.pexels.com/photo/kaaba-at-masjid-al-haram-in-mecca-saudi-arabia-35269082/",src:"https://images.pexels.com/photos/35269082/pexels-photo-35269082.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"haram-aerial",name:"المسجد الحرام من منظر علوي",category:"haramain",author:"Earth Photart",page:"https://www.pexels.com/photo/aerial-view-of-masjid-al-haram-in-mecca-35332382/",src:"https://images.pexels.com/photos/35332382/pexels-photo-35332382.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"prophets-mosque",name:"المسجد النبوي والقبة الخضراء",category:"haramain",author:"ruveyda yigiter",page:"https://www.pexels.com/photo/prophet-s-mosque-in-madinah-with-green-dome-36783031/",src:"https://images.pexels.com/photos/36783031/pexels-photo-36783031.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"open-quran",name:"مصحف مفتوح للقراءة",category:"mushaf",author:"Zeynep Sude Emek",page:"https://www.pexels.com/photo/close-up-of-opened-koran-book-20784676/",src:"https://images.pexels.com/photos/20784676/pexels-photo-20784676.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"geometric-pattern",name:"زخرفة هندسية إسلامية",category:"ornament",author:"Mohammed Alim",page:"https://www.pexels.com/photo/intricate-islamic-geometric-pattern-detail-32820935/",src:"https://images.pexels.com/photos/32820935/pexels-photo-32820935.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"arabesque-dome",name:"زخارف وقبة بنقوش إسلامية",category:"ornament",author:"Rüveyda Akkaya",page:"https://www.pexels.com/photo/arabic-calligraphy-on-ornate-geometric-dome-29607829/",src:"https://images.pexels.com/photos/29607829/pexels-photo-29607829.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"calligraphy-wall",name:"خط عربي على جدار مزخرف",category:"calligraphy",author:"Rustam",page:"https://www.pexels.com/photo/intricate-islamic-calligraphy-on-decorative-wall-37818121/",src:"https://images.pexels.com/photos/37818121/pexels-photo-37818121.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"calligraphy-panel",name:"خط وزخرفة على لوحة خشبية",category:"calligraphy",author:"M. Omar",page:"https://www.pexels.com/photo/intricate-islamic-calligraphy-and-geometric-design-32025577/",src:"https://images.pexels.com/photos/32025577/pexels-photo-32025577.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"mosque-garden",name:"حديقة مسجد هادئة",category:"nature",author:"Rüveyda Akkaya",page:"https://www.pexels.com/photo/beautiful-mosque-garden-with-minaret-view-39372290/",src:"https://images.pexels.com/photos/39372290/pexels-photo-39372290.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"courtyard-garden",name:"حديقة فناء مسجد في إسطنبول",category:"nature",author:"Abdullah Öğük",page:"https://www.pexels.com/photo/serene-courtyard-garden-at-istanbul-mosque-32033220/",src:"https://images.pexels.com/photos/32033220/pexels-photo-32033220.jpeg?auto=compress&cs=tinysrgb&w=1000"}
  ];
  const labels={mosques:"المساجد والعمارة",haramain:"الحرمين الشريفين",mushaf:"المصاحف والقرآن",ornament:"الزخارف الإسلامية",calligraphy:"الخط العربي",nature:"الطبيعة والتأمل"};
  const STORAGE="islamiyat-gallery-favorites-v1";
  let favorites=new Set();
  try { const saved=JSON.parse(localStorage.getItem(STORAGE)||"[]"); if(Array.isArray(saved)) favorites=new Set(saved); } catch {}
  const grid=$("library-grid"), modal=$("image-modal");
  function save(){try{localStorage.setItem(STORAGE,JSON.stringify([...favorites]));}catch{}}
  function render(){
    const term=$("search-input").value.trim().toLocaleLowerCase();
    const category=$("category-filter").value, onlyFav=$("favorites-filter").getAttribute("aria-pressed")==="true";
    const visible=images.filter(item=>(category==="all"||item.category===category)&&(!onlyFav||favorites.has(item.id))&&(!term||(item.name+" "+labels[item.category]+" "+item.author).toLocaleLowerCase().includes(term)));
    $("image-count").textContent=String(images.length); $("favorite-count").textContent=String(favorites.size);
    grid.replaceChildren();
    if(!visible.length){const empty=document.createElement("article");empty.className="empty-state";const h=document.createElement("h3"),p=document.createElement("p");h.textContent="لا توجد صور مطابقة";p.textContent="غيّر التصنيف أو كلمة البحث، أو ألغِ تصفية المفضلة.";empty.append(h,p);grid.append(empty);return;}
    visible.forEach(item=>{
      const card=document.createElement("article");card.className="image-card";
      const open=document.createElement("button");open.type="button";open.className="gallery-image-button";open.setAttribute("aria-label","عرض "+item.name);
      const img=document.createElement("img");img.src=item.src;img.alt=item.name;img.loading="lazy";img.decoding="async";
      img.addEventListener("error",()=>{if(img.dataset.localFallback==="1"){img.onerror=null;img.src="./assets/islamic/gallery.svg";img.classList.add("image-unavailable");return;}img.dataset.localFallback="1";item.imageFailed=true;img.alt=item.name+" — صورة توضيحية من مكتبة إسلاميات";img.src="./assets/islamic/home-hero.webp";});
      open.append(img);open.addEventListener("click",()=>showImage(item));
      const meta=document.createElement("div");meta.className="image-meta";const title=document.createElement("strong"),tag=document.createElement("small");title.textContent=item.name;tag.textContent=labels[item.category]+" · تصوير "+item.author;const credit=document.createElement("small");credit.textContent="تصوير: "+item.author;meta.append(title,tag,credit);
      const actions=document.createElement("div");actions.className="image-actions";
      const fav=document.createElement("button");fav.type="button";fav.textContent=favorites.has(item.id)?"♥ محفوظة":"♡ المفضلة";fav.setAttribute("aria-pressed",String(favorites.has(item.id)));fav.addEventListener("click",()=>{favorites.has(item.id)?favorites.delete(item.id):favorites.add(item.id);save();render();});
      const source=document.createElement("a");source.href=item.page;source.target="_blank";source.rel="noopener noreferrer";source.textContent="المصدر والترخيص";source.setAttribute("aria-label","صفحة الصورة والترخيص: "+item.name);
      actions.append(fav,source);card.append(open,meta,actions);grid.append(card);
    });
  }
  function showImage(item){const modalImage=$("modal-image");modalImage.onerror=()=>{if(modalImage.dataset.localFallback==="1"){modalImage.onerror=null;modalImage.src="./assets/islamic/gallery.svg";modalImage.classList.add("image-unavailable");return;}modalImage.dataset.localFallback="1";modalImage.src="./assets/islamic/home-hero.webp";};modalImage.dataset.localFallback=item.imageFailed?"1":"0";modalImage.classList.remove("image-unavailable");modalImage.src=item.imageFailed?"./assets/islamic/home-hero.webp":item.src;modalImage.alt=item.imageFailed?item.name+" — صورة توضيحية من مكتبة إسلاميات":item.name;$("modal-caption").textContent=item.name+" — تصوير "+item.author;$("modal-source").href=item.page;$("modal-source").textContent="صفحة الصورة والمصور على Pexels";modal.hidden=false;$("modal-close").focus();}
  function closeModal(){modal.hidden=true;$("modal-image").removeAttribute("src");}

  // Private user collection: files stay in this browser's IndexedDB and are never uploaded.
  const DB_NAME="islamiyat-image-kingdom", STORE="images", MAX_FILE=12*1024*1024;
  let personalRecords=[], personalUrls=[];
  function openPersonalDB(){
    return new Promise((resolve,reject)=>{
      if(!("indexedDB" in window)) return reject(new Error("المتصفح لا يدعم التخزين المحلي."));
      const request=indexedDB.open(DB_NAME,1);
      request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE,{keyPath:"id",autoIncrement:true});};
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error||new Error("تعذر فتح المكتبة الخاصة."));
    });
  }
  async function personalWrite(action){
    const db=await openPersonalDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,"readwrite"); let result;
      try{result=action(tx.objectStore(STORE));}catch(error){db.close();reject(error);return;}
      tx.oncomplete=()=>{db.close();resolve(result);};
      tx.onerror=()=>{db.close();reject(tx.error||new Error("تعذر حفظ التغيير."));};
      tx.onabort=()=>{db.close();reject(tx.error||new Error("أُلغيت العملية."));};
    });
  }
  async function personalRead(){
    const db=await openPersonalDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,"readonly"),request=tx.objectStore(STORE).getAll();
      request.onsuccess=()=>resolve(request.result||[]);
      request.onerror=()=>reject(request.error||new Error("تعذر قراءة الصور."));
      tx.oncomplete=()=>db.close();
      tx.onerror=()=>{db.close();reject(tx.error);};
    });
  }
  const personalCategory=value=>({mosques:"المساجد والعمارة",calligraphy:"الخط والزخرفة",nature:"الطبيعة والتأمل",seasons:"المناسبات الإسلامية",cards:"بطاقات وتصاميم",personal:"صوري الخاصة"})[value]||"صوري الخاصة";
  function renderPersonal(){
    personalUrls.forEach(URL.revokeObjectURL);personalUrls=[];
    const grid=$("personal-grid"); if(!grid)return;
    const term=($("personal-search")?.value||"").trim().toLocaleLowerCase();
    const category=$("personal-filter")?.value||"all";
    const onlyFav=$("personal-favorites")?.getAttribute("aria-pressed")==="true";
    const visible=personalRecords.filter(item=>(!term||item.name.toLocaleLowerCase().includes(term))&&(category==="all"||item.category===category)&&(!onlyFav||item.favorite));
    grid.replaceChildren();
    if(!visible.length){const empty=document.createElement("article");empty.className="empty-state";const h=document.createElement("h3"),p=document.createElement("p");h.textContent=personalRecords.length?"لا توجد صور مطابقة":"مكتبتك الخاصة بانتظار أول صورة";p.textContent=personalRecords.length?"غيّر البحث أو التصنيف أو ألغِ تصفية المفضلة.":"أضف صوراً تملك حق استخدامها لتبدأ مجموعتك.";empty.append(h,p);grid.append(empty);return;}
    visible.sort((a,b)=>b.createdAt-a.createdAt).forEach(item=>{
      const card=document.createElement("article");card.className="image-card";
      const url=URL.createObjectURL(item.blob);personalUrls.push(url);
      const img=document.createElement("img");img.src=url;img.alt=item.name;img.loading="lazy";img.decoding="async";
      const meta=document.createElement("div");meta.className="image-meta";const name=document.createElement("strong"),cat=document.createElement("small");name.textContent=item.name;cat.textContent=personalCategory(item.category);meta.append(name,cat);
      const actions=document.createElement("div");actions.className="image-actions";
      const fav=document.createElement("button");fav.type="button";fav.textContent=item.favorite?"♥ محفوظة":"♡ المفضلة";fav.setAttribute("aria-pressed",String(Boolean(item.favorite)));
      fav.addEventListener("click",async()=>{await personalWrite(store=>{const req=store.get(item.id);req.onsuccess=()=>{if(req.result)store.put({...req.result,favorite:!req.result.favorite});};});await refreshPersonal();});
      const download=document.createElement("button");download.type="button";download.textContent="⇩ تنزيل الصورة";download.setAttribute("aria-label","تنزيل الصورة: "+item.name);download.addEventListener("click",()=>{const a=document.createElement("a");a.href=url;a.download=item.name;a.click();});
      const remove=document.createElement("button");remove.type="button";remove.textContent="حذف";remove.addEventListener("click",async()=>{if(!confirm("هل تريد حذف هذه الصورة من مكتبتك على هذا الجهاز؟"))return;await personalWrite(store=>store.delete(item.id));await refreshPersonal();});
      actions.append(fav,download,remove);card.append(img,meta,actions);grid.append(card);
    });
  }
  async function refreshPersonal(){try{personalRecords=await personalRead();renderPersonal();}catch(error){$("personal-grid").textContent=error.message||"تعذر تحميل المكتبة الخاصة.";}}
  $("personal-search").addEventListener("input",renderPersonal);
  $("personal-filter").addEventListener("change",renderPersonal);
  $("personal-favorites").addEventListener("click",event=>{const active=event.currentTarget.getAttribute("aria-pressed")!=="true";event.currentTarget.setAttribute("aria-pressed",String(active));event.currentTarget.textContent=active?"♥ عرض الكل":"♡ المفضلة فقط";renderPersonal();});
  $("image-upload").addEventListener("change",async event=>{
    for(const file of Array.from(event.target.files||[])){
      if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>MAX_FILE){alert("تُقبل صور JPG وPNG وWebP حتى 12 ميجابايت للصورة الواحدة.");continue;}
      try{await personalWrite(store=>store.add({name:file.name.slice(0,120),blob:file,type:file.type,category:$("upload-category").value,favorite:false,createdAt:Date.now()}));}
      catch(error){alert(error.message||"تعذر حفظ الصورة. تحقق من مساحة الجهاز.");break;}
    }
    event.target.value="";await refreshPersonal();
  });

  $("search-input").addEventListener("input",render);$("category-filter").addEventListener("change",render);
  $("favorites-filter").addEventListener("click",event=>{const active=event.currentTarget.getAttribute("aria-pressed")!=="true";event.currentTarget.setAttribute("aria-pressed",String(active));event.currentTarget.textContent=active?"♥ عرض الكل":"♡ المفضلة فقط";render();});
  $("modal-close").addEventListener("click",closeModal);modal.addEventListener("click",event=>{if(event.target===modal)closeModal();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!modal.hidden)closeModal();});
  $("prepare-prompt").addEventListener("click",async()=>{
    const prompt=["أنشئ تصميماً بصرياً إسلامياً أصيلاً عالي الجودة.","نوع العمل: "+$("design-type").value+".","المقاس: "+$("design-ratio").value+".","الوصف: "+($("design-description").value.trim()||"لوحة متوازنة وهادئة بتفاصيل هندسية راقية."),"الهوية: ألوان رصاصية وفحمية مع لمسات ذهبية معتدلة، تكوين متزن، جودة عالية.","لا تكتب آيات قرآنية أو أحاديث داخل الصورة، ولا تجسد الأنبياء والرسل، واترك مساحة لإضافة النص يدوياً بعد التحقق."].join("\n");
    const status=$("prompt-status");try{await navigator.clipboard.writeText(prompt);status.textContent="تم نسخ وصف التصميم. هذه الأداة لا تولّد الصور.";}catch{status.textContent="تعذر النسخ التلقائي؛ تحقق من أذونات الحافظة في المتصفح.";}
  });
  $("year").textContent=String(new Date().getFullYear());render();refreshPersonal();
})();