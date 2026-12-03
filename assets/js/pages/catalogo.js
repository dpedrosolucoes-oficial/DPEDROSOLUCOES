/* D.PEDRO SOLUÇÕES — Página: Catálogo */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['catalogo'] = {
    render() {
      const cats = [
        { icon: 'fa-video', title: 'Câmaras & CFTV', desc: 'Câmaras IP, analógicas, PTZ, dome, bullet e gravadores.' },
        { icon: 'fa-bell', title: 'Alarmes', desc: 'Centrais, sensores, sirenas e acessórios.' },
        { icon: 'fa-fingerprint', title: 'Controlo de Acesso', desc: 'Biométricos, RFID, fechaduras e vídeo-porteiros.' },
        { icon: 'fa-solar-panel', title: 'Energia Solar', desc: 'Painéis, inversores, baterias e controladores.' },
        { icon: 'fa-network-wired', title: 'Redes', desc: 'Switches, routers, cabos e acessórios.' },
        { icon: 'fa-print', title: 'Gráfica', desc: 'Materiais de impressão e brindes personalizados.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Produtos<span>/</span>Catálogo</div>
            <div class="badge"><i class="fas fa-book"></i> Catálogo</div>
            <h1>Catálogo Geral</h1>
            <p>Conheça a nossa gama de produtos e soluções.</p>
          </div></div>

          <div class="card-grid">
            ${cats.map(c => `
              <div class="info-card"><div class="info-card-icon"><i class="fas ${c.icon}"></i></div><h3>${c.title}</h3><p>${c.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer receber o catálogo completo?</h3><p>Solicite por WhatsApp ou email.</p></div>
            <a href="https://wa.me/244946299834" target="_blank" class="btn btn-primary"><i class="fab fa-whatsapp"></i> Solicitar catálogo</a>
          </div>
        </div>`;
    }
  };
})();