/* D.PEDRO SOLUÇÕES — Página: Atualizações */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['atualizacoes'] = {
    render() {
      const updates = [
        { day: '26', month: 'Out 2026', title: 'Novo site online', desc: 'Website redesenhado com melhor navegação, responsividade e novas páginas.', tag: 'Website' },
        { day: '15', month: 'Out 2026', title: 'KanawaSoft ERP v17.0.0', desc: 'Nova versão com módulo MRP melhorado e fiscal AGT atualizado.', tag: 'KanawaSoft' },
        { day: '02', month: 'Out 2026', title: 'CFTV com IA', desc: 'Câmaras com reconhecimento facial e deteção de objetos.', tag: 'Segurança' },
        { day: '20', month: 'Set 2026', title: 'Nova linha de painéis solares', desc: 'Painéis de alta eficiência (550W) com garantia de 25 anos.', tag: 'Energia' },
        { day: '05', month: 'Set 2026', title: 'APP de monitorização', desc: 'Nova aplicação para acompanhar os sistemas em tempo real.', tag: 'Tecnologia' },
        { day: '12', month: 'Ago 2026', title: 'Centro de Integrações', desc: 'Nova área no painel para ligar APIs e plataformas externas.', tag: 'Admin' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span><a href="#empresa">Empresa</a><span>/</span>Atualizações</div>
            <div class="badge"><i class="fas fa-sync-alt"></i> Novidades</div>
            <h1>Atualizações</h1>
            <p>Últimas novidades, versões e melhorias.</p>
          </div></div>

          <h2 class="section-title"><i class="fas fa-newspaper"></i> Últimas Novidades</h2>
          <div style="max-width:900px;">
            ${updates.map(u => `
              <div style="display:flex;gap:1.2rem;background:var(--card);padding:1.5rem;border-radius:var(--radius);border-left:4px solid var(--primary-light);margin-bottom:1rem;box-shadow:var(--shadow);">
                <div style="flex-shrink:0;width:90px;text-align:center;">
                  <div style="font-size:1.8rem;font-weight:800;color:var(--primary-light);line-height:1;">${u.day}</div>
                  <div style="font-size:.75rem;text-transform:uppercase;color:var(--text-muted);margin-top:.2rem;">${u.month}</div>
                </div>
                <div>
                  <h3 style="font-size:1.05rem;margin-bottom:.3rem;">${u.title}</h3>
                  <p style="font-size:.9rem;color:var(--text-muted);">${u.desc}</p>
                  <span style="display:inline-block;background:rgba(37,99,235,.1);color:var(--primary-light);padding:.15rem .7rem;border-radius:20px;font-size:.72rem;font-weight:700;margin-top:.5rem;">${u.tag}</span>
                </div>
              </div>`).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer ser notificado das novidades?</h3><p>Contacte-nos para receber atualizações por WhatsApp.</p></div>
            <a href="https://wa.me/244946299834?text=Quero%20receber%20atualizações" target="_blank" class="btn btn-success"><i class="fab fa-whatsapp"></i> Receber novidades</a>
          </div>
        </div>`;
    }
  };
})();