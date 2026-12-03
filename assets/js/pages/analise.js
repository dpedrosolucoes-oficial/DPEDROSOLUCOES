/* D.PEDRO SOLUÇÕES — Página: Análise */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['analise'] = {
    render() {
      const items = [
        { icon: 'fas fa-chart-line', title: 'Tráfego Web', desc: 'Análise de visitas, origens e comportamento.' },
        { icon: 'fas fa-users', title: 'Público-alvo', desc: 'Demografia, interesses e segmentação.' },
        { icon: 'fas fa-shopping-cart', title: 'E-commerce', desc: 'Conversões, carrinho e taxa de abandono.' },
        { icon: 'fas fa-bullseye', title: 'Campanhas', desc: 'Desempenho de anúncios e ROI.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>Análise</div>
            <div class="badge"><i class="fas fa-chart-bar"></i> Analytics</div>
            <h1>Análise</h1>
            <p>Interpretação de dados para decisões informadas.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer analisar os seus dados?</h3><p>Fale connosco para uma análise personalizada.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-chart-bar"></i> Contactar</a>
          </div>
        </div>`;
    }
  };
})();