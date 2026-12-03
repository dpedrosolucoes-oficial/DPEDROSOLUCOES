/* =========================================================
   D.PEDRO — Store híbrido (memória + localStorage + backend)
   ========================================================= */
'use strict';

const STORE = (() => {
  const K = {
    PRODUCTS: 'dp_products_v1',
    CART: 'dp_cart_v1',
    ORDERS: 'dp_orders_v1',
    MSGS: 'dp_msgs_v1',
    INTEG: 'dp_integrations_v1',
    AUTH: 'dp_admin_auth',
    THEME: 'dp_theme',
  };

  const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const state = {
    products: load(K.PRODUCTS) || [],
    cart: load(K.CART) || [],
    orders: load(K.ORDERS) || [],
    msgs: load(K.MSGS) || [],
    integrations: load(K.INTEG) || [],
  };

  // ---------- Produtos ----------
  async function carregarProdutos() {
    try {
      const p = await API.listarProdutos();
      if (Array.isArray(p)) { state.products = p; save(K.PRODUCTS, p); }
    } catch { /* cache */ }
    return state.products;
  }
  async function carregarProdutosAdmin() {
    try {
      const p = await API.listarProdutosAdmin();
      if (Array.isArray(p)) { state.products = p; save(K.PRODUCTS, p); }
    } catch { /* cache */ }
    return state.products;
  }

  async function criarProduto(p) {
    try { const r = await API.criarProduto(p); await carregarProdutosAdmin(); return r; }
    catch {
      API.enqueue({ method: 'POST', url: '/api/admin/produtos', body: p });
      const temp = { ...p, id: Date.now(), sku: p.sku || 'SKU-' + Date.now(), _pending: true };
      state.products.push(temp); save(K.PRODUCTS, state.products);
      return temp;
    }
  }
  async function atualizarProduto(id, p) {
    try { const r = await API.atualizarProduto(id, p); await carregarProdutosAdmin(); return r; }
    catch {
      API.enqueue({ method: 'PUT', url: `/api/admin/produtos/${id}`, body: p });
      const i = state.products.findIndex(x => x.id === id);
      if (i > -1) state.products[i] = { ...state.products[i], ...p, _pending: true };
      save(K.PRODUCTS, state.products);
    }
  }
  async function excluirProduto(id) {
    try { await API.excluirProduto(id); await carregarProdutosAdmin(); }
    catch {
      API.enqueue({ method: 'DELETE', url: `/api/admin/produtos/${id}` });
      state.products = state.products.filter(x => x.id !== id);
      save(K.PRODUCTS, state.products);
    }
  }
  async function publicarProduto(id) {
    try { await API.publicarProduto(id); await carregarProdutosAdmin(); }
    catch {
      API.enqueue({ method: 'POST', url: `/api/admin/produtos/${id}/publicar` });
      const p = state.products.find(x => x.id === id);
      if (p) { p.publicado = true; save(K.PRODUCTS, state.products); }
    }
  }
  async function partilharProduto(id) {
    try { await API.partilharProduto(id); await carregarProdutosAdmin(); }
    catch {
      API.enqueue({ method: 'POST', url: `/api/admin/produtos/${id}/partilhar` });
      const p = state.products.find(x => x.id === id);
      if (p) { p.partilhado = true; save(K.PRODUCTS, state.products); }
    }
  }

  // ---------- Carrinho ----------
  function addCarrinho(produto, qty) {
    const price = Number(produto.promo || produto.preco || produto.price || 0);
    const ex = state.cart.find(i => i.id === produto.id);
    if (ex) ex.qty = Math.min(produto.stock || 999, ex.qty + qty);
    else state.cart.push({
      id: produto.id,
      name: produto.nome || produto.name,
      price,
      image: produto.imagem || produto.image,
      qty: Math.min(produto.stock || 999, qty),
    });
    save(K.CART, state.cart);
  }
  function removeCarrinho(id) { state.cart = state.cart.filter(i => i.id !== id); save(K.CART, state.cart); }
  function alterarQtyCarrinho(id, delta) {
    const it = state.cart.find(i => i.id === id);
    if (!it) return;
    it.qty = Math.max(1, it.qty + delta);
    save(K.CART, state.cart);
  }
  function limparCarrinho() { state.cart = []; save(K.CART, state.cart); }
  function totalCarrinho() { return state.cart.reduce((s, i) => s + i.price * i.qty, 0); }

  // ---------- Checkout ----------
  async function checkout(cliente, metodo) {
    const payload = {
      cliente,
      itens: state.cart.map(i => ({ product_id: i.id, quantidade: i.qty })),
      metodo_pagamento: metodo,
    };
    try {
      const r = await API.checkout(payload);
      state.cart.forEach(i => {
        const p = state.products.find(x => x.id === i.id);
        if (p) p.stock = Math.max(0, (p.stock || 0) - i.qty);
      });
      save(K.PRODUCTS, state.products);
      const order = {
        id: r.numero || 'DP-' + Date.now(),
        numero: r.numero,
        total: Number(r.total),
        method: metodo,
        date: new Date().toISOString(),
        items: state.cart.map(i => ({ ...i })),
        status: r.estado || 'pendente',
      };
      state.orders.unshift(order);
      save(K.ORDERS, state.orders);
      limparCarrinho();
      return { ok: true, order, offline: false };
    } catch {
      const orderId = 'DP-OFF-' + Date.now();
      const order = {
        id: orderId, numero: orderId, date: new Date().toISOString(),
        cliente, method: metodo, status: 'pendente',
        items: state.cart.map(i => ({ ...i })),
        total: totalCarrinho(), _pending: true,
      };
      state.orders.unshift(order); save(K.ORDERS, state.orders);
      API.enqueue({ method: 'POST', url: '/api/loja/checkout', body: payload });
      state.cart.forEach(i => {
        const p = state.products.find(x => x.id === i.id);
        if (p) p.stock = Math.max(0, (p.stock || 0) - i.qty);
      });
      save(K.PRODUCTS, state.products);
      limparCarrinho();
      return { ok: true, order, offline: true };
    }
  }

  // ---------- Encomendas / mensagens ----------
  async function carregarEncomendas() {
    try {
      const e = await API.listarEncomendas();
      if (Array.isArray(e)) { state.orders = e; save(K.ORDERS, e); }
    } catch { /* cache */ }
    return state.orders;
  }
  async function atualizarEncomenda(id, patch) {
    try { await API.atualizarEncomenda(id, patch); await carregarEncomendas(); }
    catch {
      API.enqueue({ method: 'PATCH', url: `/api/admin/encomendas/${id}`, body: patch });
      const o = state.orders.find(x => x.id === id);
      if (o) { Object.assign(o, patch); save(K.ORDERS, state.orders); }
    }
  }

  async function carregarMensagens(estado) {
    try {
      const m = await API.listarMensagens(estado);
      if (Array.isArray(m)) { state.msgs = m; save(K.MSGS, m); }
    } catch { /* cache */ }
    return state.msgs;
  }
  async function enviarContacto(payload) {
    try { return await API.enviarContacto(payload); }
    catch {
      const m = { id: Date.now(), ...payload, date: new Date().toISOString(), status: 'novo', _pending: true };
      state.msgs.unshift(m); save(K.MSGS, state.msgs);
      API.enqueue({ method: 'POST', url: '/api/institucional/contacto', body: payload });
      return m;
    }
  }
  async function atualizarMensagem(id, estado) {
    try { await API.atualizarMensagem(id, estado); await carregarMensagens(); }
    catch {
      API.enqueue({ method: 'PATCH', url: `/api/admin/mensagens/${id}`, body: { estado } });
      const m = state.msgs.find(x => x.id === id);
      if (m) { m.estado = estado; save(K.MSGS, state.msgs); }
    }
  }
  async function excluirMensagem(id) {
    try { await API.excluirMensagem(id); await carregarMensagens(); }
    catch {
      API.enqueue({ method: 'DELETE', url: `/api/admin/mensagens/${id}` });
      state.msgs = state.msgs.filter(m => m.id !== id); save(K.MSGS, state.msgs);
    }
  }

  // ---------- Integrações ----------
  async function carregarIntegracoes() {
    try {
      const i = await API.listarIntegracoes();
      if (Array.isArray(i)) { state.integrations = i; save(K.INTEG, i); }
    } catch { /* cache */ }
    return state.integrations;
  }

  // ---------- Sincronização ----------
  async function sincronizar() {
    const fila = API.drainQueue();
    if (!fila.length) return { enviadas: 0, falhadas: 0 };
    let ok = 0, fail = 0;
    for (const op of fila) {
      try { await API.call(op.method, op.url, op.body); ok++; }
      catch { API.enqueue(op); fail++; }
    }
    return { enviadas: ok, falhadas: fail };
  }

  // ---------- Auth local ----------
  const isAdmin = () => localStorage.getItem(K.AUTH) === '1';
  const setAdmin = (v) => v ? localStorage.setItem(K.AUTH, '1') : localStorage.removeItem(K.AUTH);

  // ---------- Tema ----------
  const isDark = () => localStorage.getItem(K.THEME) === 'dark';
  const setDark = (v) => { localStorage.setItem(K.THEME, v ? 'dark' : 'light'); document.body.classList.toggle('dark', v); };

  return {
    state, K,
    carregarProdutos, carregarProdutosAdmin,
    criarProduto, atualizarProduto, excluirProduto, publicarProduto, partilharProduto,
    addCarrinho, removeCarrinho, alterarQtyCarrinho, limparCarrinho, totalCarrinho,
    checkout,
    carregarEncomendas, atualizarEncomenda,
    carregarMensagens, enviarContacto, atualizarMensagem, excluirMensagem,
    carregarIntegracoes,
    sincronizar,
    isAdmin, setAdmin,
    isDark, setDark,
    save, load,
  };
})();

window.STORE = STORE;