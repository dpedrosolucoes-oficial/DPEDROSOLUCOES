/* D.PEDRO SOLUÇÕES — Página: Admin (redireciona) */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['admin'] = {
    render() {
      return `
        <div class="container" style="text-align:center;padding:5rem 5%;">
          <i class="fas fa-lock" style="font-size:3rem;color:var(--primary-light);margin-bottom:1rem;"></i>
          <h1>A redirecionar para o painel administrativo...</h1>
          <p style="color:var(--text-muted);margin:1rem 0;">Se não for redirecionado automaticamente, <a href="admin.html" style="color:var(--primary-light);font-weight:700;">clique aqui</a>.</p>
        </div>`;
    },

    afterRender() {
      setTimeout(() => { window.location.href = 'admin.html'; }, 700);
    }
  };
})();