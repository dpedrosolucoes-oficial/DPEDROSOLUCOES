/* D.PEDRO SOLUÇÕES — Página: Início */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['inicio'] = {
    render() {
      return `
        <div class="hero">
          <div class="hero-content">
            <div class="hero-badge">🏢 Empresa Angolana · Desde 2021</div>
            <h1>Tecnologia, <span>Segurança</span><br>& Energia</h1>
            <p>Loja online, serviços técnicos especializados e o sistema de gestão <strong>KanawaSoft ERP</strong>.</p>
            <div class="hero-actions">
              <a href="#loja" class="btn btn-success btn-lg"><i class="fas fa-shopping-bag"></i> Ver Loja</a>
              <a href="#erp" class="btn btn-warning btn-lg"><i class="fas fa-desktop"></i> KanawaSoft ERP</a>
            </div>
          </div>
        </div>

        <div class="container">
          <div class="metric-grid">
            <div class="metric-card"><div class="label">Anos</div><div class="value">5+</div></div>
            <div class="metric-card" style="border-left-color:var(--success)"><div class="label">Clientes</div><div class="value">200+</div></div>
            <div class="metric-card" style="border-left-color:var(--warning)"><div class="label">Projetos</div><div class="value">500+</div></div>
            <div class="metric-card" style="border-left-color:var(--primary-light)"><div class="label">Suporte</div><div class="value">24/7</div></div>
          </div>

          <h2 class="section-title"><i class="fas fa-star"></i> Porquê escolher?</h2>
          <div class="card-grid">
            <div class="card" style="text-align:center;"><i class="fas fa-shield-alt" style="font-size:2.5rem;color:var(--primary-light);margin-bottom:1rem;"></i><h3>Certificado</h3><p>Marcas Hikvision, Dahua, TP-Link, JA Solar</p></div>
            <div class="card" style="text-align:center;"><i class="fas fa-truck-fast" style="font-size:2.5rem;color:var(--primary-light);margin-bottom:1rem;"></i><h3>Entrega Rápida</h3><p>Luanda em 24-48h</p></div>
            <div class="card" style="text-align:center;"><i class="fas fa-handshake" style="font-size:2.5rem;color:var(--primary-light);margin-bottom:1rem;"></i><h3>Suporte</h3><p>Técnicos certificados</p></div>
            <div class="card" style="text-align:center;"><i class="fas fa-credit-card" style="font-size:2.5rem;color:var(--primary-light);margin-bottom:1rem;"></i><h3>Pagamento</h3><p>Dinheiro, transferência, Multicaixa</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-fire"></i> Produtos em Destaque</h2>
          <div class="products-grid" id="featuredProducts"></div>
        </div>`;
    },

    afterRender() {
      // Reutiliza o render de produtos (definido globalmente no index.html ou em products.js)
      if (typeof renderFeatured === 'function') renderFeatured();
    }
  };
})();