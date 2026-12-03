/* D.PEDRO SOLUÇÕES — Página: Recursos */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['recursos-indisponiveis'] = {
    render() {
      const recursos = [
        { icon: 'fa-file-pdf', title: 'Manuais', desc: 'Manuais técnicos dos equipamentos disponíveis.' },
        { icon: 'fa-file-alt', title: 'Fichas Técnicas', desc: 'Especificações detalhadas dos produtos.' },
        { icon: 'fa-video', title: 'Webinars', desc: 'Formações online sobre as nossas soluções.' },
        { icon: 'fa-book', title: 'Biblioteca', desc: 'Documentação e guias úteis.' },
        { icon: 'fa-newspaper', title: 'Blog', desc: 'Artigos sobre tecnologia, segurança e energia.' },
        { icon: 'fa-comment-dots', title: 'Fórum', desc: 'Comunidade para discussão técnica.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span><a href="#empresa">Empresa</a><span>/</span>Recursos</div>
            <div class="badge"><i class="fas fa-box-open"></i> Recursos</div>
            <h1>Recursos em Preparação</h1>
            <p>Esta secção está a ser preparada. Voltaremos em breve com novidades.</p>
          </div></div>

          <div class="card-grid">
            ${recursos.map(r => `
              <div class="info-card">
                <div class="info-card-icon"><i class="fas ${r.icon}"></i></div>
                <h3>${r.title}</h3>
                <p>${r.desc}</p>
                <span style="display:inline-block;margin-top:.8rem;background:var(--warning);color:#fff;padding:.2rem .8rem;border-radius:20px;font-size:.75rem;font-weight:700;">Em breve</span>
              </div>`).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Precisa de um recurso específico?</h3><p>Solicite-nos directamente.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-envelope"></i> Pedir recurso</a>
          </div>
        </div>`;
    }
  };
})();