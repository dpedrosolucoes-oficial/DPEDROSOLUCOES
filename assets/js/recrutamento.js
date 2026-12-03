/* D.PEDRO SOLUÇÕES — Página: Recrutamento */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['recrutamento'] = {
    render() {
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span><a href="#empresa">Empresa</a><span>/</span>Recrutamento</div>
            <div class="badge"><i class="fas fa-user-plus"></i> Carreiras</div>
            <h1>Recrutamento</h1>
            <p>Junte-se à equipa D.PEDRO SOLUÇÕES e faça parte do futuro da tecnologia em Angola.</p>
          </div></div>

          <h2 class="section-title"><i class="fas fa-briefcase"></i> Vagas Disponíveis</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-video"></i></div><h3>Técnico de CFTV</h3><p>Instalação e manutenção de sistemas de videovigilância.</p><p style="margin-top:.5rem;font-size:.85rem;"><strong>Requisitos:</strong> 2+ anos de experiência, carta de condução.</p><p style="margin-top:.3rem;font-size:.85rem;"><strong>Local:</strong> Luanda</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-solar-panel"></i></div><h3>Técnico de Energia Solar</h3><p>Instalação de sistemas fotovoltaicos e off grid.</p><p style="margin-top:.5rem;font-size:.85rem;"><strong>Requisitos:</strong> Certificação em energia solar.</p><p style="margin-top:.3rem;font-size:.85rem;"><strong>Local:</strong> Luanda</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-network-wired"></i></div><h3>Técnico de Redes</h3><p>Configuração de redes estruturadas, switches e routers.</p><p style="margin-top:.5rem;font-size:.85rem;"><strong>Requisitos:</strong> TCP/IP, VLAN, Wi-Fi.</p><p style="margin-top:.3rem;font-size:.85rem;"><strong>Local:</strong> Luanda</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-laptop-code"></i></div><h3>Desenvolvedor Web</h3><p>Desenvolvimento frontend e backend.</p><p style="margin-top:.5rem;font-size:.85rem;"><strong>Requisitos:</strong> HTML, CSS, JS, PHP, MySQL, Git.</p><p style="margin-top:.3rem;font-size:.85rem;"><strong>Local:</strong> Remoto / Luanda</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-paper-plane"></i> Candidate-se</h2>
          <div style="background:rgba(255,255,255,0.85); border-radius:1.5rem; padding:2rem; max-width:700px;">
            <form id="jobForm">
              <div class="form-group"><label><i class="fas fa-user"></i> Nome completo *</label><input type="text" id="jobName" required placeholder="Seu nome"></div>
              <div class="form-row">
                <div class="form-group"><label><i class="fas fa-envelope"></i> Email *</label><input type="email" id="jobEmail" required placeholder="seu@email.com"></div>
                <div class="form-group"><label><i class="fas fa-phone"></i> Telefone *</label><input type="tel" id="jobPhone" required placeholder="+244 9XX XXX XXX"></div>
              </div>
              <div class="form-group"><label><i class="fas fa-briefcase"></i> Vaga pretendida *</label>
                <select id="jobPosition" required>
                  <option value="">Selecione...</option>
                  <option>Técnico de CFTV</option>
                  <option>Técnico de Energia Solar</option>
                  <option>Técnico de Redes</option>
                  <option>Desenvolvedor Web</option>
                  <option>Outra</option>
                </select>
              </div>
              <div class="form-group"><label><i class="fas fa-comment"></i> Experiência / Observações</label><textarea id="jobMsg" rows="4" placeholder="Breve descrição da sua experiência..."></textarea></div>
              <p style="font-size:.8rem;color:var(--text-muted);margin-bottom:1rem;"><i class="fas fa-info-circle"></i> Após o envio, entraremos em contacto via WhatsApp.</p>
              <button type="submit" class="btn btn-primary btn-block"><i class="fab fa-whatsapp"></i> Enviar candidatura</button>
            </form>
          </div>
        </div>`;
    },

    afterRender() {
      const form = document.getElementById('jobForm');
      if (!form) return;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('jobName').value.trim();
        const email = document.getElementById('jobEmail').value.trim();
        const phone = document.getElementById('jobPhone').value.trim();
        const position = document.getElementById('jobPosition').value;
        const msg = document.getElementById('jobMsg').value.trim();
        if (!name || !email || !phone || !position) { alert('Preencha todos os campos obrigatórios'); return; }
        let text = `*CANDIDATURA — D.PEDRO SOLUÇÕES*\n\n*Vaga:* ${position}\n*Nome:* ${name}\n*Email:* ${email}\n*Telefone:* ${phone}\n`;
        if (msg) text += `\n*Experiência:*\n${msg}`;
        window.open('https://wa.me/244946299834?text=' + encodeURIComponent(text), '_blank');
      });
    }
  };
})();