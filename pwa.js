"use strict";
(() => {
  const installButton = document.getElementById("install-app");
  if (!installButton) return;

  let deferredPrompt = null;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  const supportsInstallApi = typeof navigator.install === "function";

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

  // Always show the install entry point on mobile. Browsers that support
  // beforeinstallprompt get the native prompt; others get clear manual steps.
  installButton.hidden = false;

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    installButton.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installButton.hidden = true;
    installButton.textContent = "تم تثبيت إسلاميات";
  });

  installButton.addEventListener("click", async () => {
    if (isIOS) {
      alert("لتثبيت إسلاميات على iPhone أو iPad:\n1- افتح الموقع في Safari.\n2- اضغط زر المشاركة.\n3- اختر «إضافة إلى الشاشة الرئيسية».\n4- اضغط «إضافة».");
      return;
    }

    try {
      if (supportsInstallApi) {
        await navigator.install();
        installButton.hidden = true;
        return;
      }

      if (deferredPrompt) {
        const promptEvent = deferredPrompt;
        deferredPrompt = null;
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === "accepted") {
          installButton.hidden = true;
        } else {
          installButton.hidden = true;
          alert("لم يتم التثبيت. يمكنك المحاولة من قائمة Chrome ⋮ ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».");
        }
        return;
      }

      alert("لتثبيت إسلاميات على هاتفك: افتح قائمة Chrome ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». وافق على الإضافة ليظهر التطبيق على شاشة هاتفك.");
    } catch (error) {
      console.warn("Islamiyat install request:", error);
      alert("تعذر بدء التثبيت الآن. افتح قائمة Chrome ⋮ واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».");
    }
  });
})();