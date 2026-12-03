/* D.PEDRO SOLUÇÕES — Página: Cardápio de Serviços */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['cardapio'] = {
    render() {
      const itens = [
        { icon: 'fas fa-video', title: 'Instalação CFTV', desc: 'A partir de 25.000 Kz por câmara (inclui instalação).' },
        { icon: 'fas fa-solar-panel', title: 'Instalação Solar', desc: 'A partir de 80.000 Kz (mão de obra por kW).' },
        { icon: 'fas fa-network-wired', title: 'Rede Estruturada', desc: 'A partir de 15.000 Kz por ponto de rede.' },
        { icon: 'fas fa-tools', title: 'Manutenção', desc: 'A partir de 20.000 Kz por visita técnica.' },
        { icon: 'fas fa-print', title: 'Impressão', desc: 'Flyers A5 desde 5.000 Kz (500 unidades).' },
        { icon: 'fas fa-laptop-code', title: 'Website', desc: 'A partir de 150.000 Kz (site institucional).' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Produtos<span>/</span>Cardápio</div>
            <div class="badge"><i class="fas fa-utensils"></i> Serviços</div>
            <h1>Cardápio de Serviços</h1>
            <p>Tabela de preços indicativos dos nossos serviços.</p>
          </div></div>

          <div class="card-grid">
            ${itens.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Preços sob orçamento</h3><p>Cada projeto é único. Solicite um orçamento detalhado.</p></div>
            <a href="https://wa.me/244946299834" target="_blank" class="btn btn-primary"><i class="fas fa-calculator"></i> Pedir orçamento</a>
          </div>
        </div>`;
    }
  };
})();