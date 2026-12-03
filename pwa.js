"use strict";
(() => {
  const installButton = document.getElementById("install-app");
  if (!installButton) return;

  let deferredPrompt = null;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if ("serviceWorker" in navigator) {
    const registerServiceWorker = () => {
      navigator.serviceWorker.register("./sw.js")
        .catch(error => console.warn("Islamiyat service worker:", error));
    };
    if (document.readyState === "complete") registerServiceWorker();
    else window.addEventListener("load", registerServiceWorker, { once: true });
  }

  if (isStandalone) {
    installButton.hidden = true;
    return;
  }

  // Keep a visible manual-install action even when Chrome does not emit
  // beforeinstallprompt (for example, before its installability checks finish).
  installButton.hidden = false;

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    installButton.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installButton.textContent = "تم تثبيت إسلاميات";
    installButton.disabled = true;
  });

  installButton.addEventListener("click", async () => {
    if (isIOS) {
      alert("لتثبيت إسلاميات على iPhone أو iPad:\n1- افتح الموقع في Safari.\n2- اضغط زر المشاركة.\n3- اختر «إضافة إلى الشاشة الرئيسية».\n4- اضغط «إضافة».");
      return;
    }

    if (deferredPrompt) {
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === "accepted") {
          installButton.hidden = true;
        } else {
          alert("لم يتم التثبيت. يمكنك اختيار «تثبيت التطبيق» من قائمة Chrome ⋮.");
        }
      } catch (error) {
        console.warn("Islamiyat install prompt:", error);
        alert("تعذر فتح نافذة التثبيت. افتح قائمة Chrome ⋮ واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».");
      }
      return;
    }

    alert("لتثبيت إسلاميات على هاتف Android:\n1- افتح الموقع في Google Chrome.\n2- اضغط قائمة النقاط الثلاث ⋮ أعلى المتصفح.\n3- اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».\n4- اضغط «تثبيت» أو «إضافة».\n\nالتثبيت يضيف الموقع إلى هاتفك، ولا ينزّل ملفات القرآن.");
  });
})();
