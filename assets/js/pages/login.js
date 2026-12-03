/* D.PEDRO SOLUÇÕES — Página: Login */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['login'] = {
    render() {
      return `
        <div class="container" style="padding-top:2rem;">
          <div style="max-width:420px; margin:3rem auto; background:rgba(255,255,255,0.9); border-radius:2rem; padding:2.5rem; box-shadow:0 20px 40px rgba(0,0,0,0.08);">
            <div style="text-align:center; margin-bottom:2rem;">
              <div class="logo-mark" style="margin:0 auto 1rem;">DP</div>
              <h1 style="font-size:1.6rem; color:var(--primary-dark);">Iniciar Sessão</h1>
              <p style="color:var(--text-muted); font-size:0.9rem;">Aceda à sua conta D.PEDRO SOLUÇÕES</p>
            </div>
            <form id="loginForm">
              <div class="form-group"><label><i class="fas fa-envelope"></i> Email</label><input type="email" id="lgEmail" required placeholder="seu@email.com"></div>
              <div class="form-group"><label><i class="fas fa-lock"></i> Palavra-passe</label><input type="password" id="lgPass" required placeholder="••••••••"></div>
              <button type="submit" class="btn btn-primary btn-block"><i class="fas fa-sign-in-alt"></i> Entrar</button>
            </form>
            <p style="text-align:center; margin-top:1.5rem; font-size:0.85rem; color:var(--text-muted);">Não tem conta? <a href="#contactos" style="color:var(--primary-light); text-decoration:none;">Contacte-nos</a></p>
          </div>
        </div>`;
    },

    afterRender() {
      const form = document.getElementById('loginForm');
      if (!form) return;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        DPEDRO.toast('Login efetuado com sucesso!', 'success');
        setTimeout(() => window.location.hash = 'dps', 900);
      });
    }
  };
})();