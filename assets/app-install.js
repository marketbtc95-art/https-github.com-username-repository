(() => {
  if (!("serviceWorker" in navigator)) return;

  const scriptUrl = document.currentScript ? document.currentScript.src : location.href;
  const appBase = new URL("../", scriptUrl);
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(new URL("service-worker.js", appBase), { scope: appBase.pathname })
      .catch(error => console.warn("Market Trader offline support unavailable:", error));
  });

  let installPrompt = null;
  let dismissed = false;
  const showPrompt = () => {
    if (!installPrompt || dismissed || document.getElementById("mt-install-app")) return;
    const bar = document.createElement("aside");
    bar.id = "mt-install-app";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Install Market Trader app");
    bar.innerHTML = '<div class="mt-install-copy"><strong>Market Trader App</strong><span>Install on your Android phone for quick access.</span></div><div class="mt-install-actions"><button type="button" data-install>Install</button><button type="button" data-dismiss aria-label="Dismiss install prompt">Not now</button></div>';
    Object.assign(bar.style, {
      position:"fixed", left:"14px", right:"14px", bottom:"14px", zIndex:"9999",
      display:"flex", alignItems:"center", justifyContent:"space-between", gap:"12px",
      padding:"14px 16px", background:"#0b121d", color:"#f1f5fa", border:"1px solid #22314a",
      borderRadius:"16px", boxShadow:"0 12px 36px rgba(47,35,76,.18)", fontFamily:'"Manrope",system-ui,sans-serif'
    });
    const style = document.createElement("style");
    style.textContent = '#mt-install-app .mt-install-copy{display:grid;gap:3px}#mt-install-app .mt-install-copy strong{color:#e9c46a;font-size:1rem}#mt-install-app .mt-install-copy span{font-size:.88rem}#mt-install-app .mt-install-actions{display:flex;align-items:center;gap:7px;flex-shrink:0}#mt-install-app button{border:0;border-radius:9px;padding:9px 12px;font:700 .9rem "Manrope",system-ui,sans-serif;cursor:pointer}#mt-install-app [data-install]{background:#e9c46a;color:#1a1406}#mt-install-app [data-dismiss]{background:#101a29;color:#f1f5fa}@media(max-width:420px){#mt-install-app{align-items:flex-start;flex-direction:column}#mt-install-app .mt-install-actions{width:100%}}';
    document.head.appendChild(style);
    document.body.appendChild(bar);
    bar.querySelector("[data-install]").addEventListener("click", async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      bar.remove();
    });
    bar.querySelector("[data-dismiss]").addEventListener("click", () => {
      dismissed = true;
      bar.remove();
    });
  };

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    showPrompt();
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    document.getElementById("mt-install-app")?.remove();
  });
})();
