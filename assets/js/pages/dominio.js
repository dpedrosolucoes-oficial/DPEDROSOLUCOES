/* D.PEDRO SOLUÇÕES — Página: Domínio */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['dominio'] = {
    render() {
      const items = [
        { icon: 'fas fa-globe', title: 'Registo .com / .ao', desc: 'Registo de domínios nacionais e internacionais.' },
        { icon: 'fas fa-server', title: 'Hospedagem', desc: 'Planos de alojamento com SSL gratuito.' },
        { icon: 'fas fa-envelope', title: 'Email Profissional', desc: 'Contas de email com o seu domínio.' },
        { icon: 'fas fa-shield-alt', title: 'Segurança', desc: 'Certificados SSL e proteção DDoS.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>Domínio</div>
            <div class="badge"><i class="fas fa-globe"></i> Domínio</div>
            <h1>Domínio & Hospedagem</h1>
            <p>Registo de domínios e alojamento web.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer registar o seu domínio?</h3><p>Fale connosco.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-globe"></i> Contactar</a>
          </div>
        </div>`;
    }
  };
})();