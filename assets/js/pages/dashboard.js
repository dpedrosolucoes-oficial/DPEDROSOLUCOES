/* D.PEDRO SOLUÇÕES — Página: Dashboard de Monitorização */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['dashboard'] = {
    render() {
      const items = [
        { icon: 'fas fa-video', title: 'Câmaras Online', desc: 'Estado e disponibilidade das câmaras.' },
        { icon: 'fas fa-bell', title: 'Alertas', desc: 'Eventos e notificações recentes.' },
        { icon: 'fas fa-solar-panel', title: 'Energia', desc: 'Produção solar e consumo em tempo real.' },
        { icon: 'fas fa-chart-line', title: 'Estatísticas', desc: 'Gráficos de desempenho e histórico.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>Monitoramento</div>
            <div class="badge"><i class="fas fa-tachometer-alt"></i> Monitorização</div>
            <h1>Dashboard de Monitorização</h1>
            <p>Visão geral dos seus sistemas em tempo real.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer monitorizar os seus sistemas?</h3><p>Contacte-nos para configurar o acesso.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-tachometer-alt"></i> Pedir acesso</a>
          </div>
        </div>`;
    }
  };
})();