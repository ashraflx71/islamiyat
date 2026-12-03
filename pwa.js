"use strict";
(() => {
  const installButton = document.getElementById("install-app");
  if (!installButton) return;

  let deferredPrompt = null;
  let installInProgress = false;
  const supportsWebInstall = typeof navigator.install === "function";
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

  // Only expose an in-page install control when the browser can actually
  // start its trusted installation flow.
  installButton.hidden = !supportsWebInstall;

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    if (!supportsWebInstall) installButton.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installButton.hidden = true;
    installButton.disabled = true;
  });

  installButton.addEventListener("click", async () => {
    if (installInProgress) return;
    if (!supportsWebInstall && !deferredPrompt) return;

    installInProgress = true;
    installButton.setAttribute("aria-disabled", "true");

    try {
      if (supportsWebInstall) {
        // Must be invoked directly during the user's click activation.
        await navigator.install();
        installButton.hidden = true;
      } else {
        const promptEvent = deferredPrompt;
        deferredPrompt = null;
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === "accepted") {
          installButton.hidden = true;
        } else {
          installButton.hidden = true;
        }
      }
    } catch (error) {
      // Cancellation is a normal user choice. Keep the modern API retryable;
      // the legacy prompt is single-use and will be offered again only if
      // the browser emits another beforeinstallprompt event.
      if (!supportsWebInstall) installButton.hidden = true;
      console.info("Islamiyat installation was not completed:", error);
    } finally {
      installInProgress = false;
      installButton.removeAttribute("aria-disabled");
    }
  });
})();
