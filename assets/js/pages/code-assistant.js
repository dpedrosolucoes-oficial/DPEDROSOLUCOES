/* D.PEDRO SOLUÇÕES — Página: Assistente de Código */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['code-assistant'] = {
    render() {
      const items = [
        { icon: 'fas fa-bug', title: 'Correção de Bugs', desc: 'Identificação e sugestão de correções automáticas.' },
        { icon: 'fas fa-magic', title: 'Geração de Código', desc: 'Criação de funções e componentes a partir de descrição.' },
        { icon: 'fas fa-book', title: 'Documentação', desc: 'Geração automática de comentários e documentação.' },
        { icon: 'fas fa-language', title: 'Conversão de Linguagem', desc: 'Tradução de código entre linguagens.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>Assistente Código</div>
            <div class="badge"><i class="fas fa-code"></i> Dev</div>
            <h1>Assistente de Código</h1>
            <p>Acelere o desenvolvimento com apoio de IA.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer experimentar o assistente?</h3><p>Fale connosco para obter acesso.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-code"></i> Pedir acesso</a>
          </div>
        </div>`;
    }
  };
})();