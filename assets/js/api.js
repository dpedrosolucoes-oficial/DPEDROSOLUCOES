/* =========================================================
   D.PEDRO — API híbrida (fala com backend, cai para fila offline)
   ========================================================= */
'use strict';

const API = (() => {
  const BASE = window.API_BASE || '';
  const TIMEOUT = 5000;
  const K = { QUEUE: 'dp_queue', LAST_GOOD: 'dp_last_good' };
  let backendAtivo = true;
  let ultimoErro = null;

  async function call(method, url, body) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT);
    try {
      const res = await fetch(BASE + url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'include',
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (res.status >= 500) throw new Error('server_error');
      backendAtivo = true;
      ultimoErro = null;
      localStorage.setItem(K.LAST_GOOD, Date.now());
      if (res.status === 204) return null;
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || data.message || 'Pedido não autorizado ou inválido.');
        err.status = res.status;
        throw err;
      }
      return data;
    } catch (e) {
      clearTimeout(t);
      // Respostas HTTP (401/403/404/400) confirmam que o backend está acessível.
      backendAtivo = Boolean(e.status);
      ultimoErro = e.message;
      throw e;
    }
  }

  function enqueue(op) {
    const q = JSON.parse(localStorage.getItem(K.QUEUE) || '[]');
    q.push({ ...op, ts: Date.now() });
    localStorage.setItem(K.QUEUE, JSON.stringify(q));
  }
  function drainQueue() {
    const q = JSON.parse(localStorage.getItem(K.QUEUE) || '[]');
    localStorage.setItem(K.QUEUE, '[]');
    return q;
  }

  return {
    isOnline: () => backendAtivo,
    lastError: () => ultimoErro,
    call, enqueue, drainQueue,
    queueSize: () => JSON.parse(localStorage.getItem(K.QUEUE) || '[]').length,

    // Auth
    login: (email, password) => call('POST', '/api/auth/login', { email, password }),
    me: () => call('GET', '/api/auth/me'),
    logout: () => call('POST', '/api/auth/logout'),

    // Loja
    listarProdutos: async () => {
      const r = await call('GET', '/api/loja/produtos?limit=200');
      return r.items || r;
    },
    listarProdutosAdmin: () => call('GET', '/api/admin/produtos'),
    criarProduto: (p) => call('POST', '/api/admin/produtos', p),
    atualizarProduto: (id, p) => call('PUT', `/api/admin/produtos/${id}`, p),
    excluirProduto: (id) => call('DELETE', `/api/admin/produtos/${id}`),
    publicarProduto: (id) => call('POST', `/api/admin/produtos/${id}/publicar`),
    partilharProduto: (id) => call('POST', `/api/admin/produtos/${id}/partilhar`),

    // Checkout
    checkout: (payload) => call('POST', '/api/loja/checkout', payload),
    consultarEncomenda: (numero) => call('GET', `/api/loja/encomenda/${numero}`),

    // Encomendas
    listarEncomendas: () => call('GET', '/api/admin/encomendas'),
    atualizarEncomenda: (id, patch) => call('PATCH', `/api/admin/encomendas/${id}`, patch),
    metricasEncomendas: () => call('GET', '/api/admin/encomendas/metricas'),
    emitirFatura: (id) => call('POST', `/api/admin/encomendas/${id}/fatura`),

    // Mensagens
    listarMensagens: (estado) => call('GET', '/api/admin/mensagens' + (estado ? `?estado=${estado}` : '')),
    atualizarMensagem: (id, estado) => call('PATCH', `/api/admin/mensagens/${id}`, { estado }),
    excluirMensagem: (id) => call('DELETE', `/api/admin/mensagens/${id}`),
    enviarContacto: (payload) => call('POST', '/api/institucional/contacto', payload),

    // Métricas / dashboard
    metricasPublicas: () => call('GET', '/api/institucional/metricas'),
    metricasAdmin: () => call('GET', '/api/admin/metricas'),
    dashboard: () => call('GET', '/api/admin/dashboard'),

    // IA institucional
    aiChat: (mensagem) => call('POST', '/api/institucional/ai/chat', { mensagem }),

    // Relatórios
    relatoriosDisponiveis: () => call('GET', '/api/admin/relatorios'),
    baixarRelatorio: async (key, formato, qs = '') => {
      const url = `/api/admin/relatorios/${key}.${formato}?${qs}`;
      const r = await fetch(BASE + url, { credentials: 'include' });
      if (!r.ok) throw new Error('relatorio_falhou');
      return r.blob();
    },

    // Integrações
    listarIntegracoes: () => call('GET', '/api/v1/integrations'),
    conectorDisponiveis: () => call('GET', '/api/v1/integrations/connectors'),
    criarIntegracao: (dados) => call('POST', '/api/v1/integrations', dados),
    testarIntegracao: (id) => call('POST', `/api/v1/integrations/${id}/test`),
    ativarIntegracao: (id) => call('POST', `/api/v1/integrations/${id}/activate`),
    desativarIntegracao: (id) => call('POST', `/api/v1/integrations/${id}/disable`),
    importarProdutos: (id) => call('POST', `/api/v1/integrations/${id}/import-products`),
    exportarProdutos: (id, opts) => call('POST', `/api/v1/integrations/${id}/export-products`, opts || {}),
    importarEncomendas: (id, opts) => call('POST', `/api/v1/integrations/${id}/import-orders`, opts || {}),
    agendarIntegracao: (id, cfg) => call('PUT', `/api/v1/integrations/${id}/schedule`, cfg),
    obterAgenda: (id) => call('GET', `/api/v1/integrations/${id}/schedule`),
    runsIntegracao: (id) => call('GET', `/api/v1/integrations/${id}/runs`),
    correrAgora: (id) => call('POST', `/api/v1/integrations/${id}/run-now`),

    // Conflitos
    listarConflitos: (integrationId) => call('GET', `/api/admin/conflitos${integrationId ? `?integrationId=${integrationId}` : ''}`),
    resolverConflito: (id, escolha, valorManual) => call('POST', `/api/admin/conflitos/${id}/resolver`, { escolha, valorManual }),
    contarConflitos: () => call('GET', '/api/admin/conflitos/count'),
  };
})();

window.API = API;