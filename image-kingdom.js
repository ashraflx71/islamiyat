"use strict";
(() => {
  const $ = id => document.getElementById(id);
  // الصور وروابط صفحات أصحابها كما هي موثقة في قسم اعتمادات الصور بالموقع.
  const images = [
    {id:"mosque-1",name:"عمارة مسجد وزخارف إسلامية",category:"mosques",credit:"Ali Akdemir",page:"https://www.pexels.com/photo/ornate-mosque-interior-with-arabic-calligraphy-36025130/",src:"https://images.pexels.com/photos/36025130/pexels-photo-36025130.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"quran-1",name:"مصحف مفتوح وسبحة",category:"quran",credit:"UMA media",page:"https://www.pexels.com/photo/open-quran-with-prayer-beads-in-a-mosque-36513378/",src:"https://images.pexels.com/photos/36513378/pexels-photo-36513378.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"mosque-2",name:"داخل مسجد بخط عربي",category:"mosques",credit:"Muhammed Enes Sevim",page:"https://www.pexels.com/photo/intricate-interior-of-a-mosque-with-islamic-calligraphy-29780228/",src:"https://images.pexels.com/photos/29780228/pexels-photo-29780228.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"prayer-1",name:"يد تحمل سبحة بجوار المصحف",category:"prayer",credit:"Rizky Sabriansyah",page:"https://www.pexels.com/photo/close-up-of-hands-holding-prayer-beads-with-quran-36211949/",src:"https://images.pexels.com/photos/36211949/pexels-photo-36211949.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"prayer-2",name:"سبحة ومصحف مفتوح",category:"prayer",credit:"Irma Sjachlan",page:"https://www.pexels.com/photo/hands-holding-prayer-beads-over-open-holy-book-36593822/",src:"https://images.pexels.com/photos/36593822/pexels-photo-36593822.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"quran-2",name:"مصحف على حامل داخل مسجد",category:"quran",credit:"Muhtelifane",page:"https://www.pexels.com/photo/open-quran-on-stand-in-mosque-interior-34993385/",src:"https://images.pexels.com/photos/34993385/pexels-photo-34993385.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"mosque-3",name:"عمارة مسجد وزخارف دقيقة",category:"mosques",credit:"Kader Azra Namuslu",page:"https://www.pexels.com/photo/intricate-mosque-interior-with-islamic-calligraphy-34925667/",src:"https://images.pexels.com/photos/34925667/pexels-photo-34925667.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"mosque-4",name:"قاعة صلاة وزخارف عربية",category:"mosques",credit:"Omar Ramadan",page:"https://www.pexels.com/photo/interior-of-mosque-prayer-area-with-arabic-calligraphy-34317177/",src:"https://images.pexels.com/photos/34317177/pexels-photo-34317177.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"mosque-5",name:"عمارة إسلامية ونوافذ زجاجية",category:"mosques",credit:"Mohammed Alim",page:"https://www.pexels.com/photo/elegant-islamic-architecture-with-stained-glass-windows-31607767/",src:"https://images.pexels.com/photos/31607767/pexels-photo-31607767.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"prayer-3",name:"سبحة وكتب إسلامية",category:"prayer",credit:"AmirHadi Manavi Moghadam",page:"https://www.pexels.com/photo/intricate-islamic-prayer-beads-on-quran-books-29183998/",src:"https://images.pexels.com/photos/29183998/pexels-photo-29183998.jpeg?auto=compress&cs=tinysrgb&w=1000"}
  ];
  const labels={mosques:"المساجد والعمارة",quran:"المصحف والقرآن",prayer:"السبح وأجواء الذكر"};
  const STORAGE="islamiyat-gallery-favorites-v1";
  let favorites=new Set();
  try { const saved=JSON.parse(localStorage.getItem(STORAGE)||"[]"); if(Array.isArray(saved)) favorites=new Set(saved); } catch {}
  const grid=$("library-grid"), modal=$("image-modal");
  function save(){try{localStorage.setItem(STORAGE,JSON.stringify([...favorites]));}catch{}}
  function render(){
    const term=$("search-input").value.trim().toLocaleLowerCase();
    const category=$("category-filter").value, onlyFav=$("favorites-filter").getAttribute("aria-pressed")==="true";
    const visible=images.filter(item=>(category==="all"||item.category===category)&&(!onlyFav||favorites.has(item.id))&&(!term||(item.name+" "+labels[item.category]+" "+item.credit).toLocaleLowerCase().includes(term)));
    $("image-count").textContent=String(images.length); $("favorite-count").textContent=String(favorites.size);
    grid.replaceChildren();
    if(!visible.length){const empty=document.createElement("article");empty.className="empty-state";const h=document.createElement("h3"),p=document.createElement("p");h.textContent="لا توجد صور مطابقة";p.textContent="غيّر التصنيف أو كلمة البحث، أو ألغِ تصفية المفضلة.";empty.append(h,p);grid.append(empty);return;}
    visible.forEach(item=>{
      const card=document.createElement("article");card.className="image-card";
      const open=document.createElement("button");open.type="button";open.className="gallery-image-button";open.setAttribute("aria-label","عرض "+item.name);
      const img=document.createElement("img");img.src=item.src;img.alt=item.name;img.loading="lazy";img.decoding="async";
      img.addEventListener("error",()=>{img.alt="تعذر تحميل الصورة؛ افتح صفحة المصدر للتحقق.";img.classList.add("image-unavailable");},{once:true});
      open.append(img);open.addEventListener("click",()=>showImage(item));
      const meta=document.createElement("div");meta.className="image-meta";const title=document.createElement("strong"),tag=document.createElement("small");title.textContent=item.name;tag.textContent=labels[item.category]+" · تصوير "+item.credit;meta.append(title,tag);
      const actions=document.createElement("div");actions.className="image-actions";
      const fav=document.createElement("button");fav.type="button";fav.textContent=favorites.has(item.id)?"♥ محفوظة":"♡ المفضلة";fav.setAttribute("aria-pressed",String(favorites.has(item.id)));fav.addEventListener("click",()=>{favorites.has(item.id)?favorites.delete(item.id):favorites.add(item.id);save();render();});
      const source=document.createElement("a");source.href=item.page;source.target="_blank";source.rel="noopener noreferrer";source.textContent="المصدر والترخيص";source.setAttribute("aria-label","صفحة الصورة والترخيص: "+item.name);
      actions.append(fav,source);card.append(open,meta,actions);grid.append(card);
    });
  }
  function showImage(item){$("modal-image").src=item.src;$("modal-image").alt=item.name;$("modal-caption").textContent=item.name+" — تصوير "+item.credit;$("modal-source").href=item.page;modal.hidden=false;$("modal-close").focus();}
  function closeModal(){modal.hidden=true;$("modal-image").removeAttribute("src");}
  $("search-input").addEventListener("input",render);$("category-filter").addEventListener("change",render);
  $("favorites-filter").addEventListener("click",event=>{const active=event.currentTarget.getAttribute("aria-pressed")!=="true";event.currentTarget.setAttribute("aria-pressed",String(active));event.currentTarget.textContent=active?"♥ عرض الكل":"♡ المفضلة فقط";render();});
  $("modal-close").addEventListener("click",closeModal);modal.addEventListener("click",event=>{if(event.target===modal)closeModal();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!modal.hidden)closeModal();});
  $("prepare-prompt").addEventListener("click",async()=>{
    const prompt=["أنشئ تصميماً بصرياً إسلامياً أصيلاً عالي الجودة.","نوع العمل: "+$("design-type").value+".","المقاس: "+$("design-ratio").value+".","الوصف: "+($("design-description").value.trim()||"لوحة متوازنة وهادئة بتفاصيل هندسية راقية."),"الهوية: ألوان رصاصية وفحمية مع لمسات ذهبية معتدلة، تكوين متزن، جودة عالية.","لا تكتب آيات قرآنية أو أحاديث داخل الصورة، ولا تجسد الأنبياء والرسل، واترك مساحة لإضافة النص يدوياً بعد التحقق."].join("\n");
    const status=$("prompt-status");try{await navigator.clipboard.writeText(prompt);status.textContent="تم نسخ وصف التصميم. هذه الأداة لا تولّد الصور.";}catch{status.textContent="تعذر النسخ التلقائي؛ تحقق من أذونات الحافظة في المتصفح.";}
  });
  $("year").textContent=String(new Date().getFullYear());render();
})();