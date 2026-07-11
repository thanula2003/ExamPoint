let payhereScriptPromise = null;

export function loadPayHereScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("No window."));
  if (window.payhere) return Promise.resolve(window.payhere);

  if (!payhereScriptPromise) {
    payhereScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-payhere-sdk="true"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(window.payhere));
        existing.addEventListener("error", () => reject(new Error("Failed to load PayHere SDK.")));
        return;
      }

      const script = document.createElement("script");
      script.src = "https://www.payhere.lk/lib/payhere.js";
      script.async = true;
      script.dataset.payhereSdk = "true";
      script.onload = () => resolve(window.payhere);
      script.onerror = () => reject(new Error("Failed to load PayHere SDK."));
      document.body.appendChild(script);
    });
  }

  return payhereScriptPromise;
}