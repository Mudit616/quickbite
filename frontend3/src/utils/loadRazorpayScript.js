// src/utils/loadRazorpayScript.js
//
// Lazily loads Razorpay's Checkout widget script (only when the user
// actually selects/pays with Razorpay, not on every page load).
// Cached via a module-level promise so repeated calls (e.g. a retried
// payment) don't inject the <script> tag more than once.

let loadPromise = null;

/** Resolves true once window.Razorpay is available, false if the script failed to load (e.g. offline). */
export function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      loadPromise = null; // allow retrying on a later attempt
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return loadPromise;
}
