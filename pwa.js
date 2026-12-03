"use strict";
(() => {
  const installButton = document.getElementById("install-app");
  if (!installButton) return;

  let deferredPrompt = null;
  let installInProgress = false;
  const isAndroid = /android/i.test(navigator.userAgent);
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if ("serviceWorker" in navigator) {
    const registerServiceWorker = () => {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
        .then(registration => registration.update().catch(() => undefined))
        .catch(error => console.warn("Islamiyat service worker:", error));
    };
    if (document.readyState === "complete") registerServiceWorker();
    else window.addEventListener("load", registerServiceWorker, { once: true });
  }

  if (isStandalone) {
    installButton.hidden = true;
    return;
  }

  // Keep a visible entry point even when the browser does not expose
  // beforeinstallprompt. The visitor can follow the browser's manual steps.
  installButton.hidden = false;
  installButton.disabled = false;
  installButton.setAttribute("aria-label", "تثبيت تطبيق إسلاميات على الهاتف");

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    installButton.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installButton.textContent = "تم تثبيت إسلاميات";
    installButton.disabled = true;
    installButton.hidden = false;
  });

  const showManualSteps = () => {
    if (isAndroid) {
      alert("لتثبيت إسلاميات على هاتف Android:\n1- افتح الموقع في Google Chrome.\n2- اضغط قائمة النقاط الثلاث ⋮ أعلى المتصفح.\n3- اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».\n4- اضغط «تثبيت» أو «إضافة».\n\nإذا لم يظهر الخيار، حدّث الصفحة وتأكد أنك تفتح الموقع من Chrome مباشرة.");
    } else if (isIOS) {
      alert("لتثبيت إسلاميات على iPhone أو iPad:\n1- افتح الموقع في Safari.\n2- اضغط زر المشاركة.\n3- اختر «إضافة إلى الشاشة الرئيسية».\n4- اضغط «إضافة».");
    } else {
      alert("افتح قائمة المتصفح وابحث عن «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».");
    }
  };

  installButton.addEventListener("click", async () => {
    if (installInProgress) return;
    installInProgress = true;
    installButton.setAttribute("aria-disabled", "true");

    try {
      if (deferredPrompt) {
        const promptEvent = deferredPrompt;
        deferredPrompt = null;
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === "accepted") {
          installButton.textContent = "جارٍ تثبيت إسلاميات...";
        } else {
          showManualSteps();
        }
      } else {
        showManualSteps();
      }
    } catch (error) {
      console.warn("Islamiyat installation prompt:", error);
      showManualSteps();
    } finally {
      installInProgress = false;
      installButton.removeAttribute("aria-disabled");
    }
  });
})();