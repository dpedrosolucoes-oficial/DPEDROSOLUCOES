/* D.PEDRO SOLUÇÕES — Página: Contactos */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['contactos'] = {
    render() {
      return `
        <div class="container" style="padding-top:2rem;">
          <div class="page-hero">
            <div class="page-hero-content">
              <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Contactos</div>
              <div class="badge"><i class="fas fa-address-book"></i> Fale connosco</div>
              <h1>Contactos</h1>
              <p>Estamos prontos para atender o seu pedido.</p>
            </div>
          </div>
          <div class="grid-2">
            <div class="card">
              <h3 style="margin-bottom:1.5rem;">Informações</h3>
              <p style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;"><i class="fas fa-map-marker-alt" style="color:var(--primary-light);"></i> Viana, Vila Flor, Luanda</p>
              <p style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;"><i class="fas fa-phone-alt" style="color:var(--primary-light);"></i> +244 946 299 834</p>
              <p style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;"><i class="fas fa-phone-alt" style="color:var(--primary-light);"></i> +244 959 777 301</p>
              <p style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;"><i class="fas fa-envelope" style="color:var(--primary-light);"></i> dpedroservice@gmail.com</p>
              <p style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;"><i class="fas fa-clock" style="color:var(--primary-light);"></i> Seg-Sex: 08h-18h | Sáb: 08h-13h</p>
              <a href="https://wa.me/244946299834" target="_blank" class="btn btn-success btn-block" style="margin-top:1.5rem;"><i class="fab fa-whatsapp"></i> WhatsApp</a>
            </div>
            <form class="card" id="ctForm">
              <h3 style="margin-bottom:1.5rem;">Pedido de Orçamento</h3>
              <div class="form-group"><label>Nome *</label><input type="text" id="ctName" required></div>
              <div class="form-group"><label>Telefone *</label><input type="tel" id="ctPhone" required></div>
              <div class="form-group"><label>Email</label><input type="email" id="ctEmail"></div>
              <div class="form-group"><label>Mensagem *</label><textarea id="ctMsg" rows="4" required></textarea></div>
              <button type="submit" class="btn btn-success btn-block"><i class="fab fa-whatsapp"></i> Enviar via WhatsApp</button>
            </form>
          </div>
        </div>`;
    },

    afterRender() {
      const form = document.getElementById('ctForm');
      if (!form) return;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('ctName').value.trim();
        const phone = document.getElementById('ctPhone').value.trim();
        const email = document.getElementById('ctEmail').value.trim();
        const msg = document.getElementById('ctMsg').value.trim();
        if (!name || !phone || !msg) { alert('Preencha todos os campos'); return; }
        let text = `*PEDIDO DE ORÇAMENTO*\n\n*Nome:* ${name}\n*Telefone:* ${phone}\n`;
        if (email) text += `*Email:* ${email}\n`;
        text += `\n*Serviço:*\n${msg}`;
        window.open('https://wa.me/244946299834?text=' + encodeURIComponent(text), '_blank');
      });
    }
  };
})();