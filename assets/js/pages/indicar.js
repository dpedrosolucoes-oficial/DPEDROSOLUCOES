/* D.PEDRO SOLUÇÕES — Página: Indique e Ganhe */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['indicar'] = {
    render() {
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span><a href="#empresa">Empresa</a><span>/</span>Indique e ganhe</div>
            <div class="badge"><i class="fas fa-gift"></i> Programa de referência</div>
            <h1>Indique e Ganhe</h1>
            <p>Recomende a D.PEDRO SOLUÇÕES e receba recompensas exclusivas.</p>
          </div></div>

          <h2 class="section-title"><i class="fas fa-route"></i> Como Funciona</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-share-alt"></i></div><h3>1. Indique</h3><p>Recomende um amigo, familiar ou empresa à D.PEDRO SOLUÇÕES.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-phone-alt"></i></div><h3>2. Contactamos</h3><p>A nossa equipa entra em contacto e apresenta as soluções adequadas.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-hand-holding-usd"></i></div><h3>3. Ganhe</h3><p>Após o fecho do negócio, recebe uma recompensa em dinheiro ou serviço.</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-star"></i> Vantagens</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-percent"></i></div><h3>Recompensa em dinheiro</h3><p>Percentagem do valor do negócio fechado.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-tools"></i></div><h3>Recompensa em serviços</h3><p>Serviços de manutenção ou produtos à escolha.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-users"></i></div><h3>Sem limite</h3><p>Pode indicar quantas pessoas quiser.</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-paper-plane"></i> Indicar Agora</h2>
          <div style="background:rgba(255,255,255,0.85); border-radius:1.5rem; padding:2rem; max-width:700px;">
            <form id="refForm">
              <h3 style="margin-bottom:1rem;font-size:1.1rem;">Os seus dados</h3>
              <div class="form-row">
                <div class="form-group"><label><i class="fas fa-user"></i> Seu nome *</label><input type="text" id="refName" required></div>
                <div class="form-group"><label><i class="fas fa-phone"></i> Seu telefone *</label><input type="tel" id="refPhone" required></div>
              </div>
              <h3 style="margin:1.5rem 0 1rem;font-size:1.1rem;">Dados do indicado</h3>
              <div class="form-row">
                <div class="form-group"><label><i class="fas fa-user-friends"></i> Nome do indicado *</label><input type="text" id="refTargetName" required></div>
                <div class="form-group"><label><i class="fas fa-phone"></i> Telefone do indicado *</label><input type="tel" id="refTargetPhone" required></div>
              </div>
              <div class="form-group"><label><i class="fas fa-comment"></i> Serviço de interesse</label>
                <select id="refService">
                  <option value="">Selecione...</option>
                  <option>CFTV / Videovigilância</option>
                  <option>Energia Solar</option>
                  <option>Controlo de Acesso</option>
                  <option>Alarmes</option>
                  <option>Redes</option>
                  <option>KanawaSoft ERP</option>
                  <option>Outro</option>
                </select>
              </div>
              <div class="form-group"><label><i class="fas fa-comment-dots"></i> Observações</label><textarea id="refMsg" rows="3"></textarea></div>
              <button type="submit" class="btn btn-primary btn-block"><i class="fab fa-whatsapp"></i> Enviar indicação</button>
            </form>
          </div>
        </div>`;
    },

    afterRender() {
      const form = document.getElementById('refForm');
      if (!form) return;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('refName').value.trim();
        const phone = document.getElementById('refPhone').value.trim();
        const targetName = document.getElementById('refTargetName').value.trim();
        const targetPhone = document.getElementById('refTargetPhone').value.trim();
        const service = document.getElementById('refService').value;
        const msg = document.getElementById('refMsg').value.trim();
        if (!name || !phone || !targetName || !targetPhone) { alert('Preencha todos os campos obrigatórios'); return; }
        let text = `*INDICAÇÃO — D.PEDRO SOLUÇÕES*\n\n*Quem indica:* ${name}\n*Telefone:* ${phone}\n\n*Indicado:* ${targetName}\n*Telefone:* ${targetPhone}\n`;
        if (service) text += `*Serviço:* ${service}\n`;
        if (msg) text += `\n*Observações:*\n${msg}`;
        window.open('https://wa.me/244946299834?text=' + encodeURIComponent(text), '_blank');
      });
    }
  };
})();