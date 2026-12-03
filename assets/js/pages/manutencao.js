/* D.PEDRO SOLUÇÕES — Página: Manutenção */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['manutencao'] = {
    render() {
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span><a href="#empresa">Empresa</a><span>/</span>Manutenção</div>
            <div class="badge"><i class="fas fa-tools"></i> Serviço técnico</div>
            <h1>Manutenção</h1>
            <p>Serviços de manutenção preventiva e corretiva.</p>
          </div></div>

          <h2 class="section-title"><i class="fas fa-cogs"></i> Tipos de Manutenção</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-calendar-check"></i></div><h3>Preventiva</h3><p>Planos periódicos de limpeza, verificação e calibração.</p><p style="margin-top:.5rem;font-size:.85rem;color:var(--primary-light);"><strong>Recomendado:</strong> a cada 3 ou 6 meses</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-wrench"></i></div><h3>Corretiva</h3><p>Intervenção rápida em caso de avaria.</p><p style="margin-top:.5rem;font-size:.85rem;color:var(--primary-light);"><strong>Resposta:</strong> 24 a 48 horas</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-headset"></i></div><h3>Suporte 24/7</h3><p>Assistência remota e presencial em urgências.</p><p style="margin-top:.5rem;font-size:.85rem;color:var(--primary-light);"><strong>Disponibilidade:</strong> contínua</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-file-signature"></i></div><h3>Contratos</h3><p>Contratos anuais com SLA personalizado.</p><p style="margin-top:.5rem;font-size:.85rem;color:var(--primary-light);"><strong>Planos:</strong> Básico, Premium, Empresa</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-check-circle"></i> O que está incluído</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-video"></i></div><h3>CFTV</h3><p>Limpeza de lentes, verificação de gravações, atualização de firmware.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-solar-panel"></i></div><h3>Energia Solar</h3><p>Limpeza de painéis, verificação de inversores, teste de baterias.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-fingerprint"></i></div><h3>Controlo de Acesso</h3><p>Verificação de fechaduras, atualização de utilizadores, testes.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-network-wired"></i></div><h3>Redes</h3><p>Teste de cablagem, switches, routers e pontos de acesso.</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-paper-plane"></i> Pedir Manutenção</h2>
          <div style="background:rgba(255,255,255,0.85); border-radius:1.5rem; padding:2rem; max-width:700px;">
            <form id="mtForm">
              <div class="form-row">
                <div class="form-group"><label><i class="fas fa-user"></i> Nome *</label><input type="text" id="mtName" required></div>
                <div class="form-group"><label><i class="fas fa-phone"></i> Telefone *</label><input type="tel" id="mtPhone" required></div>
              </div>
              <div class="form-group"><label><i class="fas fa-map-marker-alt"></i> Localização *</label><input type="text" id="mtLocation" required placeholder="Ex: Viana, Vila Flor"></div>
              <div class="form-group"><label><i class="fas fa-tools"></i> Tipo de equipamento *</label>
                <select id="mtEquipment" required>
                  <option value="">Selecione...</option>
                  <option>CFTV / Câmaras</option>
                  <option>Alarme</option>
                  <option>Controlo de Acesso</option>
                  <option>Sistema Solar</option>
                  <option>Rede / Wi-Fi</option>
                  <option>Outro</option>
                </select>
              </div>
              <div class="form-group"><label><i class="fas fa-exclamation-triangle"></i> Descrição do problema *</label><textarea id="mtDesc" rows="4" required></textarea></div>
              <button type="submit" class="btn btn-primary btn-block"><i class="fab fa-whatsapp"></i> Pedir assistência</button>
            </form>
          </div>
        </div>`;
    },

    afterRender() {
      const form = document.getElementById('mtForm');
      if (!form) return;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('mtName').value.trim();
        const phone = document.getElementById('mtPhone').value.trim();
        const location = document.getElementById('mtLocation').value.trim();
        const equipment = document.getElementById('mtEquipment').value;
        const desc = document.getElementById('mtDesc').value.trim();
        if (!name || !phone || !location || !equipment || !desc) { alert('Preencha todos os campos'); return; }
        const text = `*PEDIDO DE MANUTENÇÃO — D.PEDRO SOLUÇÕES*\n\n*Nome:* ${name}\n*Telefone:* ${phone}\n*Localização:* ${location}\n*Equipamento:* ${equipment}\n\n*Descrição:*\n${desc}`;
        window.open('https://wa.me/244946299834?text=' + encodeURIComponent(text), '_blank');
      });
    }
  };
})();