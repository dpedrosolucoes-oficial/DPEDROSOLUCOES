/* D.PEDRO SOLUÇÕES — Página: Remoção de Fundo */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['removeai'] = {
    render() {
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Configurações<span>/</span>Remoção de Fundo</div>
            <div class="badge"><i class="fas fa-eraser"></i> Ferramenta</div>
            <h1>Remoção de Fundo</h1>
            <p>Remova o fundo das suas imagens com inteligência artificial.</p>
          </div></div>

          <div style="background:rgba(255,255,255,0.85); border-radius:1.5rem; padding:2rem; max-width:700px; text-align:center; margin:0 auto;">
            <div class="info-card-icon" style="margin:0 auto 1rem;"><i class="fas fa-cloud-upload-alt"></i></div>
            <h3 style="margin-bottom:.5rem;">Carregue uma imagem</h3>
            <p style="color:var(--text-muted); margin-bottom:1.5rem;">Formatos suportados: JPG, PNG (máx. 5 MB)</p>
            <input type="file" accept="image/*" id="rmInput" style="margin-bottom:1rem;">
            <br>
            <button class="btn btn-primary" id="rmBtn"><i class="fas fa-magic"></i> Remover fundo</button>
            <p style="color:var(--text-muted); font-size:.8rem; margin-top:1rem;"><i class="fas fa-info-circle"></i> A ferramenta será ativada em breve.</p>
          </div>
        </div>`;
    },

    afterRender() {
      const btn = document.getElementById('rmBtn');
      if (btn) btn.addEventListener('click', () => DPEDRO.toast('Ferramenta em preparação. Em breve disponível.', 'error'));
    }
  };
})();