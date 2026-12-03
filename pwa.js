"use strict";
(() => {
  const installButton = document.getElementById("install-app");
  if (!installButton) return;

  let deferredPrompt = null;
  let promptAttempted = false;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const isAndroid = /android/i.test(navigator.userAgent);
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

  installButton.hidden = false;
  installButton.setAttribute("aria-label", "تثبيت تطبيق إسلاميات على الهاتف");

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    installButton.hidden = false;
    installButton.textContent = "⬇ تثبيت تطبيق إسلاميات";
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installButton.textContent = "تم تثبيت إسلاميات";
    installButton.disabled = true;
    installButton.hidden = false;
  });

  const showManualSteps = () => {
    if (isIOS) {
      alert("لتثبيت إسلاميات على iPhone أو iPad:\\n1- افتح الموقع في Safari.\\n2- اضغط زر المشاركة.\\n3- اختر «إضافة إلى الشاشة الرئيسية».\\n4- اضغط «إضافة».");
    } else if (isAndroid) {
      alert("لتثبيت إسلاميات على هاتف Android:\\n1- افتح قائمة Chrome ⋮ أعلى الشاشة.\\n2- اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».\\n3- اضغط «تثبيت» أو «إضافة».\\n\\nإذا لم يظهر خيار التثبيت، حدّث الصفحة وافتحها من Google Chrome مباشرة.");
    } else {
      alert("افتح قائمة المتصفح وابحث عن «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».");
    }
  };

  installButton.addEventListener("click", async () => {
    if (!deferredPrompt || promptAttempted) {
      showManualSteps();
      return;
    }

    const promptEvent = deferredPrompt;
    deferredPrompt = null;
    promptAttempted = true;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice && choice.outcome === "accepted") {
        installButton.textContent = "جارٍ تثبيت إسلاميات...";
      } else {
        promptAttempted = false;
        showManualSteps();
      }
    } catch (error) {
      console.warn("Islamiyat install prompt:", error);
      promptAttempted = false;
      showManualSteps();
    }
  });
})();
