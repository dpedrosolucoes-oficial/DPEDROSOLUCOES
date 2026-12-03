/* D.PEDRO SOLUÇÕES — Router SPA (carrega páginas como módulos JS) */
(function () {
  'use strict';

  const PAGES_BASE = 'assets/js/pages/';
  const PAGE_META = {
    inicio:                 { title: 'Início',              icon: 'fa-home',            section: null },
    empresa:                { title: 'Empresa',             icon: 'fa-building',        section: null },
    'quem-somos':           { title: 'Quem Somos',          icon: 'fa-users',           section: 'Empresa' },
    'mercados-verticais':   { title: 'Mercados Verticais',  icon: 'fa-chart-pie',       section: 'Empresa' },
    ajuda:                  { title: 'Sobre e Ajuda',       icon: 'fa-question-circle', section: 'Empresa' },
    contactos:              { title: 'Contactos',           icon: 'fa-address-book',    section: 'Empresa' },
    recrutamento:           { title: 'Recrutamento',        icon: 'fa-user-plus',       section: 'Empresa' },
    indicar:                { title: 'Indique e Ganhe',     icon: 'fa-gift',            section: 'Empresa' },
    'recursos-indisponiveis': { title: 'Recursos',          icon: 'fa-box-open',        section: 'Empresa' },
    atualizacoes:           { title: 'Atualizações',        icon: 'fa-sync-alt',        section: 'Empresa' },
    manutencao:             { title: 'Manutenção',          icon: 'fa-tools',           section: 'Empresa' },
    solucoes:               { title: 'Soluções',            icon: 'fa-cube',            section: null },
    loja:                   { title: 'Loja',                icon: 'fa-store',           section: null },
    erp:                    { title: 'KanawaSoft ERP',      icon: 'fa-desktop',         section: null },
    catalogo:               { title: 'Catálogo',            icon: 'fa-book',            section: 'Produtos' },
    download:               { title: 'Aplicativos',         icon: 'fa-download',        section: 'Produtos' },
    modelos:                { title: 'Modelos',             icon: 'fa-clone',           section: 'Produtos' },
    cardapio:               { title: 'Cardápio',            icon: 'fa-utensils',        section: 'Produtos' },
    assinantes:             { title: 'Assinantes',          icon: 'fa-users',           section: 'Produtos' },
    'OpenAI-APIs':          { title: 'OpenAI / Tokens IA',  icon: 'fa-robot',           section: 'Tecnologia' },
    integracao:             { title: 'Integração',          icon: 'fa-plug',            section: 'Tecnologia' },
    'api-dashboard':        { title: 'Dashboard APIs',      icon: 'fa-plug',            section: 'Tecnologia' },
    'code-assistant':       { title: 'Assistente de Código', icon: 'fa-code',           section: 'Tecnologia' },
    analise:                { title: 'Análise',             icon: 'fa-chart-bar',       section: 'Tecnologia' },
    seo:                    { title: 'SEO',                 icon: 'fa-search-plus',     section: 'Tecnologia' },
    dashboard:              { title: 'Monitoramento',       icon: 'fa-tachometer-alt',  section: 'Tecnologia' },
    dominio:                { title: 'Domínio',             icon: 'fa-globe',           section: 'Tecnologia' },
    comunicacao:            { title: 'Comunicação',         icon: 'fa-comments',        section: 'Tecnologia' },
    rodango:                { title: 'Rodango',             icon: 'fa-comments',        section: 'Tecnologia' },
    cursos:                 { title: 'Cursos',              icon: 'fa-graduation-cap',  section: 'Comunidade' },
    notificacoes:           { title: 'Notificações',        icon: 'fa-bell',            section: 'Comunidade' },
    configuracoes:          { title: 'Configurações',       icon: 'fa-sliders-h',       section: 'Configurações' },
    dps:                    { title: 'Dashboard DPS',       icon: 'fa-home',            section: 'Configurações' },
    agenda:                 { title: 'Agenda',              icon: 'fa-calendar',        section: 'Configurações' },
    removeai:               { title: 'Remoção de Fundo',    icon: 'fa-eraser',          section: 'Configurações' },
    profile:                { title: 'Perfil',              icon: 'fa-user',            section: 'Configurações' },
    login:                  { title: 'Login',               icon: 'fa-sign-in-alt',     section: 'Configurações' },
    logout:                 { title: 'Logout',              icon: 'fa-sign-out-alt',    section: 'Configurações' },
    admin:                  { title: 'Admin',               icon: 'fa-lock',            section: null }
  };

  const cache = {};
  let current = null;

  function setMeta(pageKey) {
    const meta = PAGE_META[pageKey] || { title: pageKey };
    document.title = `${meta.title} — D.PEDRO SOLUÇÕES`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', `${meta.title} — D.PEDRO SOLUÇÕES. Tecnologia, Segurança & Energia em Angola.`);
  }

  function highlightMenu(pageKey) {
    document.querySelectorAll('.nav-menu > li > a').forEach(a => a.classList.remove('active'));
    const link = document.querySelector(`.nav-menu a[data-page="${pageKey}"]`);
    if (link) link.classList.add('active');
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function loadPage(pageKey) {
    if (!PAGE_META[pageKey]) {
      pageKey = 'inicio';
    }
    const container = document.getElementById('pageContainer');
    if (!container) return;

    // Feedback visual de carregamento
    container.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;min-height:60vh;flex-direction:column;gap:1rem;">
        <i class="fas fa-circle-notch fa-spin" style="font-size:2.5rem;color:var(--primary-light);"></i>
        <p style="color:var(--text-muted);">A carregar...</p>
      </div>`;

    try {
      // 1) Se já está em cache, usa
      if (!cache[pageKey]) {
        // 2) Carrega o módulo JS dinamicamente
        await new Promise((resolve, reject) => {
          const existing = document.querySelector(`script[data-page-module="${pageKey}"]`);
          if (existing) { resolve(); return; }
          const s = document.createElement('script');
          s.src = `${PAGES_BASE}${pageKey}.js`;
          s.dataset.pageModule = pageKey;
          s.onload = resolve;
          s.onerror = () => reject(new Error(`Falha ao carregar ${pageKey}.js`));
          document.head.appendChild(s);
        });

        // 3) O módulo deve registar-se em window.__PAGES__
        const mod = window.__PAGES__ && window.__PAGES__[pageKey];
        if (!mod || typeof mod.render !== 'function') {
          throw new Error(`Módulo "${pageKey}" não expôs render()`);
        }
        cache[pageKey] = mod;
      }

      const mod = cache[pageKey];

      // 4) Inicializa estado (opcional)
      if (typeof mod.init === 'function') {
        await mod.init();
      }

      // 5) Renderiza HTML
      const html = typeof mod.render === 'function' ? mod.render() : '';
      container.innerHTML = html;

      // 6) Callback pós-render (opcional)
      if (typeof mod.afterRender === 'function') {
        mod.afterRender();
      }

      current = pageKey;
      setMeta(pageKey);
      highlightMenu(pageKey);
      scrollTop();
    } catch (err) {
      console.error(err);
      container.innerHTML = `
        <div class="container" style="padding:4rem 5%;text-align:center;">
          <i class="fas fa-exclamation-triangle" style="font-size:3rem;color:var(--warning);margin-bottom:1rem;"></i>
          <h2>Não foi possível carregar a página</h2>
          <p style="color:var(--text-muted);margin:1rem 0;">${err.message}</p>
          <a href="#inicio" class="btn btn-primary"><i class="fas fa-home"></i> Voltar ao início</a>
        </div>`;
    }
  }

  function navigate(pageKey) {
    const hash = `#${pageKey}`;
    if (location.hash === hash) {
      loadPage(pageKey);
    } else {
      location.hash = pageKey;
    }
  }

  // Detetar mudança de hash
  window.addEventListener('hashchange', () => {
    const pageKey = location.hash.replace('#', '').split('?')[0] || 'inicio';
    loadPage(pageKey);
  });

  // API pública
  window.Router = {
    navigate,
    loadPage,
    get current() { return current; }
  };

  // Aliases globais para compatibilidade com botões existentes
  window.navigate = navigate;

  // Carregar página inicial após DOMContentLoaded
  document.addEventListener('DOMContentLoaded', () => {
    const pageKey = location.hash.replace('#', '').split('?')[0] || 'inicio';
    loadPage(pageKey);
  });
})();