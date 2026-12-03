/* D.PEDRO SOLUÇÕES — Página: Comunicação */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['comunicacao'] = {
    render() {
      const items = [
        { icon: 'fab fa-whatsapp', title: 'WhatsApp Business', desc: 'Configuração e automação de atendimento.' },
        { icon: 'fas fa-envelope', title: 'Email Marketing', desc: 'Campanhas e newsletters.' },
        { icon: 'fas fa-sms', title: 'SMS Marketing', desc: 'Envios em massa e notificações.' },
        { icon: 'fas fa-phone-alt', title: 'VoIP', desc: 'Telefonia IP para empresas.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>Comunicação</div>
            <div class="badge"><i class="fas fa-comments"></i> Comunicação</div>
            <h1>Comunicação</h1>
            <p>Soluções de comunicação unificada para a sua empresa.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer melhorar a comunicação da sua empresa?</h3><p>Solicite uma consultoria.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-comments"></i> Contactar</a>
          </div>
        </div>`;
    }
  };
})();