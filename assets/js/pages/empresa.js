/* D.PEDRO SOLUÇÕES — Página: Empresa */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['empresa'] = {
    render() {
      return `
        <div class="container">
          <div style="background:linear-gradient(135deg,rgba(30,58,138,.95),rgba(37,99,235,.9));border-radius:2rem;padding:3rem 2.5rem;margin:1rem 0;color:#fff;">
            <div class="breadcrumb"><a href="#inicio" style="color:#fff;opacity:.9;text-decoration:none;">Início</a><span style="margin:0 .4rem;">/</span>Empresa</div>
            <div style="background:rgba(255,255,255,.2);display:inline-block;padding:.35rem 1.2rem;border-radius:40px;font-size:.8rem;margin-bottom:1rem;border:1px solid rgba(255,255,255,.3);"><i class="fas fa-building"></i> Sobre nós</div>
            <h1 style="font-size:2.6rem;font-weight:700;margin-bottom:1rem;">D.PEDRO SOLUÇÕES</h1>
            <p style="font-size:1.05rem;opacity:.95;max-width:700px;">Uma equipa angolana dedicada a proteger, conectar e energizar o futuro com tecnologia de confiança.</p>
          </div>

          <h2 class="section-title"><i class="fas fa-users"></i> Quem Somos</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-bullseye"></i></div><h3>Missão</h3><p>Proporcionar soluções integradas de tecnologia, segurança eletrónica e energia, com elevados padrões de qualidade, inovação e confiança.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-eye"></i></div><h3>Visão</h3><p>Ser a referência nacional em soluções tecnológicas e de segurança, reconhecida pela excelência e compromisso com o cliente.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-heart"></i></div><h3>Valores</h3><p>Ética, rigor técnico, inovação contínua, proximidade ao cliente, sustentabilidade e responsabilidade social.</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-chart-pie"></i> Mercados Verticais</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-building"></i></div><h3>Condomínios & Residencial</h3><p>Portaria remota, CFTV, controlo de acesso, vídeo-porteiros e alarmes.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-store"></i></div><h3>Comércio & Retalho</h3><p>Anti-furto, CFTV, contagem de pessoas, PDV e alarmes.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-hospital"></i></div><h3>Saúde</h3><p>Biossegurança, controlo de acesso, deteção de gases.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-industry"></i></div><h3>Indústria</h3><p>Monitorização de produção, proteção perimetral, deteção de incêndio.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-plane"></i></div><h3>Infraestruturas Críticas</h3><p>Alta segurança para aeroportos, portos e barragens.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-solar-panel"></i></div><h3>Energia & Off Grid</h3><p>Sistemas solares, inversores e baterias.</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-user-plus"></i> Recrutamento</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-video"></i></div><h3>Técnico de CFTV</h3><p>Instalação e manutenção de sistemas de videovigilância.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-solar-panel"></i></div><h3>Técnico de Energia Solar</h3><p>Instalação de sistemas fotovoltaicos e off grid.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-network-wired"></i></div><h3>Técnico de Redes</h3><p>Configuração de redes estruturadas, switches e routers.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-laptop-code"></i></div><h3>Desenvolvedor Web</h3><p>Desenvolvimento frontend e backend.</p></div>
          </div>

          <div class="cta-block">
            <div><h3>Pronto para falar connosco?</h3><p>A nossa equipa está disponível para ajudar.</p></div>
            <a href="https://wa.me/244946299834" target="_blank" class="btn btn-success"><i class="fab fa-whatsapp"></i> Falar com Humano</a>
          </div>
        </div>`;
    }
  };
})();