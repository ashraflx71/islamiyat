"use strict";
(() => {
  const DB_NAME = "islamiyat-image-kingdom", STORE = "images", MAX_FILE = 12 * 1024 * 1024;
  const $ = id => document.getElementById(id);
  const grid = $("library-grid");
  let records = [], favoritesOnly = false, objectUrls = [];
  function openDatabase() {
    return new Promise((resolve,reject) => {
      if (!("indexedDB" in window)) return reject(new Error("المتصفح لا يدعم التخزين المحلي المطلوب."));
      const request = indexedDB.open(DB_NAME,1);
      request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE,{keyPath:"id",autoIncrement:true}); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("تعذر فتح المكتبة المحلية."));
    });
  }
  async function write(action) {
    const db = await openDatabase();
    return new Promise((resolve,reject) => {
      const tx = db.transaction(STORE,"readwrite");
      let result;
      try { result = action(tx.objectStore(STORE)); } catch(error) { db.close(); reject(error); return; }
      tx.oncomplete = () => { db.close(); resolve(result); };
      tx.onerror = () => { db.close(); reject(tx.error || new Error("تعذر حفظ التغييرات.")); };
      tx.onabort = () => { db.close(); reject(tx.error || new Error("تم إلغاء العملية.")); };
    });
  }
  async function readAll() {
    const db = await openDatabase();
    return new Promise((resolve,reject) => {
      const tx = db.transaction(STORE,"readonly"), request = tx.objectStore(STORE).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  }
  function categoryName(value) { return ({mosques:"المساجد والعمارة",calligraphy:"الخط والزخرفة",nature:"الطبيعة والتأمل",seasons:"المناسبات الإسلامية",cards:"بطاقات وتصاميم",personal:"صوري الخاصة"})[value] || "صوري الخاصة"; }
  function render() {
    objectUrls.forEach(URL.revokeObjectURL); objectUrls = [];
    const term = $("search-input").value.trim().toLocaleLowerCase(), category = $("category-filter").value;
    const visible = records.filter(item => (!term || item.name.toLocaleLowerCase().includes(term)) && (category === "all" || item.category === category) && (!favoritesOnly || item.favorite));
    $("image-count").textContent = String(records.length);
    $("favorite-count").textContent = String(records.filter(item => item.favorite).length);
    grid.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement("article"); empty.className = "empty-state";
      const title = document.createElement("h3"), p = document.createElement("p");
      title.textContent = records.length ? "لا توجد صور مطابقة" : "مكتبتك بانتظار أول صورة";
      p.textContent = records.length ? "جرّب تغيير كلمة البحث أو التصنيف." : "أضف صورة تملك حق استخدامها لتبدأ مجموعتك الخاصة.";
      empty.append(title,p); grid.append(empty); return;
    }
    visible.sort((a,b) => b.createdAt-a.createdAt).forEach(item => {
      const card = document.createElement("article"); card.className = "image-card";
      const img = document.createElement("img"), url = URL.createObjectURL(item.blob); objectUrls.push(url);
      img.src = url; img.alt = item.name; img.loading = "lazy";
      const meta = document.createElement("div"); meta.className = "image-meta";
      const name = document.createElement("strong"), category = document.createElement("small");
      name.textContent = item.name; category.textContent = categoryName(item.category); meta.append(name,category);
      const actions = document.createElement("div"); actions.className = "image-actions";
      const favorite = document.createElement("button"); favorite.type = "button"; favorite.textContent = item.favorite ? "♥ محفوظة" : "♡ مفضلة"; favorite.setAttribute("aria-pressed",String(Boolean(item.favorite)));
      favorite.addEventListener("click",async () => { await write(store => { const request = store.get(item.id); request.onsuccess = () => { if (request.result) store.put({...request.result,favorite:!request.result.favorite}); }; }); await refresh(); });
      const download = document.createElement("button"); download.type = "button"; download.textContent = "تنزيل";
      download.addEventListener("click",() => { const a = document.createElement("a"); a.href = url; a.download = item.name; a.click(); });
      const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "حذف";
      remove.addEventListener("click",async () => { if (!window.confirm("هل تريد حذف هذه الصورة من مكتبتك المحلية؟")) return; await write(store => store.delete(item.id)); await refresh(); });
      actions.append(favorite,download,remove); card.append(img,meta,actions); grid.append(card);
    });
  }
  async function refresh() { try { records = await readAll(); render(); } catch(error) { grid.textContent = error.message || "تعذر تحميل المكتبة المحلية."; } }
  $("image-upload").addEventListener("change",async event => {
    for (const file of Array.from(event.target.files || [])) {
      if (!/^image\/(jpeg|png|webp)$/i.test(file.type) || file.size > MAX_FILE) { window.alert("تُقبل صور JPG وPNG وWebP حتى 12 ميجابايت للصورة الواحدة."); continue; }
      try { await write(store => store.add({name:file.name.slice(0,120),blob:file,type:file.type,category:$("upload-category").value,favorite:false,createdAt:Date.now()})); }
      catch(error) { window.alert(error.message || "تعذر حفظ الصورة. تحقق من مساحة الجهاز."); break; }
    }
    event.target.value = ""; await refresh();
  });
  $("search-input").addEventListener("input",render);
  $("category-filter").addEventListener("change",render);
  $("favorites-filter").addEventListener("click",event => { favoritesOnly = !favoritesOnly; event.currentTarget.setAttribute("aria-pressed",String(favoritesOnly)); event.currentTarget.textContent = favoritesOnly ? "♥ عرض الكل" : "♡ المفضلة فقط"; render(); });
  $("prepare-prompt").addEventListener("click",async () => {
    const prompt = ["أنشئ تصميماً بصرياً إسلامياً أصيلاً عالي الجودة.","نوع العمل: "+$("design-type").value+".","المقاس: "+$("design-ratio").value+".","الوصف: "+($("design-description").value.trim() || "لوحة متوازنة وهادئة بتفاصيل هندسية راقية."), "الهوية: ألوان رصاصية وفحمية مع لمسات ذهبية معتدلة، تكوين متزن، جودة عالية.","قيود: لا تكتب آيات قرآنية أو أحاديث أو نصوصاً دينية داخل الصورة؛ اترك مساحة فارغة لإضافتها يدوياً بعد التحقق. لا تجسد الأنبياء والرسل، ولا تستخدم شعارات أو أعمالاً محمية."].join("\n");
    const status = $("prompt-status");
    try { await navigator.clipboard.writeText(prompt); status.textContent = "تم نسخ وصف التصميم. لم يتم توليد صورة؛ ربط التوليد الآمن بالخادم خطوة مستقلة لاحقة."; }
    catch { status.textContent = "تعذر النسخ التلقائي. استخدم متصفحاً يدعم الحافظة ثم أعد المحاولة."; }
  });
  $("year").textContent = String(new Date().getFullYear());
  refresh();
  window.addEventListener("pagehide",event => { if (!event.persisted) objectUrls.forEach(URL.revokeObjectURL); });
})();