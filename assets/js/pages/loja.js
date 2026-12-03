/* D.PEDRO SOLUÇÕES — Página: Loja */
(function () {
  'use strict';
  window.__PAGES__ = window.__PAGES__ || {};

  window.__PAGES__['loja'] = {
    _state: { category: 'all', showOnlyOffers: false },

    render() {
      return `
        <div class="container" style="padding-top:2rem;">
          <h2 class="section-title"><i class="fas fa-shopping-bag"></i> Loja Online</h2>
          <p class="section-subtitle">Produtos com garantia e entrega em Angola.</p>
          <div class="categories-grid" id="categoriesGrid"></div>
          <div class="filters">
            <div class="search-box"><i class="fas fa-search"></i><input type="text" id="searchInput" placeholder="Pesquisar produtos..."></div>
            <select class="sort-select" id="sortSelect">
              <option value="default">Ordenar</option>
              <option value="price-asc">Preço ↑</option>
              <option value="price-desc">Preço ↓</option>
              <option value="name">Nome A-Z</option>
            </select>
            <button class="btn-ofertas" id="btnOfertas">🔥 Ofertas</button>
          </div>
          <div class="products-grid" id="productsGrid"></div>
        </div>`;
    },

    afterRender() {
      const self = this;
      const search = document.getElementById('searchInput');
      const sort = document.getElementById('sortSelect');
      const btnOfertas = document.getElementById('btnOfertas');

      if (search) search.addEventListener('input', () => self._filter());
      if (sort) sort.addEventListener('change', () => self._filter());
      if (btnOfertas) btnOfertas.addEventListener('click', () => {
        self._state.showOnlyOffers = !self._state.showOnlyOffers;
        btnOfertas.classList.toggle('active', self._state.showOnlyOffers);
        self._filter();
      });

      this._renderCategories();
      this._filter();
    },

    _renderCategories() {
      const grid = document.getElementById('categoriesGrid');
      if (!grid) return;
      const cats = window.DPEDRO.categories;
      grid.innerHTML = cats.map(c => `
        <div class="category-card ${c.id === this._state.category ? 'active' : ''}" data-cat="${c.id}">
          <i class="fas ${c.icon}"></i><span>${c.name}</span>
        </div>`).join('');
      grid.querySelectorAll('[data-cat]').forEach(el => {
        el.addEventListener('click', () => {
          this._state.category = el.dataset.cat;
          this._renderCategories();
          this._filter();
        });
      });
    },

    _filter() {
      const grid = document.getElementById('productsGrid');
      if (!grid) return;
      const search = (document.getElementById('searchInput')?.value || '').toLowerCase();
      const sort = document.getElementById('sortSelect')?.value || 'default';
      const products = window.DPEDRO.loadProducts();

      let filtered = products.filter(p => {
        const matchCat = this._state.category === 'all' || p.category === this._state.category;
        const matchSearch = p.name.toLowerCase().includes(search) || (p.specs || '').toLowerCase().includes(search);
        const matchOffer = !this._state.showOnlyOffers || (p.promo && p.promo < p.price);
        return matchCat && matchSearch && matchOffer;
      });

      if (sort === 'price-asc') filtered.sort((a, b) => (a.promo || a.price) - (b.promo || b.price));
      if (sort === 'price-desc') filtered.sort((a, b) => (b.promo || b.price) - (a.promo || a.price));
      if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));

      if (!filtered.length) {
        grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-muted);"><i class="fas fa-search" style="font-size:3rem;margin-bottom:1rem;display:block;"></i>Nenhum produto encontrado.</div>';
        return;
      }

      grid.innerHTML = filtered.map(p => this._card(p)).join('');
    },

    _card(p) {
      const price = p.promo || p.price;
      const hasPromo = p.promo && p.promo < p.price;
      const inStock = p.stock > 0;
      const catName = window.DPEDRO.categories.find(c => c.id === p.category)?.name || p.category;
      const nameSafe = window.DPEDRO.escapeHtml(p.name);

      return `
        <div class="product-card">
          <div class="product-image" data-detail="${p.id}">
            <img src="${p.image}" alt="${nameSafe}" loading="lazy" onerror="this.src='https://placehold.co/400x300/2563eb/white?text=${encodeURIComponent(p.name)}'">
            ${hasPromo ? '<span class="product-badge promo">PROMO</span>' : ''}
            ${!inStock ? '<span class="product-badge out">ESGOTADO</span>' : ''}
          </div>
          <div class="product-info">
            <div class="product-cat">${catName}</div>
            <h3 class="product-name" data-detail="${p.id}">${nameSafe}</h3>
            <p class="product-specs">${window.DPEDRO.escapeHtml(p.specs || '')}</p>
            <div class="product-price">
              <span class="current">${window.DPEDRO.fmtKz(price)}</span>
              ${hasPromo ? `<span class="old">${window.DPEDRO.fmtKz(p.price)}</span>` : ''}
            </div>
            <div class="product-stock ${inStock ? 'in' : 'out'}"><i class="fas fa-${inStock ? 'check-circle' : 'times-circle'}"></i> ${inStock ? `Stock: ${p.stock}` : 'Esgotado'}</div>
            <div class="product-actions">
              <button class="btn-add-cart" data-add="${p.id}" ${!inStock ? 'disabled' : ''}><i class="fas fa-cart-plus"></i> Adicionar</button>
              <button class="btn-view" data-detail="${p.id}"><i class="fas fa-eye"></i></button>
            </div>
          </div>
        </div>`;
    }
  };
})();