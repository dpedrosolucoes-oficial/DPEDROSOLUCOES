/* D.PEDRO SOLUÇÕES — Base de dados (produtos + categorias + integrações) */
(function(){
  'use strict';

  const CATEGORIES = [
    { id:'all', name:'Todos', icon:'fa-th' },
    { id:'seguranca', name:'Segurança', icon:'fa-shield-alt' },
    { id:'cftv', name:'CFTV', icon:'fa-video' },
    { id:'energia', name:'Energia Solar', icon:'fa-solar-panel' },
    { id:'redes', name:'Redes', icon:'fa-network-wired' },
    { id:'acesso', name:'Acesso', icon:'fa-fingerprint' },
    { id:'informatica', name:'Informática', icon:'fa-laptop' },
    { id:'grafica', name:'Gráfica', icon:'fa-print' }
  ];

  const PRODUCTS = [
    { id:1, name:'Câmara IP Hikvision 4MP', category:'cftv', brand:'Hikvision', price:45000, promo:38000, stock:12, warranty:'2 anos', image:'https://placehold.co/600x600/2563eb/white?text=C%C3%A2mara+IP', specs:'4MP · Visão noturna · PoE · IP67', description:'Câmara dome IP de alta resolução com deteção de movimento.', published:1 },
    { id:2, name:'Kit CFTV 4 Câmaras', category:'cftv', brand:'Dahua', price:180000, promo:155000, stock:5, warranty:'1 ano', image:'https://placehold.co/600x600/2563eb/white?text=Kit+CFTV', specs:'4 câmaras 2MP + DVR + disco 1TB', description:'Kit completo de videovigilância com 4 câmaras e DVR.', published:1 },
    { id:3, name:'Painel Solar 550W', category:'energia', brand:'JA Solar', price:95000, promo:null, stock:8, warranty:'10 anos', image:'https://placehold.co/600x600/2563eb/white?text=Painel+Solar', specs:'550W · Monocristalino', description:'Painel solar de alta eficiência.', published:1 },
    { id:4, name:'Inversor Solar 3kW', category:'energia', brand:'Growatt', price:220000, promo:199000, stock:3, warranty:'5 anos', image:'https://placehold.co/600x600/2563eb/white?text=Inversor', specs:'3kW · MPPT · Off Grid', description:'Inversor solar com MPPT.', published:1 },
    { id:5, name:'Bateria Lítio 5kWh', category:'energia', brand:'Pylontech', price:480000, promo:null, stock:2, warranty:'5 anos', image:'https://placehold.co/600x600/2563eb/white?text=Bateria', specs:'5kWh · LiFePO4', description:'Bateria de lítio para solar.', published:1 },
    { id:6, name:'Switch 8 Portas Gigabit', category:'redes', brand:'TP-Link', price:35000, promo:null, stock:15, warranty:'3 anos', image:'https://placehold.co/600x600/2563eb/white?text=Switch', specs:'8 portas · Gigabit', description:'Switch gigabit de 8 portas.', published:1 },
    { id:7, name:'Router Wi-Fi 6 AX3000', category:'redes', brand:'TP-Link', price:65000, promo:55000, stock:6, warranty:'2 anos', image:'https://placehold.co/600x600/2563eb/white?text=Router', specs:'Wi-Fi 6 · AX3000', description:'Router Wi-Fi 6 de alta velocidade.', published:1 },
    { id:8, name:'Terminal Biométrico', category:'acesso', brand:'ZKTeco', price:95000, promo:null, stock:4, warranty:'2 anos', image:'https://placehold.co/600x600/2563eb/white?text=Biom%C3%A9trico', specs:'Digital · RFID', description:'Terminal de controlo de acesso biométrico.', published:1 },
    { id:9, name:'Fechadura Eletrónica', category:'acesso', brand:'Samsung', price:120000, promo:105000, stock:0, warranty:'1 ano', image:'https://placehold.co/600x600/2563eb/white?text=Fechadura', specs:'Digital · Senha · Cartão', description:'Fechadura eletrónica multifunção.', published:1 },
    { id:10, name:'Kit Alarme 4 Sensores', category:'seguranca', brand:'Paradox', price:75000, promo:68000, stock:7, warranty:'1 ano', image:'https://placehold.co/600x600/2563eb/white?text=Alarme', specs:'Central + 4 sensores + sirene', description:'Kit de alarme com sensores e sirene.', published:1 },
    { id:11, name:'Notebook Core i5', category:'informatica', brand:'HP', price:450000, promo:null, stock:3, warranty:'1 ano', image:'https://placehold.co/600x600/2563eb/white?text=Notebook', specs:'i5 · 8GB RAM · 256GB SSD', description:'Notebook para trabalho e estudo.', published:1 },
    { id:12, name:'Cartões de Visita (500un)', category:'grafica', brand:'D.PEDRO', price:25000, promo:20000, stock:50, warranty:'N/A', image:'https://placehold.co/600x600/2563eb/white?text=Cart%C3%B5es', specs:'500 unidades · 4/4 cores', description:'Impressão de cartões de visita.', published:1 }
  ];

  const INTEGRATIONS = [
    { id:'kanawa', name:'Kanawa Soft ERP', category:'erp', description:'Sincronização de produtos, clientes, vendas e inventário.', doc:'https://kanawa.ao/docs', status:'nao_configurada', lastTest:null },
    { id:'woocommerce', name:'WooCommerce', category:'ecommerce', description:'Produtos, encomendas e clientes da loja online.', doc:'https://woocommerce.com/document/woocommerce-rest-api/', status:'nao_configurada', lastTest:null },
    { id:'shopify', name:'Shopify', category:'ecommerce', description:'Catálogo e encomendas da loja Shopify.', doc:'https://shopify.dev/api', status:'nao_configurada', lastTest:null },
    { id:'supabase', name:'Supabase', category:'database', description:'Base de dados, autenticação e armazenamento.', doc:'https://supabase.com/docs', status:'ligada', lastTest:new Date().toISOString() },
    { id:'google-sheets', name:'Google Sheets', category:'data', description:'Importação e exportação de dados.', doc:'https://developers.google.com/sheets/api', status:'nao_configurada', lastTest:null },
    { id:'whatsapp', name:'WhatsApp Cloud API', category:'messaging', description:'Envio e receção de mensagens.', doc:'https://developers.facebook.com/docs/whatsapp/cloud-api', status:'nao_configurada', lastTest:null },
    { id:'stripe', name:'Stripe', category:'payments', description:'Pagamentos e transações.', doc:'https://stripe.com/docs/api', status:'nao_configurada', lastTest:null },
    { id:'multicaixa', name:'Multicaixa', category:'payments', description:'Pagamentos via Multicaixa Express.', doc:'https://www.emis.co.ao', status:'nao_configurada', lastTest:null },
    { id:'saft', name:'SAFT-AO', category:'fiscal', description:'Exportação de ficheiros SAFT para AGT.', doc:'https://www.agt.minfin.gov.ao', status:'nao_configurada', lastTest:null },
    { id:'custom', name:'API Personalizada', category:'custom', description:'Ligação a APIs documentadas.', doc:'#', status:'nao_configurada', lastTest:null }
  ];

  const KEYS = {
    products: 'dpedro_products_v3',
    integrations: 'dpedro_integrations_v3',
    cart: 'dpedro_cart_v3',
    orders: 'dpedro_orders_v3',
    admin: 'dpedro_admin_v3',
    theme: 'dpedro_theme_v3'
  };

  function load(key, defaults){
    try{
      const raw = localStorage.getItem(key);
      if(raw){ const p = JSON.parse(raw); if(Array.isArray(p) && p.length) return p; }
    }catch(e){}
    return JSON.parse(JSON.stringify(defaults));
  }
  function save(key, data){ localStorage.setItem(key, JSON.stringify(data)); }

  window.DPEDRO = {
    categories: CATEGORIES,
    productDefaults: PRODUCTS,
    integrationDefaults: INTEGRATIONS,
    keys: KEYS,
    loadProducts: () => load(KEYS.products, PRODUCTS),
    saveProducts: (list) => save(KEYS.products, list),
    loadIntegrations: () => load(KEYS.integrations, INTEGRATIONS),
    saveIntegrations: (list) => save(KEYS.integrations, list),
    loadCart: () => { try{ return JSON.parse(localStorage.getItem(KEYS.cart) || '[]'); }catch(e){ return []; } },
    saveCart: (list) => save(KEYS.cart, list),
    loadOrders: () => { try{ return JSON.parse(localStorage.getItem(KEYS.orders) || '[]'); }catch(e){ return []; } },
    saveOrders: (list) => save(KEYS.orders, list),
    isAdmin: () => localStorage.getItem(KEYS.admin) === 'true',
    setAdmin: (v) => v ? localStorage.setItem(KEYS.admin, 'true') : localStorage.removeItem(KEYS.admin),
    theme: () => localStorage.getItem(KEYS.theme),
    setTheme: (t) => localStorage.setItem(KEYS.theme, t),
    fmtKz: (n) => 'Kz ' + Number(n).toLocaleString('pt-AO'),
    escapeHtml: (s) => { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; },
    toast: (msg, type) => {
      const t = document.getElementById('toast');
      if(!t) return;
      t.textContent = msg;
      t.style.background = type === 'error' ? 'var(--danger)' : type === 'success' ? 'var(--success)' : 'var(--primary-dark)';
      t.classList.add('show');
      clearTimeout(t._timer);
      t._timer = setTimeout(() => t.classList.remove('show'), 3000);
    }
  };
})();