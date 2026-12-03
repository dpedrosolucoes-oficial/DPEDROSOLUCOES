/* D.PEDRO SOLUÇÕES — Página: Integração */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['integracao'] = {
    render() {
      const items = [
        { icon: 'fas fa-video', title: 'CFTV + Alarme', desc: 'Integração entre câmaras e centrais de alarme.' },
        { icon: 'fas fa-fingerprint', title: 'Acesso + RH', desc: 'Integração do controlo de acesso com sistemas de RH.' },
        { icon: 'fas fa-solar-panel', title: 'Solar + Rede', desc: 'Gestão integrada de energia solar e rede elétrica.' },
        { icon: 'fas fa-globe', title: 'Web + CRM', desc: 'Integração de websites com sistemas CRM.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>Integração</div>
            <div class="badge"><i class="fas fa-plug"></i> Integração</div>
            <h1>Integração de Sistemas</h1>
            <p>Conectamos as suas plataformas e equipamentos.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Precisa de integrar sistemas?</h3><p>Fale connosco.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-plug"></i> Contactar</a>
          </div>
        </div>`;
    }
  };
})();