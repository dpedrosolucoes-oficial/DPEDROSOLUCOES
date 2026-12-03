/* D.PEDRO SOLUÇÕES — Página: Rodango */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['rodango'] = {
    render() {
      const items = [
        { icon: 'fas fa-comments', title: 'Chat', desc: 'Mensagens em tempo real entre equipas.' },
        { icon: 'fas fa-video', title: 'Videochamadas', desc: 'Reuniões online com partilha de ecrã.' },
        { icon: 'fas fa-tasks', title: 'Tarefas', desc: 'Gestão de projetos e atribuição de tarefas.' },
        { icon: 'fas fa-cloud', title: 'Armazenamento', desc: 'Partilha de ficheiros na nuvem.' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Tecnologia<span>/</span>Rodango</div>
            <div class="badge"><i class="fas fa-comments"></i> Plataforma</div>
            <h1>Rodango</h1>
            <p>Plataforma de comunicação e colaboração.</p>
          </div></div>

          <div class="card-grid">
            ${items.map(i => `
              <div class="info-card"><div class="info-card-icon"><i class="${i.icon}"></i></div><h3>${i.title}</h3><p>${i.desc}</p></div>
            `).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer conhecer o Rodango?</h3><p>Fale connosco para uma demonstração.</p></div>
            <a href="https://wa.me/244946299834?text=Quero%20conhecer%20o%20Rodango" target="_blank" class="btn btn-primary"><i class="fab fa-whatsapp"></i> Pedir demo</a>
          </div>
        </div>`;
    }
  };
})();