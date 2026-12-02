"use strict";
(() => {
  const $ = id => document.getElementById(id);
  // الصور وروابط صفحات أصحابها كما هي موثقة في قسم اعتمادات الصور بالموقع.
  const images = [
    {id:"mosque-interior",name:"جمال العمارة داخل المسجد",category:"mosques",author:"Ayşegül Aytören",page:"https://www.pexels.com/photo/intricate-islamic-architecture-of-mosque-interior-34219158/",src:"https://images.pexels.com/photos/34219158/pexels-photo-34219158/free-photo-of-intricate-islamic-architecture-of-mosque-interior.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"mosque-courtyard",name:"ساحة مسجد بعمارة عربية",category:"mosques",author:"Ali Akdemir",page:"https://www.pexels.com/photo/beautiful-mosque-courtyard-with-arabic-architecture-36025126/",src:"https://images.pexels.com/photos/36025126/pexels-photo-36025126/free-photo-of-beautiful-mosque-courtyard-with-arabic-architecture.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"historic-mosque",name:"مئذنة وقبة مسجد تاريخي",category:"mosques",author:"Agung Pandit Wiguna",page:"https://www.pexels.com/photo/majestic-minaret-and-dome-of-historic-mosque-34967371/",src:"https://images.pexels.com/photos/34967371/pexels-photo-34967371/free-photo-of-majestic-minaret-and-dome-of-historic-mosque.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"cairo-mosque",name:"فناء تاريخي في القاهرة",category:"mosques",author:"Mido Makasardi",page:"https://www.pexels.com/photo/historic-courtyard-in-cairo-with-islamic-architecture-35048659/",src:"https://images.pexels.com/photos/35048659/pexels-photo-35048659/free-photo-of-historic-courtyard-in-cairo-with-islamic-architecture.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"kaaba",name:"الكعبة المشرفة والمسجد الحرام",category:"haramain",author:"Earth Photart",page:"https://www.pexels.com/photo/kaaba-at-masjid-al-haram-in-mecca-saudi-arabia-35269082/",src:"https://images.pexels.com/photos/35269082/pexels-photo-35269082/free-photo-of-kaaba-at-masjid-al-haram-in-mecca-saudi-arabia.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"haram-aerial",name:"المسجد الحرام من منظر علوي",category:"haramain",author:"Earth Photart",page:"https://www.pexels.com/photo/aerial-view-of-masjid-al-haram-in-mecca-35332382/",src:"https://images.pexels.com/photos/35332382/pexels-photo-35332382/free-photo-of-aerial-view-of-masjid-al-haram-in-mecca.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"prophets-mosque",name:"المسجد النبوي والقبة الخضراء",category:"haramain",author:"ruveyda yigiter",page:"https://www.pexels.com/photo/prophet-s-mosque-in-madinah-with-green-dome-36783031/",src:"https://images.pexels.com/photos/36783031/pexels-photo-36783031/free-photo-of-prophet-s-mosque-in-madinah-with-green-dome.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"open-quran",name:"مصحف مفتوح للقراءة",category:"mushaf",author:"Zeynep Sude Emek",page:"https://www.pexels.com/photo/close-up-of-opened-koran-book-20784676/",src:"https://images.pexels.com/photos/20784676/pexels-photo-20784676/free-photo-of-close-up-of-opened-koran-book.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"geometric-pattern",name:"زخرفة هندسية إسلامية",category:"ornament",author:"Mohammed Alim",page:"https://www.pexels.com/photo/intricate-islamic-geometric-pattern-detail-32820935/",src:"https://images.pexels.com/photos/32820935/pexels-photo-32820935/free-photo-of-intricate-islamic-geometric-pattern-detail.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"arabesque-dome",name:"زخارف وقبة بنقوش إسلامية",category:"ornament",author:"Rüveyda Akkaya",page:"https://www.pexels.com/photo/arabic-calligraphy-on-ornate-geometric-dome-29607829/",src:"https://images.pexels.com/photos/29607829/pexels-photo-29607829/free-photo-of-arabic-calligraphy-on-ornate-geometric-dome.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"calligraphy-wall",name:"خط عربي على جدار مزخرف",category:"calligraphy",author:"Rustam",page:"https://www.pexels.com/photo/intricate-islamic-calligraphy-on-decorative-wall-37818121/",src:"https://images.pexels.com/photos/37818121/pexels-photo-37818121/free-photo-of-intricate-islamic-calligraphy-on-decorative-wall.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"calligraphy-panel",name:"خط وزخرفة على لوحة خشبية",category:"calligraphy",author:"M. Omar",page:"https://www.pexels.com/photo/intricate-islamic-calligraphy-and-geometric-design-32025577/",src:"https://images.pexels.com/photos/32025577/pexels-photo-32025577/free-photo-of-intricate-islamic-calligraphy-and-geometric-design.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"mosque-garden",name:"حديقة مسجد هادئة",category:"nature",author:"Rüveyda Akkaya",page:"https://www.pexels.com/photo/beautiful-mosque-garden-with-minaret-view-39372290/",src:"https://images.pexels.com/photos/39372290/pexels-photo-39372290/free-photo-of-beautiful-mosque-garden-with-minaret-view.jpeg?auto=compress&cs=tinysrgb&w=1000"},
    {id:"courtyard-garden",name:"حديقة فناء مسجد في إسطنبول",category:"nature",author:"Abdullah Öğük",page:"https://www.pexels.com/photo/serene-courtyard-garden-at-istanbul-mosque-32033220/",src:"https://images.pexels.com/photos/32033220/pexels-photo-32033220/free-photo-of-serene-courtyard-garden-at-istanbul-mosque.jpeg?auto=compress&cs=tinysrgb&w=1000"}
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
      const meta=document.createElement("div");meta.className="image-meta";const title=document.createElement("strong"),tag=document.createElement("small");title.textContent=item.name;tag.textContent=labels[item.category]+" · تصوير "+item.credit;const credit=document.createElement("small");credit.textContent="تصوير: "+item.author;meta.append(title,tag,credit);
      const actions=document.createElement("div");actions.className="image-actions";
      const fav=document.createElement("button");fav.type="button";fav.textContent=favorites.has(item.id)?"♥ محفوظة":"♡ المفضلة";fav.setAttribute("aria-pressed",String(favorites.has(item.id)));fav.addEventListener("click",()=>{favorites.has(item.id)?favorites.delete(item.id):favorites.add(item.id);save();render();});
      const source=document.createElement("a");source.href=item.page;source.target="_blank";source.rel="noopener noreferrer";source.textContent="المصدر والترخيص";source.setAttribute("aria-label","صفحة الصورة والترخيص: "+item.name);
      actions.append(fav,source);card.append(open,meta,actions);grid.append(card);
    });
  }
  function showImage(item){$("modal-image").src=item.src;$("modal-image").alt=item.name;$("modal-caption").textContent=item.name+" — تصوير "+item.credit;$("modal-source").href=item.page;$("modal-source").textContent="صفحة الصورة والمصور على Pexels";modal.hidden=false;$("modal-close").focus();}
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