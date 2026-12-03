/* D.PEDRO SOLUÇÕES — Página: Logout */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['logout'] = {
    render() {
      return `
        <div class="container">
          <div style="max-width:520px; margin:4rem auto; background:rgba(255,255,255,0.9); border-radius:2rem; padding:3rem; box-shadow:0 20px 40px rgba(0,0,0,0.08); text-align:center;">
            <div class="info-card-icon" style="margin:0 auto 1rem; width:80px; height:80px; font-size:2.5rem;"><i class="fas fa-sign-out-alt"></i></div>
            <h1 style="font-size:1.6rem; color:var(--primary-dark); margin-bottom:.5rem;">Sessão Terminada</h1>
            <p style="color:var(--text-muted); margin-bottom:2rem;">A sua sessão foi encerrada com sucesso. Obrigado por visitar a D.PEDRO SOLUÇÕES.</p>
            <a href="#inicio" class="btn btn-primary"><i class="fas fa-home"></i> Voltar ao início</a>
          </div>
        </div>`;
    },

    afterRender() {
      // Limpa estado de sessão local, se existir
      try { localStorage.removeItem('dpedro_admin_v3'); } catch (e) {}
    }
  };
})();