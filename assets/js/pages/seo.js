/* D.PEDRO SOLUÇÕES — Página: SEO */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['seo'] = {
    render() {
      const items = [
        { icon: 'fas fa-key', title: 'Palavras-chave', desc: 'Pesquisa e otimização de palavras-chave relevantes.' },
        { icon: 'fas fa-link', title: 'Link Building', desc: 'Construção de autoridade com backlinks de qualidade.' },
        { icon: 'fas fa-file-alt', title: 'Conteúdo', desc: 'Criação de conteúdo otimizado para SEO.' },
        { icon: 'fas fa-tachometer-alt', title: 'Técnico', desc: 'Velocidade, mobile-first e indexação.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>SEO</div>
            <div class="badge"><i class="fas fa-search-plus"></i> SEO</div>
            <h1>SEO</h1>
            <p>Melhore a visibilidade do seu negócio nos motores de busca.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer melhorar o SEO do seu site?</h3><p>Solicite uma auditoria gratuita.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-search-plus"></i> Pedir auditoria</a>
          </div>
        </div>`;
    }
  };
})();