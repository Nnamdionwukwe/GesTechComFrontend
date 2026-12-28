const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

let initialized = false;
let scriptPromise = null;

export function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById("gsi-script");
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const s = document.createElement("script");
    s.id = "gsi-script";
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = reject;
    document.head.appendChild(s);
  });

  return scriptPromise;
}

export function initGoogleOnce(callback) {
  if (!GOOGLE_CLIENT_ID || !window.google?.accounts?.id) return;
  if (initialized) return;
  initialized = true;

  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback,
    auto_select: false,
    use_fedcm_for_button: true, // avoids COOP postMessage issues in supported browsers
  });
}

export function renderGoogleButton(container, options = {}) {
  if (!container || !window.google?.accounts?.id) return;
  window.google.accounts.id.renderButton(container, {
    type: "standard",
    theme: "outline",
    size: "large",
    text: options.text || "signin_with",
    shape: "rectangular",
    logo_alignment: "left",
    width: container.offsetWidth || 340,
  });
}

export { GOOGLE_CLIENT_ID };
