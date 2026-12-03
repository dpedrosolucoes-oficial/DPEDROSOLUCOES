/* D.PEDRO SOLUÇÕES — Página: Aplicativos */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['download'] = {
    render() {
      const apps = [
        { icon: 'fab fa-android', title: 'Android – CFTV', desc: 'App para visualização de câmaras em Android.' },
        { icon: 'fab fa-apple', title: 'iOS – CFTV', desc: 'App para visualização de câmaras em iPhone/iPad.' },
        { icon: 'fas fa-solar-panel', title: 'App Solar', desc: 'Monitorização de produção dos painéis solares.' },
        { icon: 'fas fa-map-pin', title: 'App GPS', desc: 'Rastreamento veicular em tempo real.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Produtos<span>/</span>Downloads</div>
            <div class="badge"><i class="fas fa-download"></i> Downloads</div>
            <h1>Aplicativos</h1>
            <p>Descarregue as aplicações para monitorização dos seus sistemas.</p>
          </div></div>

          <div class="card-grid">
            ${apps.map(a => `
              <div class="info-card"><div class="info-card-icon"><i class="${a.icon}"></i></div><h3>${a.title}</h3><p>${a.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Precisa de ajuda com a instalação?</h3><p>A nossa equipa pode ajudar.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-headset"></i> Falar connosco</a>
          </div>
        </div>`;
    }
  };
})();