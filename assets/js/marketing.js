/* D.PEDRO SOLUÇÕES — Marketing (KPIs e gráficos simples em canvas) */
(function(){
  'use strict';

  function drawBarChart(canvas, data, color){
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width = canvas.clientWidth * 2;
    const h = canvas.height = canvas.clientHeight * 2;
    ctx.scale(2,2);
    const cw = w/2, ch = h/2;
    ctx.clearRect(0,0,cw,ch);
    const max = Math.max(...data.map(d => d.value), 1);
    const barW = cw / data.length * 0.6;
    const gap = cw / data.length;
    data.forEach((d,i) => {
      const bh = (d.value / max) * (ch - 30);
      const x = i * gap + gap/2 - barW/2;
      const y = ch - bh - 20;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, barW, bh);
      ctx.fillStyle = '#64748b';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x + barW/2, ch - 5);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText(d.value, x + barW/2, y - 5);
    });
  }

  function drawLineChart(canvas, data, color){
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width = canvas.clientWidth * 2;
    const h = canvas.height = canvas.clientHeight * 2;
    ctx.scale(2,2);
    const cw = w/2, ch = h/2;
    ctx.clearRect(0,0,cw,ch);
    const max = Math.max(...data.map(d => d.value), 1);
    const stepX = cw / (data.length - 1 || 1);
    const pad = 20;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    data.forEach((d,i) => {
      const x = i * stepX;
      const y = ch - pad - (d.value / max) * (ch - pad * 2);
      if(i === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.stroke();
    // pontos
    data.forEach((d,i) => {
      const x = i * stepX;
      const y = ch - pad - (d.value / max) * (ch - pad * 2);
      ctx.beginPath();
      ctx.arc(x,y,3,0,Math.PI*2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x, ch - 5);
    });
  }

  window.Marketing = {
    render(){
      const kpis = document.getElementById('marketingKPIs');
      if(kpis){
        const orders = DPEDRO.loadOrders();
        const total = orders.reduce((s,o) => s + o.total, 0);
        const products = DPEDRO.loadProducts();
        kpis.innerHTML = `
          <div class="metric-card"><div class="label">Pedidos</div><div class="value">${orders.length}</div></div>
          <div class="metric-card" style="border-left-color:var(--success)"><div class="label">Receita</div><div class="value" style="font-size:1.2rem;">${DPEDRO.fmtKz(total)}</div></div>
          <div class="metric-card" style="border-left-color:var(--warning)"><div class="label">Produtos</div><div class="value">${products.length}</div></div>
          <div class="metric-card" style="border-left-color:var(--primary-light)"><div class="label">Ticket médio</div><div class="value" style="font-size:1.2rem;">${orders.length ? DPEDRO.fmtKz(Math.round(total/orders.length)) : '—'}</div></div>
        `;
      }
      // Pedidos por mês (últimos 6)
      const months = ['Jan','Fev','Mar','Abr','Mai','Jun'];
      const ordersByMonth = months.map((m,i) => {
        const count = DPEDRO.loadOrders().filter(o => new Date(o.date).getMonth() === i).length;
        return { label: m, value: count };
      });
      drawBarChart(document.getElementById('chartOrders'), ordersByMonth, '#2563eb');
      // Crescimento de clientes (mock)
      const growth = months.map((m,i) => ({ label: m, value: 20 + i * 15 }));
      drawLineChart(document.getElementById('chartGrowth'), growth, '#10b981');
      // Vendas por categoria
      const cats = DPEDRO.categories.filter(c => c.id !== 'all');
      const catData = cats.map(c => {
        const count = DPEDRO.loadOrders().reduce((s,o) => s + o.items.filter(it => DPEDRO.loadProducts().find(p => p.id === it.id && p.category === c.id)).length, 0);
        return { label: c.name.substring(0,6), value: count };
      });
      drawBarChart(document.getElementById('chartCats'), catData, '#f59e0b');
    }
  };
})();