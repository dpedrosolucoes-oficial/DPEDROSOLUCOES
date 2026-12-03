/* D.PEDRO SOLUÇÕES — PWA + Tema */
(function(){
  'use strict';

  // Registo do Service Worker
  if('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Instalação PWA
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = document.createElement('button');
    btn.textContent = '📲 Instalar App';
    btn.style.cssText = 'position:fixed;bottom:20px;left:20px;z-index:9999;background:#2563eb;color:#fff;border:none;padding:12px 20px;border-radius:40px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(37,99,235,.4);';
    btn.onclick = async () => {
      if(!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if(outcome === 'accepted') btn.remove();
      deferredPrompt = null;
    };
    document.body.appendChild(btn);
  });

  // Toggle de tema
  window.toggleTheme = function(){
    document.body.classList.toggle('dark');
    DPEDRO.setTheme(document.body.classList.contains('dark') ? 'dark' : 'light');
  };

  // Aplicar tema guardado
  if(DPEDRO.theme() === 'dark') document.body.classList.add('dark');
})();