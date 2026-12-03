(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};
  window.__PAGES__['ajuda'] = {
    render() {
      const faq = [
        ['Como funciona a instalação de CFTV?', 'Fazemos visita técnica gratuita, elaboramos projeto, instalamos e configuramos acesso remoto.'],
        ['Que dimensão de sistema solar preciso?', 'Depende do consumo. Fazemos levantamento e dimensionamos painéis, inversor e baterias.'],
        ['Os equipamentos têm garantia?', 'Sim. Garantia de fábrica (1 a 10 anos) e 1 ano de instalação.'],
        ['Fazem manutenção?', 'Sim. Contratos de manutenção preventiva e corretiva.'],
        ['Quais as formas de pagamento?', 'Transferência, multicaixa, numerário e pagamento faseado.'],
        ['Qual o prazo de instalação?', '1-2 dias para simples, 1-3 semanas para complexos.']
      ];
      return `
        <div class="container">
          <div class="page-hero"><div class="page-hero-content">
            <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span><a href="#empresa">Empresa</a><span>/</span>Sobre e ajuda</div>
            <div class="badge"><i class="fas fa-question-circle"></i> Suporte</div>
            <h1>Sobre e Ajuda</h1>
            <p>Perguntas frequentes.</p>
          </div></div>
          <h2 class="section-title"><i class="fas fa-question"></i> FAQ</h2>
          <div style="max-width:900px;">
            ${faq.map(([q, a]) => `
              <details class="info-card" style="margin-bottom:.8rem;">
                <summary style="font-weight:700;cursor:pointer;color:var(--primary-dark);">${q}</summary>
                <p style="margin-top:.8rem;color:var(--text-muted);">${a}</p>
              </details>`).join('')}
          </div>
        </div>`;
    }
  };
})();