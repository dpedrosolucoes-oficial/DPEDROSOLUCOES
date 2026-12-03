/* =========================================================
   D.PEDRO SOLUÇÕES — SPA + LOJA
   ========================================================= */
'use strict';

(function () {
  let products = [];
  let currentCategory = 'all';
  let showOnlyOffers = false;
  let detailProduct = null;
  let detailQty = 1;

  function esc(s) { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }

  function navigate(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + page)?.classList.add('active');
    document.querySelectorAll('.nav-link').forEach(a => a.classList.remove('active'));
    document.querySelector(`.nav-link[data-page="${page}"]`)?.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (page === 'loja')    { renderCats(); filter(); }
    if (page === 'inicio')  { renderFeatured(); }
    if (page === 'ia')      { window.DPEDRO_AI.renderWidget('aiContainer'); }
  }

  function renderFeatured() {
    const g = document.getElementById('featuredProducts');
    if (!g) return;
    const featured = products.filter(p => p.published && p.promo && p.promo < p.price).slice(0, 8);
    g.innerHTML = featured.map(cardHTML).join('');
  }

  function renderCats() {
    const g = document.getElementById('categoriesGrid');
    if (!g) return;
    g.innerHTML = window.DPEDRO_DB.categories.map(c => `
      <div class="category-card ${c.id === currentCategory ? 'active' : ''}" onclick="APP.setCategory('${c.id}')">
        <i class="fas ${c.icon}"></i><span>${c.name}</span>
      </div>
    `).join('');
  }

  function setCategory(c) { currentCategory = c; showOnlyOffers = false; document.getElementById('btnOfertas')?.classList.remove('active'); renderCats(); filter(); }
  function toggleOfertas() { showOnlyOffers = !showOnlyOffers; document.getElementById('btnOfertas')?.classList.toggle('active', showOnlyOffers); filter(); }

  function cardHTML(p) {
    const price = p.promo || p.price;
    const hasPromo = p.promo && p.promo < p.price;
    const inStock = p.stock > 0;
    const catName = window.DPEDRO_DB.categories.find(c => c.id === p.category)?.name || p.category;
    return `
      <div class="product-card">
        <div class="product-image" onclick="APP.openDetail(${p.id})">
          <img src="${p.image}" alt="${esc(p.name)}" loading="lazy" onerror="this.src='assets/img/1.png'">
          ${hasPromo ? '<span class="product-badge promo">PROMO</span>' : ''}
          ${!inStock ? '<span class="product-badge out">ESGOTADO</span>' : ''}
        </div>
        <div class="product-info">
          <div class="product-cat">${catName}</div>
          <h3 class="product-name" onclick="APP.openDetail(${p.id})">${esc(p.name)}</h3>
          <p class="product-specs">${esc(p.specs || '')}</p>
          <div class="product-price">
            <span class="current">${fmtKz(price)}</span>
            ${hasPromo ? `<span class="old">${fmtKz(p.price)}</span>` : ''}
          </div>
          <div class="product-stock ${inStock ? 'in' : 'out'}">
            <i class="fas fa-${inStock ? 'check-circle' : 'times-circle'}"></i> ${inStock ? `Stock: ${p.stock}` : 'Esgotado'}
          </div>
          <div class="product-actions">
            <button class="btn-add-cart" onclick="addToCart(${p.id},1)" ${!inStock ? 'disabled' : ''}><i class="fas fa-cart-plus"></i> Adicionar</button>
            <button class="btn-view" onclick="APP.openDetail(${p.id})"><i class="fas fa-eye"></i></button>
          </div>
        </div>
      </div>`;
  }

  function filter() {
    const g = document.getElementById('productsGrid');
    if (!g) return;
    const s = (document.getElementById('searchInput')?.value || '').toLowerCase();
    const sort = document.getElementById('sortSelect')?.value || 'default';
    let list = products.filter(p => {
      if (!p.published) return false;
      const matchCat = currentCategory === 'all' || p.category === currentCategory;
      const matchSearch = p.name.toLowerCase().includes(s) || (p.specs || '').toLowerCase().includes(s);
      const matchOffer = !showOnlyOffers || (p.promo && p.promo < p.price);
      return matchCat && matchSearch && matchOffer;
    });
    if (sort === 'price-asc')  list.sort((a, b) => (a.promo || a.price) - (b.promo || b.price));
    if (sort === 'price-desc') list.sort((a, b) => (b.promo || b.price) - (a.promo || a.price));
    if (sort === 'name')       list.sort((a, b) => a.name.localeCompare(b.name));
    g.innerHTML = !list.length
      ? '<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-muted);">Nenhum produto.</div>'
      : list.map(cardHTML).join('');
  }

  function openDetail(id) {
    const p = products.find(x => x.id === id);
    if (!p) return;
    detailProduct = p; detailQty = 1;
    const price = p.promo || p.price;
    const hasPromo = p.promo && p.promo < p.price;
    const inStock = p.stock > 0;
    const catName = window.DPEDRO_DB.categories.find(c => c.id === p.category)?.name || p.category;
    if (typeof gtag === 'function') gtag('event', 'view_item', { item_name: p.name, value: price });
    document.getElementById('productDetail').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:2rem;">
        <div style="border-radius:1rem;overflow:hidden;aspect-ratio:1;background:var(--bg);">
          <img src="${p.image}" alt="${esc(p.name)}" style="width:100%;height:100%;object-fit:cover;" onerror="this.src='assets/img/1.png'">
        </div>
        <div>
          <div style="color:var(--primary);font-weight:600;font-size:.85rem;text-transform:uppercase;margin-bottom:.8rem;">${catName}</div>
          <h2 style="font-size:1.6rem;margin-bottom:.5rem;">${esc(p.name)}</h2>
          <div style="color:var(--text-muted);font-size:.9rem;margin-bottom:1rem;">Marca: <strong>${esc(p.brand)}</strong> · SKU: ${p.sku}</div>
          <div style="display:flex;align-items:baseline;gap:1rem;margin:1.2rem 0;">
            <span style="font-size:2rem;font-weight:800;color:var(--success);">${fmtKz(price)}</span>
            ${hasPromo ? `<span style="font-size:1rem;color:var(--text-muted);text-decoration:line-through;">${fmtKz(p.price)}</span>` : ''}
          </div>
          <div style="margin-bottom:1rem;color:${inStock ? 'var(--success)' : 'var(--danger)'};">
            <i class="fas fa-${inStock ? 'check-circle' : 'times-circle'}"></i> ${inStock ? `Stock: ${p.stock}` : 'Esgotado'}
          </div>
          <div style="background:var(--bg);padding:.8rem;border-radius:.6rem;margin-bottom:1rem;font-size:.88rem;"><strong>Especificações:</strong> ${esc(p.specs)}</div>
          <div style="font-size:.85rem;color:var(--text-muted);margin-bottom:1rem;"><i class="fas fa-shield-alt"></i> Garantia: ${esc(p.warranty)}</div>
          ${inStock ? `
            <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.2rem;">
              <span>Qtd:</span>
              <button onclick="APP.changeQty(-1)" style="width:36px;height:36px;border-radius:50%;border:2px solid var(--border);background:var(--card);cursor:pointer;font-weight:700;">−</button>
              <span id="detailQty" style="font-weight:700;">1</span>
              <button onclick="APP.changeQty(1)" style="width:36px;height:36px;border-radius:50%;border:2px solid var(--border);background:var(--card);cursor:pointer;font-weight:700;">+</button>
            </div>
            <div style="display:flex;gap:.5rem;">
              <button class="btn btn-primary" onclick="APP.addDetail()" style="flex:1;"><i class="fas fa-cart-plus"></i> Adicionar</button>
              <button class="btn btn-success" onclick="APP.buyNow()" style="flex:1;"><i class="fab fa-whatsapp"></i> Comprar</button>
            </div>
          ` : `<div style="background:#fef2f2;padding:1rem;border-radius:.6rem;color:#991b1b;"><i class="fas fa-info-circle"></i> Esgotado.</div>`}
        </div>
      </div>`;
    document.getElementById('productModal').classList.add('active');
  }
  function changeQty(d) { if (!detailProduct) return; detailQty = Math.max(1, Math.min(detailProduct.stock, detailQty + d)); document.getElementById('detailQty').textContent = detailQty; }
  function addDetail() { if (!detailProduct) return; window.DPEDRO_CART.add(detailProduct, detailQty); closeDetail(); }
  function buyNow() {
    if (!detailProduct) return;
    const price = detailProduct.promo || detailProduct.price;
    const msg = `*PEDIDO — D.PEDRO*\n\n*Produto:* ${detailProduct.name}\n*Qtd:* ${detailQty}\n*Total:* ${fmtKz(price * detailQty)}`;
    window.open(`https://wa.me/244946299834?text=${encodeURIComponent(msg)}`, '_blank');
  }
  function closeDetail() { document.getElementById('productModal').classList.remove('active'); detailProduct = null; }

  document.addEventListener('DOMContentLoaded', () => {
    products = window.DPEDRO_DB.loadProducts();
    renderFeatured(); renderCats(); filter();
    document.getElementById('productModal')?.addEventListener('click', e => { if (e.target.id === 'productModal') closeDetail(); });
    // Métricas reais no hero
    const m = window.DPEDRO_DB.loadMetrics();
    document.querySelectorAll('[data-count]').forEach(el => {
      const key = el.dataset.count;
      if (m[key] !== undefined) el.textContent = m[key];
      else el.textContent = '0';
    });
    // Navega por hash
    const hash = location.hash.replace('#', '') || 'inicio';
    navigate(hash);
  });

  window.APP = { navigate, setCategory, toggleOfertas, filter, openDetail, changeQty, addDetail, buyNow };
  window.navigate = navigate;
  window.setCategory = setCategory;
  window.toggleOfertas = toggleOfertas;
  window.filterProducts = filter;
  window.openDetail = openDetail;
})();