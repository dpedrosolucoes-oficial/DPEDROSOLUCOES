/* D.PEDRO SOLUÇÕES — Página: Configurações */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['configuracoes'] = {
    render() {
      const items = [
        { icon: 'fas fa-user', title: 'Perfil', desc: 'Dados pessoais e preferências.', href: '#profile' },
        { icon: 'fas fa-bell', title: 'Notificações', desc: 'Escolha os alertas que deseja receber.', href: '#notificacoes' },
        { icon: 'fas fa-lock', title: 'Segurança', desc: 'Alterar palavra-passe e autenticação.', href: '#profile' },
        { icon: 'fas fa-palette', title: 'Aparência', desc: 'Tema claro/escuro e idioma.', href: '#' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Configurações</div>
            <div class="badge"><i class="fas fa-sliders-h"></i> Sistema</div>
            <h1>Configurações</h1>
            <p>Personalize a sua experiência na plataforma.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <a href="${i.href}" style="text-decoration:none;color:inherit;">
                <div class="info-card">
                  <div class="info-card-icon"><i class="${i.icon}"></i></div>
                  <h3>${i.title}</h3>
                  <p>${i.desc}</p>
                </div>
              </a>
            `).join('')}
          </div>
        </div>`;
    }
  };
})();