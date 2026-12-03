/* D.PEDRO SOLUÇÕES — Carrinho de compras */
(function(){
  'use strict';

  function fmt(n){ return DPEDRO.fmtKz(n); }

  function updateBadge(){
    const total = DPEDRO.loadCart().reduce((s,i) => s + i.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = total);
  }

  window.Cart = {
    add(id, qty){
      const product = DPEDRO.loadProducts().find(p => p.id === id);
      if(!product) return;
      qty = Math.max(1, parseInt(qty) || 1);
      const items = DPEDRO.loadCart();
      const idx = items.findIndex(i => i.id === id);
      const price = product.promo || product.price;
      if(idx > -1){
        items[idx].qty = Math.min(product.stock, items[idx].qty + qty);
      } else {
        items.push({ id: product.id, name: product.name, price, image: product.image, qty: Math.min(product.stock, qty) });
      }
      DPEDRO.saveCart(items);
      this.render();
      updateBadge();
      DPEDRO.toast(`${product.name} adicionado ao carrinho`, 'success');
      this.open();
    },
    remove(id){
      DPEDRO.saveCart(DPEDRO.loadCart().filter(i => i.id !== id));
      this.render();
      updateBadge();
    },
    changeQty(id, delta){
      const items = DPEDRO.loadCart();
      const it = items.find(i => i.id === id);
      if(!it) return;
      it.qty = Math.max(1, it.qty + delta);
      DPEDRO.saveCart(items);
      this.render();
      updateBadge();
    },
    render(){
      const items = DPEDRO.loadCart();
      const box = document.getElementById('cartItems');
      const totalEl = document.getElementById('cartTotal');
      if(!box) return;
      if(!items.length){
        box.innerHTML = '<div class="cart-empty"><i class="fas fa-shopping-cart"></i>O seu carrinho está vazio.</div>';
      } else {
        box.innerHTML = items.map(i => `
          <div class="cart-item">
            <img src="${i.image}" alt="${DPEDRO.escapeHtml(i.name)}" onerror="this.src='https://placehold.co/60x60/2563eb/white?text=P'">
            <div class="cart-item-info">
              <h4>${DPEDRO.escapeHtml(i.name)}</h4>
              <div class="price">${fmt(i.price)}</div>
              <div class="cart-item-qty">
                <button onclick="Cart.changeQty(${i.id},-1)">−</button>
                <span>${i.qty}</span>
                <button onclick="Cart.changeQty(${i.id},1)">+</button>
              </div>
            </div>
            <button class="cart-item-remove" onclick="Cart.remove(${i.id})"><i class="fas fa-trash"></i></button>
          </div>`).join('');
      }
      const total = items.reduce((s,i) => s + i.price * i.qty, 0);
      if(totalEl) totalEl.textContent = fmt(total);
    },
    open(){
      document.getElementById('cartDrawer')?.classList.add('open');
      document.getElementById('cartBackdrop')?.classList.add('active');
      this.render();
    },
    close(){
      document.getElementById('cartDrawer')?.classList.remove('open');
      document.getElementById('cartBackdrop')?.classList.remove('active');
    },
    checkoutWhatsApp(){
      const items = DPEDRO.loadCart();
      if(!items.length){ DPEDRO.toast('Carrinho vazio', 'error'); return; }
      const total = items.reduce((s,i) => s + i.price * i.qty, 0);
      let msg = '*PEDIDO — D.PEDRO SOLUÇÕES*\n\n';
      items.forEach(i => { msg += `• ${i.name} (x${i.qty}) — ${fmt(i.price*i.qty)}\n`; });
      msg += `\n*TOTAL:* ${fmt(total)}`;
      const orders = DPEDRO.loadOrders();
      orders.push({ id: Date.now(), date: new Date().toISOString(), total, method: 'WhatsApp', items });
      DPEDRO.saveOrders(orders);
      window.open('https://wa.me/244946299834?text=' + encodeURIComponent(msg), '_blank');
      DPEDRO.saveCart([]);
      this.render();
      updateBadge();
      this.close();
    },
    checkoutEmail(){
      const items = DPEDRO.loadCart();
      if(!items.length){ DPEDRO.toast('Carrinho vazio', 'error'); return; }
      const total = items.reduce((s,i) => s + i.price * i.qty, 0);
      let body = 'PEDIDO — D.PEDRO SOLUÇÕES\n\n';
      items.forEach(i => { body += `${i.name} (x${i.qty}) — ${fmt(i.price*i.qty)}\n`; });
      body += `\nTOTAL: ${fmt(total)}`;
      const orders = DPEDRO.loadOrders();
      orders.push({ id: Date.now(), date: new Date().toISOString(), total, method: 'Email', items });
      DPEDRO.saveOrders(orders);
      window.location.href = 'mailto:dpedroservice@gmail.com?subject=Pedido%20D.PEDRO&body=' + encodeURIComponent(body);
      DPEDRO.saveCart([]);
      this.render();
      updateBadge();
      this.close();
    }
  };

  // Aliases globais usados nos HTML
  window.addToCart = (id, qty) => Cart.add(id, qty);
  window.openCart = () => Cart.open();
  window.closeCart = () => Cart.close();
  window.checkoutWhatsApp = () => Cart.checkoutWhatsApp();
  window.checkoutEmail = () => Cart.checkoutEmail();

  document.addEventListener('DOMContentLoaded', () => { updateBadge(); Cart.render(); });
})();