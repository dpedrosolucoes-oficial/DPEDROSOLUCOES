/* D.PEDRO SOLUÇÕES — Página: Assinantes */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['assinantes'] = {
    render() {
      const planos = [
        { icon: 'fas fa-star', title: 'Plano Básico', desc: 'Manutenção anual + suporte remoto.' },
        { icon: 'fas fa-crown', title: 'Plano Premium', desc: 'Manutenção + suporte prioritário + monitorização 24/7.' },
        { icon: 'fas fa-building', title: 'Plano Empresa', desc: 'Solução personalizada com SLA dedicado.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Produtos<span>/</span>Assinantes</div>
            <div class="badge"><i class="fas fa-users"></i> Assinantes</div>
            <h1>Área de Assinantes</h1>
            <p>Aceda aos serviços e conteúdos exclusivos para assinantes.</p>
          </div></div>

          <div class="card-grid">
            ${planos.map(p => `
              <div class="info-card"><div class="info-card-icon"><i class="${p.icon}"></i></div><h3>${p.title}</h3><p>${p.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Ainda não é assinante?</h3><p>Contacte-nos para conhecer os planos.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-envelope"></i> Contactar</a>
          </div>
        </div>`;
    }
  };
})();