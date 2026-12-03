/* D.PEDRO SOLUÇÕES — Página: Dashboard APIs */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['api-dashboard'] = {
    render() {
      const items = [
        { icon: 'fas fa-key', title: 'Chaves de API', desc: 'Gerir chaves de acesso às APIs.' },
        { icon: 'fas fa-chart-bar', title: 'Métricas', desc: 'Visualizar chamadas, latência e erros.' },
        { icon: 'fas fa-file-code', title: 'Documentação', desc: 'Documentação técnica das APIs disponíveis.' },
        { icon: 'fas fa-shield-alt', title: 'Segurança', desc: 'Autenticação, limites e registos de acesso.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>Dashboard APIs</div>
            <div class="badge"><i class="fas fa-plug"></i> APIs</div>
            <h1>Dashboard APIs</h1>
            <p>Gestão e monitorização das suas APIs.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer acesso ao dashboard?</h3><p>Solicite credenciais de acesso.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-key"></i> Pedir acesso</a>
          </div>
        </div>`;
    }
  };
})();