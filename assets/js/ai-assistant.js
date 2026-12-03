/* =========================================================
   D.PEDRO SOLUÇÕES — ASSISTENTE IA
   Responde com base em base de conhecimento local.
   Fallback: encaminha para WhatsApp se não souber.
   ========================================================= */
'use strict';

(function () {
  const WA = '244946299834';

  const KB = [
    { keys: ['horário','horario','aberto','funciona'], answer: 'Funcionamos de Segunda a Sexta das 8h00 às 17h00 e Sábado das 8h00 às 13h00.' },
    { keys: ['morada','endereço','onde','localização','sede'], answer: 'A nossa sede está em Viana, Vila Flor, Luanda — Rua Direita da Engevia.' },
    { keys: ['telefone','contacto','número','whatsapp'], answer: 'Pode contactar-nos pelos números +244 946 299 834 / +244 959 777 301 ou WhatsApp.' },
    { keys: ['email','e-mail','correio'], answer: 'O nosso email é dpedroservice@gmail.com.' },
    { keys: ['cftv','câmera','camara','vigilância','segurança'], answer: 'Instalamos sistemas CFTV com câmaras IP, acesso remoto via app e gravação 24/7. Peça orçamento pelo WhatsApp.' },
    { keys: ['solar','energia','painel','inversor','bateria'], answer: 'Fazemos instalação de sistemas solares off grid e híbridos, com painéis, inversores e baterias.' },
    { keys: ['erp','kanawa','software','gestão'], answer: 'O KanawaSoft ERP é o nosso sistema de gestão completo para Windows. Consulte a página ERP para planos e demonstração.' },
    { keys: ['prazo','entrega','demora','tempo'], answer: 'Entregamos em Luanda em 24-48h após confirmação do pagamento.' },
    { keys: ['pagamento','pagar','multicaixa','transferência'], answer: 'Aceitamos Multicaixa Express, transferência bancária, dinheiro e (em breve) Stripe.' },
    { keys: ['garantia'], answer: 'Todos os produtos têm garantia de fábrica (1 a 3 anos) e as instalações têm 1 ano.' },
    { keys: ['formação','curso','aprender'], answer: 'Temos cursos de CFTV, energia solar, redes e programação. Inscreva-se pelo WhatsApp.' },
    { keys: ['preço','custo','valor','quanto'], answer: 'Os preços variam por produto. Consulte a Loja ou peça um orçamento personalizado.' },
    { keys: ['empresa','quem','história','sobre'], answer: 'A D.PEDRO SOLUÇÕES é uma empresa angolana fundada em 2021, especializada em tecnologia, segurança e energia.' }
  ];

  function findAnswer(text) {
    const t = text.toLowerCase();
    for (const item of KB) {
      if (item.keys.some(k => t.includes(k))) return item.answer;
    }
    return null;
  }

  function answer(question) {
    const a = findAnswer(question);
    if (a) return { text: a, confident: true };
    return {
      text: `Não tenho a resposta exata para "${question}", mas posso encaminhar-te para a nossa equipa no WhatsApp. Queres falar com um especialista?`,
      confident: false
    };
  }

  function renderWidget(containerId) {
    const c = document.getElementById(containerId);
    if (!c) return;
    c.innerHTML = `
      <div class="ai-widget" style="background:var(--card);border-radius:1.2rem;padding:1.5rem;box-shadow:var(--shadow);">
        <h3 style="display:flex;align-items:center;gap:.5rem;margin-bottom:1rem;color:var(--text);">
          <i class="fas fa-robot" style="color:var(--primary);"></i> Assistente Virtual
        </h3>
        <div id="aiMessages" style="max-height:300px;overflow-y:auto;margin-bottom:1rem;display:flex;flex-direction:column;gap:.5rem;">
          <div style="background:var(--bg);padding:.8rem;border-radius:.8rem;max-width:85%;">
            Olá 👋 Sou o assistente virtual da D.PEDRO. Pergunte-me sobre produtos, serviços, horários ou contactos.
          </div>
        </div>
        <div style="display:flex;gap:.5rem;">
          <input id="aiInput" type="text" placeholder="Escreva a sua pergunta..." style="flex:1;padding:.7rem;border:2px solid var(--border);border-radius:.8rem;font-family:inherit;color:var(--text);background:var(--bg);">
          <button id="aiSend" class="btn btn-primary" style="padding:.7rem 1.2rem;"><i class="fas fa-paper-plane"></i></button>
        </div>
      </div>
    `;

    const input = document.getElementById('aiInput');
    const btn = document.getElementById('aiSend');
    const messages = document.getElementById('aiMessages');

    function addBubble(text, who) {
      const div = document.createElement('div');
      div.style.cssText = `
        padding:.8rem;border-radius:.8rem;max-width:85%;font-size:.9rem;
        ${who === 'user' ? 'align-self:flex-end;background:var(--primary);color:#fff;' : 'background:var(--bg);color:var(--text);'}
      `;
      div.textContent = text;
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    }

    function handle() {
      const q = input.value.trim();
      if (!q) return;
      addBubble(q, 'user');
      input.value = '';
      const res = answer(q);
      setTimeout(() => {
        addBubble(res.text, 'bot');
        if (!res.confident) {
          const btn = document.createElement('a');
          btn.href = `https://wa.me/${WA}?text=${encodeURIComponent(q)}`;
          btn.target = '_blank';
          btn.className = 'btn btn-success';
          btn.style.cssText = 'align-self:flex-start;margin-top:.3rem;';
          btn.innerHTML = '<i class="fab fa-whatsapp"></i> Falar com especialista';
          messages.appendChild(btn);
          messages.scrollTop = messages.scrollHeight;
        }
      }, 300);
    }

    btn.onclick = handle;
    input.onkeypress = e => { if (e.key === 'Enter') handle(); };
  }

  window.DPEDRO_AI = { answer, renderWidget };
})();