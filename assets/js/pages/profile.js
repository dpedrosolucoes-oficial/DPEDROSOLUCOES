/* D.PEDRO SOLUÇÕES — Página: Perfil */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['profile'] = {
    render() {
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Configurações<span>/</span>Perfil</div>
            <div class="badge"><i class="fas fa-user"></i> Conta</div>
            <h1>O Meu Perfil</h1>
            <p>Gerir informações pessoais e preferências.</p>
          </div></div>

          <div style="background:rgba(255,255,255,0.85); border-radius:1.5rem; padding:2rem; max-width:700px;">
            <form id="profileForm">
              <div class="form-group"><label><i class="fas fa-user"></i> Nome</label><input type="text" id="pfName" value="Cliente D.PEDRO"></div>
              <div class="form-group"><label><i class="fas fa-envelope"></i> Email</label><input type="email" id="pfEmail" value="cliente@email.com"></div>
              <div class="form-group"><label><i class="fas fa-phone"></i> Telefone</label><input type="tel" id="pfPhone" value="+244 946 299 834"></div>
              <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar alterações</button>
            </form>
          </div>
        </div>`;
    },

    afterRender() {
      const form = document.getElementById('profileForm');
      if (!form) return;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        DPEDRO.toast('Perfil atualizado!', 'success');
      });
    }
  };
})();