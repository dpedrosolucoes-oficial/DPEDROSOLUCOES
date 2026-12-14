'use strict';

const CACHE_VERSION = 'v4.0.0';
const STATIC_CACHE = `dpedro-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `dpedro-dynamic-${CACHE_VERSION}`;

const PRECACHE = [
  './',
  './index.html',
  './admin.html',
  './404.html',
  './offline.html',
  './manifest.webmanifest.json',
  './assets/css/style.css',
  './assets/js/db.js',
  './assets/js/cart.js',
  './assets/js/products-ui.js',
  './assets/js/pwa.js',
  './assets/js/router.js',
  // Páginas SPA
  './assets/js/pages/inicio.js',
  './assets/js/pages/empresa.js',
  './assets/js/pages/solucoes.js',
  './assets/js/pages/loja.js',
  './assets/js/pages/erp.js',
  './assets/js/pages/contactos.js',
  './assets/js/pages/quem-somos.js',
  './assets/js/pages/mercados-verticais.js',
  './assets/js/pages/ajuda.js',
  './assets/js/pages/recrutamento.js',
  './assets/js/pages/indicar.js',
  './assets/js/pages/recursos-indisponiveis.js',
  './assets/js/pages/atualizacoes.js',
  './assets/js/pages/manutencao.js',
  './assets/js/pages/catalogo.js',
  './assets/js/pages/download.js',
  './assets/js/pages/modelos.js',
  './assets/js/pages/cardapio.js',
  './assets/js/pages/assinantes.js',
  './assets/js/pages/OpenAI-APIs.js',
  './assets/js/pages/integracao.js',
  './assets/js/pages/api-dashboard.js',
  './assets/js/pages/code-assistant.js',
  './assets/js/pages/analise.js',
  './assets/js/pages/seo.js',
  './assets/js/pages/dashboard.js',
  './assets/js/pages/dominio.js',
  './assets/js/pages/comunicacao.js',
  './assets/js/pages/rodango.js',
  './assets/js/pages/cursos.js',
  './assets/js/pages/notificacoes.js',
  './assets/js/pages/configuracoes.js',
  './assets/js/pages/dps.js',
  './assets/js/pages/agenda.js',
  './assets/js/pages/removeai.js',
  './assets/js/pages/profile.js',
  './assets/js/pages/login.js',
  './assets/js/pages/logout.js',
  './assets/js/pages/admin.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// ================= INSTALL =================
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(STATIC_CACHE).then(cache =>
      Promise.all(
        PRECACHE.map(url =>
          cache.add(url).catch(() => {
            // Ignora silenciosamente ficheiros em falta (ex: imagens externas)
          })
        )
      )
    )
  );
});

// ================= ACTIVATE =================
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(k => k.startsWith('dpedro-') && !k.endsWith(CACHE_VERSION))
            .map(k => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ================= FETCH =================
self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);

  // Só GET
  if (request.method !== 'GET') return;

  // Ignora extensões de browser
  if (url.protocol === 'chrome-extension:') return;

  // Navegação (HTML) → tenta rede, cai para cache, cai para offline.html
  if (request.mode === 'navigate') {
    e.respondWith(
      fetch(request)
        .then(res => {
          const clone = res.clone();
          caches.open(DYNAMIC_CACHE).then(c => c.put(request, clone));
          return res;
        })
        .catch(() =>
          caches.match(request).then(cached => cached || caches.match('./offline.html'))
        )
    );
    return;
  }

  // Outros recursos → cache-first, com atualização em segundo plano
  e.respondWith(
    caches.match(request).then(cached => {
      const fetchPromise = fetch(request)
        .then(res => {
          if (res && res.status === 200) {
            caches.open(DYNAMIC_CACHE).then(c => c.put(request, res.clone()));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});

// ================= MENSAGENS (skipWaiting forçado) =================
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});