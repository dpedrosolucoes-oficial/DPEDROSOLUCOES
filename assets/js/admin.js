/* D.PEDRO SOLUÇÕES — Painel Administrativo */
(function(){
  'use strict';

  // A palavra-passe nunca é validada no navegador; o backend gere a sessão.

  let products = DPEDRO.loadProducts();

  window.doLogin = async function(){
    const email = document.getElementById('adminEmail')?.value.trim();
    const password = document.getElementById('adminPassword')?.value;
    const error = document.getElementById('loginError');
    if(!email || !password){ if(error) error.textContent = 'Informe o email e a palavra-passe.'; return; }
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      const data = await response.json().catch(() => ({}));
      if(!response.ok) throw new Error(data.error || 'Credenciais inválidas.');
      DPEDRO.setAdmin(true);
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('adminPanel').style.display = 'block';
      renderAdmin();
      DPEDRO.toast('Sessão iniciada com segurança.', 'success');
    } catch(e) {
      if(error) error.textContent = e.message || 'Falha de ligação ao servidor.';
    }
  };

  window.switchTab = function(tab, btn){
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.admin-content').forEach(c => c.style.display = 'none');
    const el = document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1));
    if(el) el.style.display = 'block';
    if(tab === 'pedidos') renderOrders();
    if(tab === 'integracoes' && window.Integrations) Integrations.render();
    if(tab === 'marketing' && window.Marketing) Marketing.render();
    if(tab === 'pagamentos') renderPayments();
    if(tab === 'config') loadConfig();
  };

  function renderAdmin(){
    products = DPEDRO.loadProducts();
    document.getElementById('statTotal').textContent = products.length;
    document.getElementById('statStock').textContent = products.filter(p => p.stock > 0).length;
    document.getElementById('statOut').textContent = products.filter(p => p.stock === 0).length;
    document.getElementById('statPublished').textContent = products.filter(p => p.published).length;
    document.getElementById('adminTableBody').innerHTML = products.map(p => `
      <tr>
        <td><img src="${p.image}" onerror="this.src='https://placehold.co/44x44/2563eb/white?text=P'"></td>
        <td><strong>${DPEDRO.escapeHtml(p.name)}</strong></td>
        <td>${DPEDRO.categories.find(c => c.id === p.category)?.name || p.category}</td>
        <td>${p.promo ? '<span style="color:var(--warning)">' + DPEDRO.fmtKz(p.promo) + '</span>' : DPEDRO.fmtKz(p.price)}</td>
        <td>${p.stock}</td>
        <td>${p.published ? '<span style="color:var(--success)">Publicado</span>' : '<span style="color:var(--text-muted)">Rascunho</span>'}</td>
        <td>
          <button class="btn-icon-sm" style="background:var(--warning);color:#fff;" onclick="editProduct(${p.id})"><i class="fas fa-edit"></i></button>
          <button class="btn-icon-sm" style="background:var(--danger);color:#fff;" onclick="deleteProduct(${p.id})"><i class="fas fa-trash"></i></button>
        </td>
      </tr>`).join('');
  }

  window.renderOrders = function(){
    const orders = DPEDRO.loadOrders();
    const list = document.getElementById('ordersList');
    if(!list) return;
    if(!orders.length){
      list.innerHTML = '<div style="text-align:center;padding:3rem;color:var(--text-muted);"><i class="fas fa-receipt" style="font-size:3rem;margin-bottom:1rem;display:block;"></i>Nenhum pedido</div>';
      return;
    }
    list.innerHTML = orders.slice().reverse().map(o => `
      <div style="background:var(--bg);padding:1rem;border-radius:var(--radius);margin-bottom:.8rem;">
        <div style="display:flex;justify-content:space-between;margin-bottom:.5rem;flex-wrap:wrap;gap:.5rem;">
          <strong>#${o.id.toString().slice(-6)}</strong>
          <small style="color:var(--text-muted)">${new Date(o.date).toLocaleString('pt-AO')}</small>
          <span style="color:var(--success);font-weight:700;">${DPEDRO.fmtKz(o.total)}</span>
          <span style="background:var(--primary-light);color:#fff;padding:.2rem .6rem;border-radius:20px;font-size:.75rem;">${o.method}</span>
        </div>
        <div style="font-size:.85rem;color:var(--text-muted);">${o.items.map(i => `• ${DPEDRO.escapeHtml(i.name)} (x${i.qty}) - ${DPEDRO.fmtKz(i.price*i.qty)}`).join('<br>')}</div>
      </div>`).join('');
  };

  window.renderPayments = function(){
    const list = document.getElementById('paymentsList');
    if(!list) return;
    const methods = [
      { name: 'Multicaixa Express', icon: 'fa-credit-card', status: 'ativo' },
      { name: 'Transferência bancária', icon: 'fa-university', status: 'ativo' },
      { name: 'Dinheiro', icon: 'fa-money-bill', status: 'ativo' },
      { name: 'Stripe', icon: 'fa-stripe', status: 'inativo' }
    ];
    list.innerHTML = `<div class="card-grid">${methods.map(m => `
      <div class="info-card">
        <div class="info-card-icon"><i class="fas ${m.icon}"></i></div>
        <h3>${m.name}</h3>
        <p style="color:${m.status === 'ativo' ? 'var(--success)' : 'var(--text-muted)'};">${m.status === 'ativo' ? '✓ Ativo' : '○ Inativo'}</p>
      </div>`).join('')}</div>`;
  };

  window.openForm = function(id){
    document.getElementById('formTitle').innerHTML = id ? '<i class="fas fa-edit"></i> Editar' : '<i class="fas fa-plus"></i> Novo';
    document.getElementById('formId').value = id || '';
    document.getElementById('formCategory').innerHTML = DPEDRO.categories.filter(c => c.id !== 'all').map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    if(id){
      const p = products.find(x => x.id === id);
      if(p){
        document.getElementById('formName').value = p.name || '';
        document.getElementById('formCategory').value = p.category || 'seguranca';
        document.getElementById('formBrand').value = p.brand || '';
        document.getElementById('formPrice').value = p.price ?? '';
        document.getElementById('formCost').value = p.acquisitionCost ?? '';
        document.getElementById('formMarkup').value = p.markupPercent ?? DPEDRO.getPricingConfig().defaultMarkupPercent;
        document.getElementById('formPromo').value = p.promo || '';
        document.getElementById('formStock').value = p.stock || 0;
        document.getElementById('formWarranty').value = p.warranty || '';
        document.getElementById('formImage').value = p.image || '';
        document.getElementById('formSpecs').value = p.specs || '';
        document.getElementById('formDescription').value = p.description || '';
        document.getElementById('formPublished').value = p.published ? '1' : '0';
      }
    } else {
      ['formName','formBrand','formPrice','formCost','formPromo','formStock','formWarranty','formImage','formSpecs','formDescription'].forEach(k => document.getElementById(k).value = '');
      document.getElementById('formMarkup').value = DPEDRO.getPricingConfig().defaultMarkupPercent;
      document.getElementById('formCategory').value = 'seguranca';
      document.getElementById('formPublished').value = '1';
    }
    document.getElementById('formModal').classList.add('active');
  };

  window.closeForm = function(){ document.getElementById('formModal').classList.remove('active'); };

  window.saveForm = function(){
    const id = document.getElementById('formId').value;
    const name = document.getElementById('formName').value.trim();
    const enteredPrice = Number(document.getElementById('formPrice').value);
    const acquisitionCostRaw = document.getElementById('formCost').value;
    const acquisitionCost = acquisitionCostRaw === '' ? null : Number(acquisitionCostRaw);
    const markupPercent = Number(document.getElementById('formMarkup').value);
    if(!name || (acquisitionCost === null && (!Number.isFinite(enteredPrice) || enteredPrice <= 0))){ alert('Preencha o nome e informe o custo total ou o preço de venda.'); return; }
    if(acquisitionCost !== null && (!Number.isFinite(acquisitionCost) || acquisitionCost < 0)){ alert('O custo total deve ser um valor válido e não negativo.'); return; }
    if(!Number.isFinite(markupPercent) || markupPercent < 0){ alert('O acréscimo deve ser um valor válido e não negativo.'); return; }
    const calculatedPrice = acquisitionCost !== null ? DPEDRO.calculateSalePrice(acquisitionCost, markupPercent) : enteredPrice;
    if(!Number.isFinite(calculatedPrice) || calculatedPrice <= 0){ alert('Preço de venda inválido.'); return; }
    const data = {
      name,
      category: document.getElementById('formCategory').value,
      brand: document.getElementById('formBrand').value.trim(),
      price: calculatedPrice,
      acquisitionCost,
      markupPercent,
      promo: parseInt(document.getElementById('formPromo').value) || null,
      stock: parseInt(document.getElementById('formStock').value) || 0,
      warranty: document.getElementById('formWarranty').value.trim(),
      image: document.getElementById('formImage').value.trim() || `https://placehold.co/600x600/2563eb/white?text=${encodeURIComponent(name)}`,
      specs: document.getElementById('formSpecs').value.trim(),
      description: document.getElementById('formDescription').value.trim(),
      published: document.getElementById('formPublished').value === '1'
    };
    if(id){
      const idx = products.findIndex(p => p.id === parseInt(id));
      if(idx > -1) products[idx] = { ...products[idx], ...data };
    } else {
      const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
      products.push({ id: newId, ...data });
    }
    DPEDRO.saveProducts(products);
    closeForm();
    renderAdmin();
    DPEDRO.toast('Produto guardado', 'success');
  };

  window.editProduct = (id) => openForm(id);
  window.deleteProduct = (id) => {
    if(!confirm('Eliminar este produto?')) return;
    products = products.filter(p => p.id !== id);
    DPEDRO.saveProducts(products);
    renderAdmin();
    DPEDRO.toast('Produto eliminado', 'success');
  };

  window.exportAll = function(){
    const data = { products, orders: DPEDRO.loadOrders(), integrations: DPEDRO.loadIntegrations() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'backup-dpedro-' + Date.now() + '.json'; a.click();
    URL.revokeObjectURL(url);
  };

  window.resetAll = function(){
    if(!confirm('APAGAR TODOS OS DADOS e restaurar originais?')) return;
    localStorage.clear();
    location.reload();
  };

  function loadConfig(){
    const cfg = JSON.parse(localStorage.getItem('dpedro_config') || '{}');
    document.getElementById('cfgStoreName').value = cfg.storeName || 'D.PEDRO SOLUÇÕES';
    document.getElementById('cfgDefaultMarkup').value = DPEDRO.getPricingConfig().defaultMarkupPercent;
    const campaign = JSON.parse(localStorage.getItem('dpedro_campaign_v1') || '{}');
    document.getElementById('cfgCampaignEnabled').checked = campaign.enabled === true;
    document.getElementById('cfgCampaignName').value = campaign.name || '';
    document.getElementById('cfgCampaignStart').value = campaign.startDate || '';
    document.getElementById('cfgCampaignEnd').value = campaign.endDate || '';
  }

  window.ADMIN = {
    saveConfig(){
      const cfg = { storeName: document.getElementById('cfgStoreName').value };
      const defaultMarkupPercent = Number(document.getElementById('cfgDefaultMarkup').value);
      if(!Number.isFinite(defaultMarkupPercent) || defaultMarkupPercent < 0){ alert('Informe um acréscimo padrão válido e não negativo.'); return; }
      DPEDRO.savePricingConfig({ defaultMarkupPercent });
      localStorage.setItem('dpedro_config', JSON.stringify(cfg));
      const campaign = {
        enabled: document.getElementById('cfgCampaignEnabled').checked,
        name: document.getElementById('cfgCampaignName').value.trim(),
        startDate: document.getElementById('cfgCampaignStart').value,
        endDate: document.getElementById('cfgCampaignEnd').value,
        discountPercent: 15
      };
      if(campaign.enabled && (!campaign.name || !campaign.startDate || !campaign.endDate || campaign.endDate < campaign.startDate)){
        alert('Para ativar a campanha, informe nome e datas válidas.');
        return;
      }
      localStorage.setItem('dpedro_campaign_v1', JSON.stringify(campaign));
      DPEDRO.toast('Configuração guardada', 'success');
    }
  };

  // Restaurar a interface apenas depois de validar a sessão no servidor.
  document.addEventListener('DOMContentLoaded', () => {
    if(DPEDRO.isAdmin()){
      fetch('/api/auth/me', { credentials: 'include' })
        .then(response => {
          if(!response.ok) throw new Error('Sessão inválida');
          return response.json();
        })
        .then(() => {
          document.getElementById('loginScreen').style.display = 'none';
          document.getElementById('adminPanel').style.display = 'block';
          renderAdmin();
        })
        .catch(() => DPEDRO.setAdmin(false));
    }
    document.getElementById('adminPassword')?.addEventListener('keypress', e => {
      if(e.key === 'Enter') doLogin();
    });
  });

  window.doLogout = async function(){
    try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }); } catch (_) {}
    DPEDRO.setAdmin(false);
    window.location.reload();
  };
})();