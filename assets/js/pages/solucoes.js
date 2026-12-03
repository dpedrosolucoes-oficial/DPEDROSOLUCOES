/* D.PEDRO SOLUÇÕES — Página: Soluções */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['solucoes'] = {
    render() {
      return `
        <div class="container">
          <div class="page-hero">
            <div class="page-hero-content">
              <div class="breadcrumb"><a href="#inicio">Início</a><span>/</span>Soluções</div>
              <div class="badge"><i class="fas fa-cube"></i> Soluções</div>
              <h1>As Nossas Soluções</h1>
              <p>Tecnologia integrada para segurança, energia e conectividade.</p>
            </div>
          </div>

          <h2 class="section-title"><i class="fas fa-shield-alt"></i> Segurança Eletrónica</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-video"></i></div><h3>Câmaras CFTV</h3><p>Sistemas IP e analógicos com visão noturna, 4K, IA e acesso remoto.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-bell"></i></div><h3>Alarmes intrusão</h3><p>Centrais com sensores de abertura, movimento e notificações em tempo real.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-walking"></i></div><h3>Sensores presença</h3><p>Tecnologia PIR e micro-ondas para ambientes internos e externos.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-fingerprint"></i></div><h3>Controlo acesso</h3><p>Biometria, RFID e reconhecimento facial.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-phone-alt"></i></div><h3>Vídeo-porteiros</h3><p>Comunicação com vídeo e abertura remota.</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-fire-extinguisher"></i> Proteção & Energia</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-fire-extinguisher"></i></div><h3>Detecção incêndio</h3><p>Centrais, detetores de fumo, temperatura e CO.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-bolt"></i></div><h3>Cerca elétrica</h3><p>Alta tensão com sensores de corte.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-shield-alt"></i></div><h3>Proteção perimetral</h3><p>Barreiras IV, sensores de vibração e concertina.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-wind"></i></div><h3>Detecção gases</h3><p>Sensores para GLP, GN, CO e outros gases.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-solar-panel"></i></div><h3>Sistema Off Grid</h3><p>Painéis solares, inversores e baterias.</p></div>
          </div>

          <h2 class="section-title"><i class="fas fa-microchip"></i> Tecnologia & Serviços</h2>
          <div class="card-grid">
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-hdd"></i></div><h3>Gravadores digitais</h3><p>DVR e NVR com análise inteligente.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-satellite-dish"></i></div><h3>Monitoramento remoto</h3><p>Acesso via APP com alertas.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-image"></i></div><h3>Gestão imagens VMS</h3><p>Software de gestão de vídeo.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-satellite"></i></div><h3>Antena parabólica</h3><p>Instalação e alinhamento.</p></div>
            <div class="info-card"><div class="info-card-icon"><i class="fas fa-microchip"></i></div><h3>Hardware/Software</h3><p>Venda e desenvolvimento.</p></div>
          </div>

          <div class="cta-block">
            <div><h3>Precisa de um orçamento?</h3><p>Fale connosco.</p></div>
            <a href="https://wa.me/244946299834" target="_blank" class="btn btn-primary"><i class="fas fa-calculator"></i> Pedir orçamento</a>
          </div>
        </div>`;
    }
  };
})();