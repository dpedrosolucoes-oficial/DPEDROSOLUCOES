/* D.PEDRO SOLUÇÕES — Página: Dashboard DPS */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['dps'] = {
    render() {
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Configurações<span>/</span>Dashboard</div>
            <div class="badge"><i class="fas fa-home"></i> Painel</div>
            <h1>Dashboard DPS</h1>
            <p>Bem-vindo ao painel de controlo da D.PEDRO SOLUÇÕES.</p>
          </div></div>

          <div class="metric-grid">
            <div class="metric-card"><div class="label">Sistemas Ativos</div><div class="value">12</div></div>
            <div class="metric-card" style="border-left-color:var(--warning)"><div class="label">Alertas</div><div class="value">3</div></div>
            <div class="metric-card" style="border-left-color:var(--primary-light)"><div class="label">Agenda</div><div class="value">5</div></div>
            <div class="metric-card" style="border-left-color:var(--success)"><div class="label">Relatórios</div><div class="value">8</div></div>
          </div>

          <div class="cta-block">
            <div><h3>Precisa de suporte?</h3><p>A nossa equipa está disponível.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-headset"></i> Contactar suporte</a>
          </div>
        </div>`;
    }
  };
})();