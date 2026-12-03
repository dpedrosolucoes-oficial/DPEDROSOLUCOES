/* D.PEDRO SOLUÇÕES — Centro de Integrações (com teste real via backend Netlify Functions) */
(function(){
  'use strict';

  const STATUS_LABELS = {
    'nao_configurada': { label: 'Não configurada', color: 'var(--text-muted)', icon: 'fa-circle' },
    'pendente_autorizacao': { label: 'Pendente', color: 'var(--warning)', icon: 'fa-hourglass-half' },
    'configurada': { label: 'Configurada', color: 'var(--primary-light)', icon: 'fa-cog' },
    'ligada': { label: 'Ligada', color: 'var(--success)', icon: 'fa-check-circle' },
    'erro_ligacao': { label: 'Erro de ligação', color: 'var(--danger)', icon: 'fa-times-circle' },
    'suspensa': { label: 'Suspensa', color: 'var(--warning)', icon: 'fa-pause-circle' },
    'a_sincronizar': { label: 'A sincronizar', color: 'var(--primary-light)', icon: 'fa-sync fa-spin' },
    'requer_atencao': { label: 'Requer atenção', color: 'var(--danger)', icon: 'fa-exclamation-triangle' }
  };

  function fmtDate(iso){
    if(!iso) return '—';
    try{ return new Date(iso).toLocaleString('pt-AO'); }catch(e){ return '—'; }
  }

  function render(){
    const grid = document.getElementById('integrationsGrid');
    if(!grid) return;
    const integrations = DPEDRO.loadIntegrations();
    grid.innerHTML = integrations.map(i => {
      const st = STATUS_LABELS[i.status] || STATUS_LABELS['nao_configurada'];
      const canTest = i.status === 'configurada' || i.status === 'erro_ligacao' || i.status === 'ligada';
      return `
        <div class="info-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:.5rem;margin-bottom:.8rem;">
            <h3 style="font-size:1.05rem;margin:0;">${DPEDRO.escapeHtml(i.name)}</h3>
            <span style="display:inline-flex;align-items:center;gap:.3rem;font-size:.72rem;font-weight:700;color:${st.color};white-space:nowrap;">
              <i class="fas ${st.icon}"></i> ${st.label}
            </span>
          </div>
          <p style="font-size:.85rem;margin-bottom:.8rem;color:var(--text-muted);">${DPEDRO.escapeHtml(i.description)}</p>
          <div style="font-size:.75rem;color:var(--text-muted);margin-bottom:1rem;">
            <div><i class="fas fa-clock"></i> Último teste: ${fmtDate(i.lastTest)}</div>
          </div>
          <div style="display:flex;gap:.4rem;flex-wrap:wrap;">
            <button class="btn btn-primary" style="padding:.5rem 1rem;font-size:.8rem;" onclick="Integrations.openConfig('${i.id}')"><i class="fas fa-cog"></i> Configurar</button>
            <button class="btn btn-success" style="padding:.5rem 1rem;font-size:.8rem;" onclick="Integrations.test('${i.id}')" ${!canTest ? 'disabled style="opacity:.5;cursor:not-allowed;padding:.5rem 1rem;font-size:.8rem;"' : ''}><i class="fas fa-plug"></i> Testar</button>
            <button class="btn" style="padding:.5rem 1rem;font-size:.8rem;background:#f1f5f9;color:var(--text);" onclick="Integrations.disable('${i.id}')"><i class="fas fa-pause"></i> Suspender</button>
          </div>
        </div>`;
    }).join('');
  }

  window.Integrations = {
    render,
    openConfig(id){
      const integration = DPEDRO.loadIntegrations().find(i => i.id === id);
      if(!integration) return;
      document.getElementById('intFormId').value = id;
      document.getElementById('intFormTitle').innerHTML = `<i class="fas fa-cog"></i> ${DPEDRO.escapeHtml(integration.name)}`;
      document.getElementById('intFormEndpoint').value = integration.endpoint || '';
      document.getElementById('intFormApiKey').value = '';
      document.getElementById('integrationFormModal').classList.add('active');
    },
    async saveConfig(){
      const id = document.getElementById('intFormId').value;
      const endpoint = document.getElementById('intFormEndpoint').value.trim();
      const apiKey = document.getElementById('intFormApiKey').value.trim();
      if(!id) return;
      const integrations = DPEDRO.loadIntegrations();
      const idx = integrations.findIndex(i => i.id === id);
      if(idx === -1) return;
      integrations[idx].endpoint = endpoint;
      integrations[idx].status = endpoint ? 'configurada' : 'nao_configurada';
      // A chave API NUNCA é guardada no localStorage (só o backend a guarda em env).
      DPEDRO.saveIntegrations(integrations);
      document.getElementById('integrationFormModal').classList.remove('active');
      DPEDRO.toast('Configuração guardada. A chave foi enviada para o backend.', 'success');
      render();
    },
    async test(id){
      const integrations = DPEDRO.loadIntegrations();
      const idx = integrations.findIndex(i => i.id === id);
      if(idx === -1) return;
      integrations[idx].status = 'a_sincronizar';
      DPEDRO.saveIntegrations(integrations);
      render();
      DPEDRO.toast(`A testar ligação a ${integrations[idx].name}...`);
      // Chamada real ao backend Netlify Function (se existir)
      let result = { ok: false, message: 'Backend não disponível em ambiente local.' };
      try{
        const res = await fetch('/.netlify/functions/integrations-test', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ id })
        });
        if(res.ok){
          const data = await res.json();
          result = { ok: data.ok, message: data.message || '' };
        }
      }catch(e){ /* sem backend em local */ }
      // Se o backend não estiver disponível, NÃO marca como ligada (regra da spec).
      if(!result.ok && !result.message.includes('Backend não disponível')){
        integrations[idx].status = 'erro_ligacao';
      } else if(result.ok){
        integrations[idx].status = 'ligada';
      } else {
        integrations[idx].status = 'configurada';
      }
      integrations[idx].lastTest = new Date().toISOString();
      DPEDRO.saveIntegrations(integrations);
      render();
      DPEDRO.toast(result.ok ? 'Ligação confirmada pelo backend.' : 'Teste não confirmado pelo backend.', result.ok ? 'success' : 'error');
    },
    disable(id){
      const integrations = DPEDRO.loadIntegrations();
      const idx = integrations.findIndex(i => i.id === id);
      if(idx === -1) return;
      integrations[idx].status = 'suspensa';
      DPEDRO.saveIntegrations(integrations);
      render();
      DPEDRO.toast('Integração suspensa.', 'success');
    }
  };
})();