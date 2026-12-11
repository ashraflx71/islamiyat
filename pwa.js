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
    // Keep the action visible in an installed app instead of hiding it.
    installButton.hidden = false;
    installButton.disabled = false;
    installButton.textContent = "إسلاميات مثبت بالفعل";
    installButton.setAttribute("aria-label", "تطبيق إسلاميات مثبت بالفعل");
    installButton.addEventListener("click", () => {
      alert("تطبيق إسلاميات مثبت بالفعل على هذا الجهاز. يمكنك فتحه من شاشة الهاتف الرئيسية.");
    });
    return;
  }

  // Keep a visible entry point even when the browser does not expose
  // beforeinstallprompt. The visitor can follow the browser's manual steps.
  installButton.hidden = false;
  installButton.disabled = false;
  installButton.setAttribute("aria-label", "تنزيل أو تثبيت تطبيق إسلاميات على الهاتف");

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
      alert("لتثبيت إسلاميات على هاتف Android:\n1- افتح الموقع في Google Chrome.\n2- اضغط قائمة النقاط الثلاث ⋮ أعلى المتصفح.\n3- اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».\n4- اضغط «تثبيت» أو «إضافة».\n\nبعد التثبيت، افتح التطبيق مرة مع وجود الإنترنت.\n\nلحفظ القرآن كاملًا للقراءة دون إنترنت:\n1- افتح قسم القرآن الكريم مع الإنترنت.\n2- اضغط «حفظ القرآن الكريم كاملًا دون إنترنت».\n3- انتظر رسالة تأكيد اكتمال الحفظ.\n\nيمكنك أيضًا حفظ سورة واحدة من زر تنزيل السورة المحددة. تثبيت التطبيق وحده لا ينزّل الآيات، وملفات التلاوة الصوتية تحتاج إلى الإنترنت.\n\nإذا لم يظهر خيار التثبيت، افتح الموقع مباشرة في Chrome وحدّث الصفحة.");
    } else if (isIOS) {
      alert("لتثبيت إسلاميات على iPhone أو iPad:\n1- افتح الموقع في Safari.\n2- اضغط زر المشاركة.\n3- اختر «إضافة إلى الشاشة الرئيسية».\n4- اضغط «إضافة».\n\nافتح التطبيق مرة مع الإنترنت. ولحفظ القرآن كاملًا دون إنترنت، افتح قسم القرآن مع الإنترنت واضغط «حفظ القرآن الكريم كاملًا دون إنترنت» وانتظر رسالة التأكيد. ملفات التلاوة الصوتية تحتاج إلى الإنترنت.");
    } else {
      alert("افتح قائمة المتصفح وابحث عن «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».\n\nبعد التثبيت، افتح إسلاميات مع الإنترنت. ولحفظ القرآن كاملًا دون إنترنت، افتح قسم القرآن مع الإنترنت واضغط «حفظ القرآن الكريم كاملًا دون إنترنت» وانتظر رسالة التأكيد. ويمكنك حفظ سورة واحدة من زر تنزيل السورة.");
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