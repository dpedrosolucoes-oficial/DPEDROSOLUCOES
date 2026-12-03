/* D.PEDRO SOLUÇÕES — Página: OpenAI / Tokens IA */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['OpenAI-APIs'] = {
    render() {
      const items = [
        { icon: 'fas fa-comments', title: 'Chatbots', desc: 'Assistentes virtuais para atendimento automático.' },
        { icon: 'fas fa-file-alt', title: 'Análise de Texto', desc: 'Resumo, tradução e classificação automática.' },
        { icon: 'fas fa-image', title: 'Análise de Imagem', desc: 'Reconhecimento de objetos e descrição de imagens.' },
        { icon: 'fas fa-code', title: 'Geração de Código', desc: 'Auxílio no desenvolvimento de software.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>OpenAI</div>
            <div class="badge"><i class="fas fa-robot"></i> IA</div>
            <h1>OpenAI / Tokens IA</h1>
            <p>Integração de inteligência artificial nos seus sistemas.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer integrar IA no seu negócio?</h3><p>Fale connosco para uma solução à medida.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-robot"></i> Pedir orçamento</a>
          </div>
        </div>`;
    }
  };
})();