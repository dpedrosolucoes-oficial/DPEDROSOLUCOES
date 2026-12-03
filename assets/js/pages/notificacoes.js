/* D.PEDRO SOLUÇÕES — Página: Notificações */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['notificacoes'] = {
    render() {
      const notifs = [
        { icon: 'fas fa-check-circle', cor: 'var(--success)', title: 'Sistema Atualizado', desc: 'Nova versão disponível. Consulte as melhorias.', data: 'Hoje, 09:15' },
        { icon: 'fas fa-calendar', cor: 'var(--primary-light)', title: 'Manutenção Agendada', desc: 'Intervenção programada para próxima semana.', data: 'Ontem, 14:30' },
        { icon: 'fas fa-gift', cor: 'var(--warning)', title: 'Promoção', desc: 'Kits de CFTV com desconto especial.', data: 'Há 2 dias' },
        { icon: 'fas fa-exclamation-triangle', cor: 'var(--danger)', title: 'Alerta', desc: 'Verifique a ligação de uma câmara.', data: 'Há 3 dias' }
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Comunidade<span>/</span>Notificações</div>
            <div class="badge"><i class="fas fa-bell"></i> Notificações</div>
            <h1>Notificações</h1>
            <p>Acompanhe os avisos e alertas do sistema.</p>
          </div></div>

          <div style="max-width:900px;">
            ${notifs.map(n => `
              <div style="display:flex;gap:1rem;background:var(--card);padding:1.2rem;border-radius:var(--radius);margin-bottom:.8rem;box-shadow:var(--shadow);border-left:4px solid ${n.cor};">
                <div style="font-size:1.5rem;color:${n.cor};flex-shrink:0;"><i class="${n.icon}"></i></div>
                <div>
                  <h3 style="font-size:1rem;margin-bottom:.3rem;">${n.title}</h3>
                  <p style="font-size:.9rem;color:var(--text-muted);">${n.desc}</p>
                  <small style="color:var(--text-muted);font-size:.75rem;">${n.data}</small>
                </div>
              </div>`).join('')}
          </div>

          <div class="cta-block">
            <div><h3>Quer receber notificações?</h3><p>Contacte-nos para configurar alertas.</p></div>
            <a href="#contactos" class="btn btn-primary"><i class="fas fa-bell"></i> Configurar alertas</a>
          </div>
        </div>`;
    }
  };
})();