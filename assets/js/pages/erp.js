/* D.PEDRO SOLUÇÕES — Página: KanawaSoft ERP */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  function buyLicense(plano, valor) {
    const nome = prompt('Nome completo:'); if (!nome) return;
    const tel = prompt('Telefone:'); if (!tel) return;
    const email = prompt('E-mail:') || '—';
    const msg = `*LICENÇA KANAWASOFT*\n\n*Plano:* ${plano}\n*Valor:* ${valor.toLocaleString('pt-AO')} Kz\n*Nome:* ${nome}\n*Tel:* ${tel}\n*Email:* ${email}`;
    window.open('https://wa.me/244946299834?text=' + encodeURIComponent(msg), '_blank');
  }

  window.__PAGES__['erp'] = {
    render() {
      return `
        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a);padding:4rem 5%;color:#fff;">
          <div style="max-width:700px;">
            <h1 style="font-size:3rem;font-weight:800;margin-bottom:.5rem;">Kanawa<span style="color:#fbbf24">Soft</span></h1>
            <p style="font-size:1.2rem;margin-bottom:1rem;">Sistema de Gestão Completo ERP — MRP para Windows</p>
            <div>
              <span style="display:inline-block;background:rgba(255,255,255,.2);padding:.4rem 1rem;border-radius:40px;font-size:.9rem;margin-right:.5rem;">📌 Versão 17.0.0</span>
              <span style="display:inline-block;background:rgba(255,255,255,.2);padding:.4rem 1rem;border-radius:40px;font-size:.9rem;">📅 Junho 2026</span>
            </div>
            <div style="margin-top:1.5rem;display:flex;gap:1rem;flex-wrap:wrap;">
              <a href="https://www.mediafire.com/file/o1s1x2cc4fb1144/Kanawa-Soft-ERP-Setup-17.0.0.exe/file" target="_blank" class="btn btn-success btn-lg"><i class="fas fa-download"></i> Baixar Agora</a>
              <a href="https://wa.me/244946299834?text=Olá,%20gostaria%20de%20uma%20demonstração%20do%20KanawaSoft%20ERP" target="_blank" class="btn btn-warning btn-lg"><i class="fas fa-calendar-alt"></i> Demonstração</a>
            </div>
          </div>
        </div>
        <div class="container">
          <h2 class="section-title"><i class="fas fa-tag"></i> Licenças</h2>
          <div class="card-grid">
            <div class="card" style="text-align:center;">
              <h3>Básico</h3>
              <div style="font-size:2rem;font-weight:800;color:var(--primary-light);margin:1rem 0;">14.500 Kz</div>
              <p style="color:var(--text-muted);font-size:.9rem;">✓ 1 utilizador</p>
              <p style="color:var(--text-muted);font-size:.9rem;">✓ PDV + Estoque</p>
              <button class="btn btn-primary btn-block" style="margin-top:1rem;" data-buy="Básico" data-price="14500">Comprar</button>
            </div>
            <div class="card" style="text-align:center;border:2px solid var(--gold);">
              <div style="background:var(--gold);color:#000;padding:.2rem .8rem;border-radius:20px;font-size:.75rem;font-weight:700;display:inline-block;">MAIS POPULAR</div>
              <h3 style="margin:.5rem 0;">Profissional</h3>
              <div style="font-size:2rem;font-weight:800;color:var(--primary-light);margin:1rem 0;">29.500 Kz</div>
              <p style="color:var(--text-muted);font-size:.9rem;">✓ 5 utilizadores</p>
              <p style="color:var(--text-muted);font-size:.9rem;">✓ Todos os módulos</p>
              <button class="btn btn-success btn-block" style="margin-top:1rem;" data-buy="Profissional" data-price="29500">Comprar</button>
            </div>
            <div class="card" style="text-align:center;">
              <h3>Enterprise</h3>
              <div style="font-size:2rem;font-weight:800;color:var(--primary-light);margin:1rem 0;">50.500 Kz</div>
              <p style="color:var(--text-muted);font-size:.9rem;">✓ Ilimitado</p>
              <p style="color:var(--text-muted);font-size:.9rem;">✓ Multi-empresa</p>
              <button class="btn btn-primary btn-block" style="margin-top:1rem;" data-buy="Enterprise" data-price="50500">Comprar</button>
            </div>
          </div>

          <h2 class="section-title"><i class="fas fa-cubes"></i> Módulos</h2>
          <div class="card-grid">
            <div class="card"><i class="fas fa-chart-pie" style="color:var(--primary-light);font-size:1.5rem;"></i><h3 style="margin-top:.5rem;font-size:1.1rem;">Dashboard</h3></div>
            <div class="card"><i class="fas fa-cash-register" style="color:var(--primary-light);font-size:1.5rem;"></i><h3 style="margin-top:.5rem;font-size:1.1rem;">Vendas / PDV</h3></div>
            <div class="card"><i class="fas fa-boxes" style="color:var(--primary-light);font-size:1.5rem;"></i><h3 style="margin-top:.5rem;font-size:1.1rem;">Estoque</h3></div>
            <div class="card"><i class="fas fa-microchip" style="color:var(--primary-light);font-size:1.5rem;"></i><h3 style="margin-top:.5rem;font-size:1.1rem;">MRP</h3></div>
            <div class="card"><i class="fas fa-coins" style="color:var(--primary-light);font-size:1.5rem;"></i><h3 style="margin-top:.5rem;font-size:1.1rem;">Financeiro</h3></div>
            <div class="card"><i class="fas fa-landmark" style="color:var(--primary-light);font-size:1.5rem;"></i><h3 style="margin-top:.5rem;font-size:1.1rem;">Fiscal AGT</h3></div>
            <div class="card"><i class="fas fa-users" style="color:var(--primary-light);font-size:1.5rem;"></i><h3 style="margin-top:.5rem;font-size:1.1rem;">Clientes</h3></div>
            <div class="card"><i class="fas fa-user-tie" style="color:var(--primary-light);font-size:1.5rem;"></i><h3 style="margin-top:.5rem;font-size:1.1rem;">RH</h3></div>
          </div>
        </div>`;
    },

    afterRender() {
      document.querySelectorAll('[data-buy]').forEach(btn => {
        btn.addEventListener('click', () => buyLicense(btn.dataset.buy, parseInt(btn.dataset.price, 10)));
      });
    }
  };
})();