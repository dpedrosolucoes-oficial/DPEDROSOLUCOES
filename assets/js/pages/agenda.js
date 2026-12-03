/* D.PEDRO SOLUÇÕES — Página: Agenda */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['agenda'] = {
    render() {
      const eventos = [
        { icon: 'fas fa-wrench', titulo: 'Visita Técnica', desc: 'Segunda-feira, 10h00 – Instalação CFTV.' },
        { icon: 'fas fa-solar-panel', titulo: 'Instalação Solar', desc: 'Quarta-feira, 09h00 – Cliente Viana.' },
        { icon: 'fas fa-tools', titulo: 'Manutenção', desc: 'Sexta-feira, 14h00 – Condomínio Vila Flor.' },
        { icon: 'fas fa-users', titulo: 'Reunião', desc: 'Sábado, 10h00 – Planeamento semanal.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Configurações<span>/</span>Agenda</div>
            <div class="badge"><i class="fas fa-calendar"></i> Agenda</div>
            <h1>Agenda</h1>
            <p>Gestão de compromissos e visitas técnicas.</p>
          </div></div>

          <div class="card-grid">
            ${eventos.map(e => `
              <div class="info-card">
                <div class="info-card-icon"><i class="${e.icon}"></i></div>
                <h3>${e.titulo}</h3>
                <p>${e.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>`;
    }
  };
})();