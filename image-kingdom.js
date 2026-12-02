"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const images = [
    {id:"mosque-1",name:"مشهد معماري إسلامي",category:"mosques",src:"https://images.pexels.com/photos/36025130/pexels-photo-36025130.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"quran-1",name:"المصحف والقرآن الكريم",category:"mushaf",src:"https://images.pexels.com/photos/36513378/pexels-photo-36513378.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"hadith-1",name:"الكتب والتراث الإسلامي",category:"mushaf",src:"https://images.pexels.com/photos/29780228/pexels-photo-29780228.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"adhkar-1",name:"أجواء الذكر والسكينة",category:"nature",src:"https://images.pexels.com/photos/36211949/pexels-photo-36211949.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"dua-1",name:"مساحة للتأمل والدعاء",category:"nature",src:"https://images.pexels.com/photos/36593822/pexels-photo-36593822.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"tafsir-1",name:"مصادر التفسير والمعرفة",category:"mushaf",src:"https://images.pexels.com/photos/34993385/pexels-photo-34993385.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"seerah-1",name:"تراث وعمارة إسلامية",category:"mosques",src:"https://images.pexels.com/photos/34925667/pexels-photo-34925667.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"fiqh-1",name:"العلوم والمعارف الإسلامية",category:"ornament",src:"https://images.pexels.com/photos/34317177/pexels-photo-34317177.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"articles-1",name:"قراءة ومعرفة",category:"calligraphy",src:"https://images.pexels.com/photos/31607767/pexels-photo-31607767.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"library-1",name:"مراجع ومكتبة إسلامية",category:"mushaf",src:"https://images.pexels.com/photos/29183998/pexels-photo-29183998.jpeg?auto=compress&cs=tinysrgb&w=1000"}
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
    const visible=images.filter(item=>(category==="all"||item.category===category)&&(!onlyFav||favorites.has(item.id))&&(!term||(item.name+" "+labels[item.category]).toLocaleLowerCase().includes(term)));
    $("image-count").textContent=String(images.length); $("favorite-count").textContent=String(favorites.size);
    grid.replaceChildren();
    if(!visible.length){const empty=document.createElement("article");empty.className="empty-state";const h=document.createElement("h3"),p=document.createElement("p");h.textContent="لا توجد صور مطابقة";p.textContent="غيّر التصنيف أو كلمة البحث، أو ألغِ تصفية المفضلة.";empty.append(h,p);grid.append(empty);return;}
    visible.forEach(item=>{
      const card=document.createElement("article");card.className="image-card";
      const open=document.createElement("button");open.type="button";open.className="gallery-image-button";open.setAttribute("aria-label","عرض "+item.name);
      const img=document.createElement("img");img.src=item.src;img.alt=item.name;img.loading="lazy";img.decoding="async";
      img.addEventListener("error",()=>{img.alt="تعذر تحميل الصورة؛ افتح المصدر للتحقق.";img.classList.add("image-unavailable");},{once:true});
      open.append(img);open.addEventListener("click",()=>showImage(item));
      const meta=document.createElement("div");meta.className="image-meta";const title=document.createElement("strong"),tag=document.createElement("small");title.textContent=item.name;tag.textContent=labels[item.category];meta.append(title,tag);
      const actions=document.createElement("div");actions.className="image-actions";
      const fav=document.createElement("button");fav.type="button";fav.textContent=favorites.has(item.id)?"♥ محفوظة":"♡ المفضلة";fav.setAttribute("aria-pressed",String(favorites.has(item.id)));fav.addEventListener("click",()=>{favorites.has(item.id)?favorites.delete(item.id):favorites.add(item.id);save();render();});
      const source=document.createElement("a");source.href=item.src;source.target="_blank";source.rel="noopener noreferrer";source.textContent="فتح / تنزيل";source.setAttribute("aria-label","فتح الصورة الأصلية: "+item.name);
      actions.append(fav,source);card.append(open,meta,actions);grid.append(card);
    });
  }
  function showImage(item){$("modal-image").src=item.src;$("modal-image").alt=item.name;$("modal-caption").textContent=item.name+" — "+labels[item.category];$("modal-source").href=item.src;modal.hidden=false;$("modal-close").focus();}
  function closeModal(){modal.hidden=true;$("modal-image").removeAttribute("src");}
  $("search-input").addEventListener("input",render);$("category-filter").addEventListener("change",render);
  $("favorites-filter").addEventListener("click",event=>{const active=event.currentTarget.getAttribute("aria-pressed")!=="true";event.currentTarget.setAttribute("aria-pressed",String(active));event.currentTarget.textContent=active?"♥ عرض الكل":"♡ المفضلة فقط";render();});
  $("modal-close").addEventListener("click",closeModal);modal.addEventListener("click",event=>{if(event.target===modal)closeModal();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!modal.hidden)closeModal();});
  $("prepare-prompt").addEventListener("click",async()=>{
    const prompt=["أنشئ تصميماً بصرياً إسلامياً أصيلاً عالي الجودة.","نوع العمل: "+$("design-type").value+".","المقاس: "+$("design-ratio").value+".","الوصف: "+($("design-description").value.trim()||"لوحة متوازنة وهادئة بتفاصيل هندسية راقية."),"الهوية: ألوان رصاصية وفحمية مع لمسات ذهبية معتدلة، تكوين متزن، جودة عالية.","لا تكتب آيات قرآنية أو أحاديث داخل الصورة، ولا تجسد الأنبياء والرسل، واترك مساحة لإضافة النص يدوياً بعد التحقق."].join("\n");
    const status=$("prompt-status");try{await navigator.clipboard.writeText(prompt);status.textContent="تم نسخ وصف التصميم. هذه الأداة لا تولّد الصور."; }catch{status.textContent="تعذر النسخ التلقائي؛ تحقق من أذونات الحافظة في المتصفح.";}
  });
  $("year").textContent=String(new Date().getFullYear());render();
})();