/* D.PEDRO SOLUÇÕES — Página: Modelos */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['modelos'] = {
    render() {
      const models = [
        { icon: 'fas fa-globe', title: 'Template Website', desc: 'Modelo responsivo para empresas de segurança e tecnologia.' },
        { icon: 'fas fa-id-card', title: 'Cartão de Visita', desc: 'Layout moderno e profissional para cartões.' },
        { icon: 'fas fa-file-alt', title: 'Flyer', desc: 'Modelo de flyer promocional em A5 e A4.' },
        { icon: 'fas fa-image', title: 'Post Redes Sociais', desc: 'Templates para Instagram e Facebook.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Produtos<span>/</span>Modelos</div>
            <div class="badge"><i class="fas fa-clone"></i> Templates</div>
            <h1>Modelos</h1>
            <p>Templates prontos para websites, cartões e materiais gráficos.</p>
          </div></div>

          <div class="card-grid">
            ${models.map(m => `
              <div class="info-card"><div class="info-card-icon"><i class="${m.icon}"></i></div><h3>${m.title}</h3><p>${m.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer um modelo personalizado?</h3><p>A nossa equipa de design pode criar à medida.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-palette"></i> Contactar</a>
          </div>
        </div>`;
    }
  };
})();