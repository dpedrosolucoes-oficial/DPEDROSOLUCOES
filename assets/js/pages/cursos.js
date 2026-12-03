/* D.PEDRO SOLUÇÕES — Página: Cursos */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['cursos'] = {
    render() {
      const items = [
        { icon: 'fas fa-video', title: 'Instalação de CFTV', desc: 'Curso prático de instalação e configuração.', duracao: '16h' },
        { icon: 'fas fa-solar-panel', title: 'Energia Solar', desc: 'Dimensionamento e instalação de sistemas fotovoltaicos.', duracao: '24h' },
        { icon: 'fas fa-network-wired', title: 'Redes', desc: 'Fundamentos e configuração de redes.', duracao: '20h' },
        { icon: 'fas fa-laptop-code', title: 'Programação Web', desc: 'HTML, CSS, JS e PHP.', duracao: '40h' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Comunidade<span>/</span>Cursos</div>
            <div class="badge"><i class="fas fa-graduation-cap"></i> Formação</div>
            <h1>Cursos</h1>
            <p>Capacitação técnica em segurança, energia e tecnologia.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card">
                <div class="info-card-icon"><i class="${i.icon}"></i></div>
                <h3>${i.title}</h3>
                <p>${i.desc}</p>
                <p style="margin-top:.5rem;font-size:.85rem;color:var(--primary-light);"><i class="fas fa-clock"></i> ${i.duracao}</p>
              </div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Inscreva-se já!</h3><p>Vagas limitadas por turma.</p></div>
            <a href="https://wa.me/244946299834?text=Quero%20inscrever-me%20nos%20cursos" target="_blank" class="btn btn-success"><i class="fas fa-graduation-cap"></i> Inscrever</a>
          </div>
        </div>`;
    }
  };
})();