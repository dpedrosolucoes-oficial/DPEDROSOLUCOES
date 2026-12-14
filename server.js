/* =========================================================
   D.PEDRO SOLUÇÕES, LDA. — Sistema unificado de produção
   Node.js + Express + PostgreSQL
   ========================================================= */
'use strict';

require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const cron = require('node-cron');
const axios = require('axios');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

/* ---------- 0. CONFIGURAÇÃO ---------- */
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET deve estar configurado com pelo menos 32 caracteres.');
}
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL é obrigatório para iniciar o backend.');
}
const JWT_EXPIRES = process.env.JWT_EXPIRES || '8h';
const WHATSAPP = process.env.WHATSAPP_EMPRESA || '244946299834';
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const FATURAS_DIR = path.join(UPLOADS_DIR, 'faturas');
const ORCAMENTOS_DIR = path.join(UPLOADS_DIR, 'orcamentos');

for (const d of [UPLOADS_DIR, FATURAS_DIR, ORCAMENTOS_DIR]) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

const EMPRESA = {
  nome: 'D.PEDRO SOLUÇÕES, LDA.',
  nif: process.env.EMPRESA_NIF || '5000000000',
  endereco: process.env.EMPRESA_ENDERECO || 'Viana, Vila Flor, Luanda, Angola',
  email: process.env.EMPRESA_EMAIL || 'dpedroservice@gmail.com',
  telefone: process.env.EMPRESA_TEL || '+244 946 299 834',
};

/* ---------- 1. BASE DE DADOS ---------- */
const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
});
db.on('error', (e) => console.error('[db]', e.message));

const SCHEMA = `
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY, sku VARCHAR(64) UNIQUE NOT NULL,
  nome VARCHAR(255) NOT NULL, descricao TEXT,
  preco NUMERIC(12,2) NOT NULL CHECK (preco >= 0),
  stock INTEGER NOT NULL DEFAULT 0, categoria VARCHAR(120),
  marca VARCHAR(120), garantia VARCHAR(60), especificacoes TEXT,
  imagem VARCHAR(255), publicado BOOLEAN NOT NULL DEFAULT false,
  partilhado BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY, nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE, telefone VARCHAR(40),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payment_methods (
  id SERIAL PRIMARY KEY, nome VARCHAR(120) NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  config JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY, nome VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL, password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin',
  ativo BOOLEAN NOT NULL DEFAULT true, last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY, nome VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL, telefone VARCHAR(40),
  assunto VARCHAR(160) NOT NULL, mensagem TEXT NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'novo',
  ip VARCHAR(64), created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE SEQUENCE IF NOT EXISTS order_seq START 1;
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY, numero VARCHAR(30) UNIQUE NOT NULL,
  customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
  nome VARCHAR(120) NOT NULL, email VARCHAR(255) NOT NULL,
  telefone VARCHAR(40), endereco TEXT, cidade VARCHAR(120),
  metodo_pagamento VARCHAR(60) NOT NULL,
  subtotal NUMERIC(12,2) NOT NULL, total NUMERIC(12,2) NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'pendente', notas TEXT,
  fatura_numero VARCHAR(30), fatura_emitida_em TIMESTAMPTZ,
  fatura_pdf_path VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  sku VARCHAR(64) NOT NULL, nome VARCHAR(255) NOT NULL,
  preco NUMERIC(12,2) NOT NULL,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  subtotal NUMERIC(12,2) NOT NULL
);

CREATE SEQUENCE IF NOT EXISTS invoice_seq START 1;

CREATE TABLE IF NOT EXISTS integrations (
  id SERIAL PRIMARY KEY, name VARCHAR(120) NOT NULL,
  provider VARCHAR(120) NOT NULL, connector_type VARCHAR(60) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'nao_configurado',
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  direction VARCHAR(20) NOT NULL DEFAULT 'bidirecional',
  last_tested_at TIMESTAMPTZ, last_test_ok BOOLEAN,
  schedule_enabled BOOLEAN NOT NULL DEFAULT false,
  schedule_cron VARCHAR(60),
  schedule_jobs JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_run_at TIMESTAMPTZ, last_run_status VARCHAR(20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS integration_entity_mappings (
  id SERIAL PRIMARY KEY,
  integration_id INTEGER NOT NULL REFERENCES integrations(id) ON DELETE CASCADE,
  entity_type VARCHAR(40) NOT NULL, internal_id INTEGER NOT NULL,
  external_id VARCHAR(120) NOT NULL, last_synced_at TIMESTAMPTZ,
  UNIQUE (integration_id, entity_type, external_id)
);

CREATE TABLE IF NOT EXISTS sync_jobs (
  id SERIAL PRIMARY KEY,
  integration_id INTEGER NOT NULL REFERENCES integrations(id) ON DELETE CASCADE,
  job_type VARCHAR(30) NOT NULL, status VARCHAR(30) NOT NULL DEFAULT 'pendente',
  started_at TIMESTAMPTZ, finished_at TIMESTAMPTZ,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  criado_por INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sync_job_items (
  id SERIAL PRIMARY KEY,
  job_id INTEGER NOT NULL REFERENCES sync_jobs(id) ON DELETE CASCADE,
  entity_type VARCHAR(30) NOT NULL, internal_id INTEGER,
  external_id VARCHAR(120), status VARCHAR(20) NOT NULL, message TEXT
);

CREATE TABLE IF NOT EXISTS integration_conflicts (
  id SERIAL PRIMARY KEY,
  integration_id INTEGER NOT NULL REFERENCES integrations(id) ON DELETE CASCADE,
  entity_type VARCHAR(30) NOT NULL, internal_id INTEGER,
  external_id VARCHAR(120), campo VARCHAR(60),
  conflict_type VARCHAR(40) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pendente',
  resolution JSONB NOT NULL DEFAULT '{}'::jsonb,
  internal_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  external_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  resolvido_por INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  resolvido_em TIMESTAMPTZ, resolucao_escolhida VARCHAR(20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS integration_logs (
  id SERIAL PRIMARY KEY,
  integration_id INTEGER REFERENCES integrations(id) ON DELETE SET NULL,
  level VARCHAR(20) NOT NULL, message TEXT NOT NULL,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scheduled_runs (
  id SERIAL PRIMARY KEY,
  integration_id INTEGER NOT NULL REFERENCES integrations(id) ON DELETE CASCADE,
  job_type VARCHAR(30) NOT NULL,
  trigger_source VARCHAR(20) NOT NULL DEFAULT 'cron',
  status VARCHAR(20) NOT NULL DEFAULT 'em_curso',
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ, error TEXT,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS scheduler_locks (
  integration_id INTEGER PRIMARY KEY REFERENCES integrations(id) ON DELETE CASCADE,
  acquired_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);

/* ---------- SERVIÇOS ---------- */
CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(64) UNIQUE NOT NULL,
  nome VARCHAR(200) NOT NULL,
  descricao TEXT,
  categoria VARCHAR(80) NOT NULL,
  preco_base NUMERIC(12,2) NOT NULL DEFAULT 0,
  unidade VARCHAR(40) NOT NULL DEFAULT 'serviço',
  duracao_dias INTEGER,
  imagem VARCHAR(255),
  ativo BOOLEAN NOT NULL DEFAULT true,
  destaque BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

/* ---------- ORÇAMENTOS ---------- */
CREATE SEQUENCE IF NOT EXISTS quote_seq START 1;
CREATE TABLE IF NOT EXISTS quotes (
  id SERIAL PRIMARY KEY,
  numero VARCHAR(30) UNIQUE NOT NULL,
  nome VARCHAR(160) NOT NULL,
  email VARCHAR(255) NOT NULL,
  telefone VARCHAR(40),
  empresa VARCHAR(160),
  endereco TEXT,
  cidade VARCHAR(120),
  descricao TEXT,
  urgencia VARCHAR(20) NOT NULL DEFAULT 'normal',
  estado VARCHAR(30) NOT NULL DEFAULT 'novo',
  valor_estimado NUMERIC(12,2),
  valor_final NUMERIC(12,2),
  validade_dias INTEGER NOT NULL DEFAULT 15,
  notas_admin TEXT,
  pdf_path VARCHAR(255),
  pdf_emitido_em TIMESTAMPTZ,
  convertido_order INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS quote_items (
  id SERIAL PRIMARY KEY,
  quote_id INTEGER NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  tipo VARCHAR(20) NOT NULL,
  ref_id INTEGER,
  sku VARCHAR(64),
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  unidade VARCHAR(40),
  quantidade NUMERIC(10,2) NOT NULL DEFAULT 1,
  preco_unit NUMERIC(12,2) NOT NULL DEFAULT 0,
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_products_pub ON products (publicado);
CREATE INDEX IF NOT EXISTS idx_orders_est ON orders (estado);
CREATE INDEX IF NOT EXISTS idx_conf_status ON integration_conflicts (status);
CREATE INDEX IF NOT EXISTS idx_logs_date ON integration_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_services_categoria ON services (categoria);
CREATE INDEX IF NOT EXISTS idx_services_ativo ON services (ativo);
CREATE INDEX IF NOT EXISTS idx_quotes_estado ON quotes (estado);
CREATE INDEX IF NOT EXISTS idx_quotes_data ON quotes (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quote_items_quote ON quote_items (quote_id);
`;

async function aplicarSchema() {
  await db.query(SCHEMA);
  console.log('✔ Schema aplicado');
}

/* ---------- 2. HELPERS ---------- */
function fmtKz(v) {
  return Number(v).toLocaleString('pt-AO', { minimumFractionDigits: 2 }) + ' Kz';
}

async function enviarEmail(opts) {
  if (!transporter) return { skipped: true };
  try { return await transporter.sendMail(opts); }
  catch (e) { console.warn('[mailer]', e.message); return { skipped: true }; }
}

/* ---------- 3. AUTENTICAÇÃO ---------- */
async function garantirSuperAdmin() {
  const { rows } = await db.query('SELECT count(*) FROM admin_users');
  if (Number(rows[0].count) > 0) return;
  const email = process.env.SUPER_ADMIN_EMAIL;
  const pass = process.env.SUPER_ADMIN_PASS;
  if (!email || !pass || pass.length < 14) {
    throw new Error('Configure SUPER_ADMIN_EMAIL e SUPER_ADMIN_PASS (mínimo 14 caracteres) antes do primeiro arranque.');
  }
  const hash = await bcrypt.hash(pass, 12);
  await db.query(
    `INSERT INTO admin_users (nome, email, password_hash, role)
     VALUES ('Super Admin', $1, $2, 'super')`,
    [email.toLowerCase(), hash]
  );
  console.log(`✔ Super admin criado: ${email}. Palavra-passe definida por variável de ambiente.`);
}

function extrairToken(req) {
  if (req.cookies?.admin_token) return req.cookies.admin_token;
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) return h.slice(7);
  return null;
}

function requireAdmin(req, res, next) {
  const token = extrairToken(req);
  if (!token) return res.status(401).json({ error: 'Sessão inválida.' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Sessão expirada.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Sem sessão.' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Sem permissão.' });
    next();
  };
}

/* ---------- 4. EMAIL ---------- */
let transporter = null;
if (process.env.SMTP_HOST) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  transporter.verify().then(
    () => console.log('✔ SMTP pronto'),
    (e) => console.warn('⚠ SMTP indisponível:', e.message)
  );
} else {
  console.log('ℹ SMTP não configurado — emails em modo skip');
}

/* ---------- 5. FATURA PDF ---------- */
async function gerarFatura(orderId) {
  const { rows } = await db.query('SELECT * FROM orders WHERE id=$1', [orderId]);
  if (!rows.length) throw new Error('Encomenda não encontrada.');
  const o = rows[0];

  if (o.fatura_numero && o.fatura_pdf_path && fs.existsSync(o.fatura_pdf_path)) {
    return { numero: o.fatura_numero, path: o.fatura_pdf_path,
             url: `/faturas/${path.basename(o.fatura_pdf_path)}`, jaExistia: true };
  }

  const seq = await db.query("SELECT nextval('invoice_seq') AS n");
  const ano = new Date().getFullYear();
  const numero = `FT-${ano}/${String(seq.rows[0].n).padStart(5, '0')}`;
  const filename = `${numero.replace(/[\/\\]/g, '-')}.pdf`;
  const filepath = path.join(FATURAS_DIR, filename);

  const itens = (await db.query(
    'SELECT * FROM order_items WHERE order_id=$1 ORDER BY id', [orderId]
  )).rows;

  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  const stream = fs.createWriteStream(filepath);
  doc.pipe(stream);

  const L = 50, R = doc.page.width - 50;
  doc.font('Helvetica-Bold').fontSize(18).fillColor('#0a1f3d').text(EMPRESA.nome, L, 50);
  doc.font('Helvetica').fontSize(9).fillColor('#333')
     .text(`NIF: ${EMPRESA.nif}`, L, 76).text(EMPRESA.endereco, L, 90)
     .text(`${EMPRESA.email} · ${EMPRESA.telefone}`, L, 104);
  doc.font('Helvetica-Bold').fontSize(14).fillColor('#000')
     .text('FATURA', R - 180, 50, { width: 180, align: 'right' });
  doc.font('Helvetica').fontSize(10)
     .text(`Nº ${numero}`, R - 180, 72, { width: 180, align: 'right' })
     .text(`Data: ${new Date().toLocaleDateString('pt-PT')}`, R - 180, 88, { width: 180, align: 'right' })
     .text(`Encomenda: ${o.numero}`, R - 180, 104, { width: 180, align: 'right' });
  doc.moveTo(L, 130).lineTo(R, 130).strokeColor('#0a1f3d').stroke();

  doc.font('Helvetica-Bold').fontSize(11).text('Cliente', L, 145);
  doc.font('Helvetica').fontSize(10)
     .text(o.nome, L, 162).text(o.email, L, 176)
     .text(o.telefone || '', L, 190)
     .text(o.endereco || '', L, 204, { width: 250 }).text(o.cidade || '', L, 218);

  const tTop = 260;
  doc.font('Helvetica-Bold').fontSize(10);
  doc.text('SKU', L, tTop)
     .text('Descrição', L + 80, tTop)
     .text('Qtd', R - 200, tTop, { width: 40, align: 'right' })
     .text('Preço', R - 150, tTop, { width: 70, align: 'right' })
     .text('Subtotal', R - 70, tTop, { width: 70, align: 'right' });
  doc.moveTo(L, tTop + 15).lineTo(R, tTop + 15).strokeColor('#ccc').stroke();

  let y = tTop + 22;
  doc.font('Helvetica').fontSize(9);
  for (const it of itens) {
    doc.text(it.sku, L, y, { width: 75 })
       .text(it.nome, L + 80, y, { width: 240 })
       .text(String(it.quantidade), R - 200, y, { width: 40, align: 'right' })
       .text(fmtKz(it.preco), R - 150, y, { width: 70, align: 'right' })
       .text(fmtKz(it.subtotal), R - 70, y, { width: 70, align: 'right' });
    y += 18;
    if (y > doc.page.height - 120) { doc.addPage(); y = 60; }
  }
  y += 10;
  doc.moveTo(R - 220, y).lineTo(R, y).strokeColor('#0a1f3d').stroke();
  y += 10;
  doc.font('Helvetica-Bold').fontSize(12)
     .text('TOTAL:', R - 220, y, { width: 100, align: 'right' })
     .text(fmtKz(o.total), R - 110, y, { width: 110, align: 'right' });
  y += 40;
  doc.font('Helvetica').fontSize(9).fillColor('#333')
     .text(`Método: ${o.metodo_pagamento}`, L, y)
     .text(`Estado: ${o.estado}`, L, y + 14);
  if (o.notas) doc.text(`Notas: ${o.notas}`, L, y + 28, { width: R - L });

  doc.fontSize(8).fillColor('#777').text(
    'Documento gerado automaticamente. Obrigado pela preferência.',
    L, doc.page.height - 60, { width: R - L, align: 'center' }
  );
  doc.end();

  await new Promise((res, rej) => {
    stream.on('finish', res); stream.on('error', rej);
  });
  await db.query(
    `UPDATE orders SET fatura_numero=$1, fatura_emitida_em=now(),
       fatura_pdf_path=$2, updated_at=now() WHERE id=$3`,
    [numero, filepath, orderId]
  );
  return { numero, path: filepath, url: `/faturas/${filename}`, jaExistia: false };
}

/* ---------- 6. ORÇAMENTO PDF ---------- */
async function gerarOrcamentoPDF(quoteId) {
  const { rows } = await db.query('SELECT * FROM quotes WHERE id=$1', [quoteId]);
  if (!rows.length) throw new Error('Orçamento não encontrado.');
  const q = rows[0];

  if (q.pdf_path && fs.existsSync(q.pdf_path)) {
    return { numero: q.numero, path: q.pdf_path,
             url: `/orcamentos/${path.basename(q.pdf_path)}`, jaExistia: true };
  }

  const itens = (await db.query(
    'SELECT * FROM quote_items WHERE quote_id=$1 ORDER BY id', [quoteId]
  )).rows;

  const filename = `${q.numero}.pdf`;
  const filepath = path.join(ORCAMENTOS_DIR, filename);
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  const stream = fs.createWriteStream(filepath);
  doc.pipe(stream);

  const L = 50, R = doc.page.width - 50;
  const validade = new Date(Date.now() + q.validade_dias * 86400000);

  doc.font('Helvetica-Bold').fontSize(18).fillColor('#0a1f3d').text(EMPRESA.nome, L, 50);
  doc.font('Helvetica').fontSize(9).fillColor('#333')
     .text(`NIF: ${EMPRESA.nif}`, L, 76).text(EMPRESA.endereco, L, 90)
     .text(`${EMPRESA.email} · ${EMPRESA.telefone}`, L, 104);

  doc.font('Helvetica-Bold').fontSize(16).fillColor('#000')
     .text('ORÇAMENTO', R - 200, 50, { width: 200, align: 'right' });
  doc.font('Helvetica').fontSize(10)
     .text(`Nº ${q.numero}`, R - 200, 76, { width: 200, align: 'right' })
     .text(`Data: ${new Date(q.created_at).toLocaleDateString('pt-PT')}`, R - 200, 92, { width: 200, align: 'right' })
     .text(`Validade: ${validade.toLocaleDateString('pt-PT')}`, R - 200, 108, { width: 200, align: 'right' });

  doc.moveTo(L, 135).lineTo(R, 135).strokeColor('#0a1f3d').stroke();

  doc.font('Helvetica-Bold').fontSize(11).text('Cliente', L, 148);
  doc.font('Helvetica').fontSize(10)
     .text(q.nome, L, 165).text(q.email, L, 179)
     .text(q.telefone || '', L, 193)
     .text(q.endereco || '', L, 207, { width: 300 });
  if (q.cidade) doc.text(q.cidade, L, 221);

  doc.font('Helvetica').fontSize(10)
     .text(`Urgência: ${q.urgencia}`, R - 200, 148, { width: 200, align: 'right' });

  if (q.descricao) {
    doc.font('Helvetica-Bold').fontSize(10).text('Descrição do pedido:', L, 245);
    doc.font('Helvetica').fontSize(9).text(q.descricao, L, 260, { width: R - L });
  }

  const tTop = Math.max(295, doc.y + 15);
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#000');
  doc.text('Item', L, tTop)
     .text('Un.', R - 280, tTop, { width: 50, align: 'center' })
     .text('Qtd', R - 220, tTop, { width: 40, align: 'right' })
     .text('Preço', R - 170, tTop, { width: 70, align: 'right' })
     .text('Subtotal', R - 90, tTop, { width: 90, align: 'right' });
  doc.moveTo(L, tTop + 14).lineTo(R, tTop + 14).strokeColor('#ccc').stroke();

  let y = tTop + 22;
  doc.font('Helvetica').fontSize(9);
  let total = 0;
  for (const it of itens) {
    const sub = Number(it.subtotal);
    total += sub;
    doc.text(it.nome, L, y, { width: 250 })
       .text(it.unidade || '—', R - 280, y, { width: 50, align: 'center' })
       .text(Number(it.quantidade).toLocaleString('pt-PT'), R - 220, y, { width: 40, align: 'right' })
       .text(fmtKz(it.preco_unit), R - 170, y, { width: 70, align: 'right' })
       .text(fmtKz(sub), R - 90, y, { width: 90, align: 'right' });
    if (it.descricao) {
      y += 12;
      doc.fontSize(8).fillColor('#666').text(it.descricao, L, y, { width: 250 });
      doc.fontSize(9).fillColor('#000');
    }
    y += 18;
    if (y > doc.page.height - 150) { doc.addPage(); y = 60; }
  }

  y += 10;
  doc.moveTo(R - 220, y).lineTo(R, y).strokeColor('#0a1f3d').stroke();
  y += 10;
  doc.font('Helvetica-Bold').fontSize(12)
     .text('TOTAL:', R - 220, y, { width: 100, align: 'right' })
     .text(fmtKz(q.valor_final || total), R - 110, y, { width: 110, align: 'right' });

  y += 40;
  if (q.notas_admin) {
    doc.font('Helvetica-Bold').fontSize(9).text('Notas:', L, y);
    doc.font('Helvetica').fontSize(9).text(q.notas_admin, L, y + 14, { width: R - L });
  }

  doc.fontSize(8).fillColor('#777').text(
    `Orçamento válido por ${q.validade_dias} dias.`,
    L, doc.page.height - 60, { width: R - L, align: 'center' }
  );
  doc.end();

  await new Promise((res, rej) => { stream.on('finish', res); stream.on('error', rej); });

  await db.query(
    `UPDATE quotes SET pdf_path=$1, pdf_emitido_em=now(), valor_final=COALESCE(valor_final,$2),
       updated_at=now() WHERE id=$3`,
    [filepath, total, quoteId]
  );
  return { numero: q.numero, path: filepath, url: `/orcamentos/${filename}`, jaExistia: false };
}

/* ---------- 7. CONECTOR WOOCOMMERCE ---------- */
function wcClient(cfg) {
  const { baseUrl, consumerKey, consumerSecret } = cfg || {};
  if (!baseUrl || !consumerKey || !consumerSecret) {
    throw new Error('baseUrl, consumerKey e consumerSecret são obrigatórios.');
  }
  return axios.create({
    baseURL: baseUrl.replace(/\/$/, '') + '/wp-json/wc/v3',
    timeout: 20000,
    auth: { username: consumerKey, password: consumerSecret },
    headers: { 'User-Agent': 'DPedro-Connector/1.0' },
  });
}

function mapWcProduct(wc) {
  return {
    sku: wc.sku || `wc-${wc.id}`,
    nome: wc.name,
    descricao: wc.short_description || wc.description || '',
    preco: Number(wc.price || 0),
    stock: Number(wc.stock_quantity ?? 0),
    categoria: (wc.categories || [])[0]?.name || '',
    imagem: (wc.images || [])[0]?.src || '',
  };
}

const conectorWoo = {
  provider: 'woocommerce',
  displayName: 'WooCommerce',
  requiredFields: ['baseUrl', 'consumerKey', 'consumerSecret'],
  async test(cfg) {
    try {
      const api = wcClient(cfg);
      const { data } = await api.get('/system_status');
      return { ok: true, info: {
        wc_version: data.environment?.version,
        wp_version: data.environment?.wp_version,
        currency: data.settings?.currency?.value,
      }};
    } catch (e) {
      return { ok: false, error: e.response?.data?.message || e.message };
    }
  },
  async importProducts(cfg) {
    const api = wcClient(cfg);
    const out = [];
    for (let page = 1; page <= 20; page++) {
      const { data, headers } = await api.get('/products',
        { params: { per_page: 100, page, status: 'publish' } });
      out.push(...data.map(mapWcProduct));
      const totalPages = Number(headers['x-wp-totalpages'] || 1);
      if (page >= totalPages) break;
    }
    return out;
  },
  async pushProducts(cfg, produtos) {
    const api = wcClient(cfg);
    const out = [];
    for (const p of produtos) {
      try {
        const { data: ex } = await api.get('/products', { params: { sku: p.sku } });
        const payload = {
          name: p.nome, sku: p.sku, regular_price: String(p.preco),
          description: p.descricao || '', manage_stock: true,
          stock_quantity: Number(p.stock), status: p.publicado ? 'publish' : 'draft',
        };
        if (ex.length) {
          const { data } = await api.put(`/products/${ex[0].id}`, payload);
          out.push({ sku: p.sku, external_id: data.id, status: 'atualizado' });
        } else {
          const { data } = await api.post('/products', payload);
          out.push({ sku: p.sku, external_id: data.id, status: 'criado' });
        }
      } catch (e) {
        out.push({ sku: p.sku, status: 'erro',
                   error: e.response?.data?.message || e.message });
      }
    }
    return out;
  },
  async pullOrders(cfg, { since } = {}) {
    const api = wcClient(cfg);
    const params = { per_page: 50, orderby: 'date', order: 'asc' };
    if (since) params.after = new Date(since).toISOString();
    const { data } = await api.get('/orders', { params });
    return data.map(o => ({
      external_id: String(o.id),
      cliente: {
        nome: `${o.billing?.first_name || ''} ${o.billing?.last_name || ''}`.trim(),
        email: o.billing?.email || '',
        telefone: o.billing?.phone || '',
        endereco: [o.billing?.address_1, o.billing?.address_2,
                   o.billing?.city, o.billing?.postcode].filter(Boolean).join(', '),
      },
      itens: (o.line_items || []).map(li => ({
        sku: li.sku, nome: li.name,
        quantidade: Number(li.quantity), preco: Number(li.price),
      })),
      total: Number(o.total),
      estado: o.status,
      created_at: o.date_created,
    }));
  },
};
const CONECTORES = { woocommerce: conectorWoo };

/* ---------- 8. SINCRONIZAÇÃO ---------- */
async function upsertMapping(client, integId, tipo, intId, extId) {
  await client.query(
    `INSERT INTO integration_entity_mappings
       (integration_id, entity_type, internal_id, external_id, last_synced_at)
     VALUES ($1,$2,$3,$4, now())
     ON CONFLICT (integration_id, entity_type, external_id)
     DO UPDATE SET internal_id = EXCLUDED.internal_id, last_synced_at = now()`,
    [integId, tipo, intId, String(extId)]
  );
}

async function importarProdutos(integId, adminUserId) {
  const { rows: itg } = await db.query('SELECT * FROM integrations WHERE id=$1', [integId]);
  if (!itg.length) throw new Error('Integração não encontrada.');
  if (itg[0].status !== 'ativo') throw new Error('Integração não está ativa.');
  const conector = CONECTORES[itg[0].connector_type];
  if (!conector) throw new Error('Conector indisponível.');

  const { rows: jobRows } = await db.query(
    `INSERT INTO sync_jobs (integration_id, job_type, status, started_at, criado_por)
     VALUES ($1,'import_products','em_curso',now(),$2) RETURNING id`,
    [integId, adminUserId || null]
  );
  const jobId = jobRows[0].id;
  const resumo = { criados: 0, atualizados: 0, ignorados: 0, erros: 0 };

  try {
    const produtos = await conector.importProducts(itg[0].config || {});
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      for (const p of produtos) {
        try {
          if (!p.sku || !p.nome) { resumo.ignorados++; continue; }
          const { rows: ex } = await client.query('SELECT id FROM products WHERE sku=$1', [p.sku]);
          let intId;
          if (ex.length) {
            await client.query(
              `UPDATE products SET nome=$1, descricao=$2, preco=$3, stock=$4,
                 categoria=$5, imagem=$6, updated_at=now() WHERE id=$7`,
              [p.nome, p.descricao, p.preco, p.stock, p.categoria, p.imagem, ex[0].id]
            );
            intId = ex[0].id; resumo.atualizados++;
          } else {
            const { rows: novo } = await client.query(
              `INSERT INTO products
                 (sku, nome, descricao, preco, stock, categoria, imagem, publicado)
               VALUES ($1,$2,$3,$4,$5,$6,$7,true) RETURNING id`,
              [p.sku, p.nome, p.descricao, p.preco, p.stock, p.categoria, p.imagem]
            );
            intId = novo[0].id; resumo.criados++;
          }
          await upsertMapping(client, integId, 'product', intId, p.sku);
        } catch (e) { resumo.erros++; }
      }
      await client.query('COMMIT');
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }

    await db.query(
      `UPDATE sync_jobs SET status='concluido', finished_at=now(), summary=$1 WHERE id=$2`,
      [resumo, jobId]
    );
    return { jobId, resumo };
  } catch (e) {
    await db.query(
      `UPDATE sync_jobs SET status='erro', finished_at=now(), summary=$1 WHERE id=$2`,
      [{ erro: e.message }, jobId]
    );
    throw e;
  }
}

async function exportarProdutos(integId, adminUserId, { apenasPublicados = true } = {}) {
  const { rows: itg } = await db.query('SELECT * FROM integrations WHERE id=$1', [integId]);
  if (!itg.length) throw new Error('Integração não encontrada.');
  if (itg[0].status !== 'ativo') throw new Error('Integração não está ativa.');

  const conector = CONECTORES[itg[0].connector_type];
  const { rows: produtos } = await db.query(
    `SELECT * FROM products ${apenasPublicados ? 'WHERE publicado = true' : ''}
     ORDER BY id LIMIT 500`
  );

  const { rows: jobRows } = await db.query(
    `INSERT INTO sync_jobs (integration_id, job_type, status, started_at, criado_por)
     VALUES ($1,'export_products','em_curso',now(),$2) RETURNING id`,
    [integId, adminUserId || null]
  );
  const jobId = jobRows[0].id;
  const resumo = { enviados: 0, erros: 0 };

  try {
    const resultados = await conector.pushProducts(itg[0].config || {}, produtos);
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      for (const r of resultados) {
        const prod = produtos.find(p => p.sku === r.sku);
        if (r.status === 'erro') resumo.erros++;
        else {
          resumo.enviados++;
          if (prod && r.external_id) {
            await upsertMapping(client, integId, 'product', prod.id, r.external_id);
          }
        }
      }
      await client.query('COMMIT');
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }

    await db.query(
      `UPDATE sync_jobs SET status='concluido', finished_at=now(), summary=$1 WHERE id=$2`,
      [resumo, jobId]
    );
    return { jobId, resumo };
  } catch (e) {
    await db.query(
      `UPDATE sync_jobs SET status='erro', finished_at=now(), summary=$1 WHERE id=$2`,
      [{ erro: e.message }, jobId]
    );
    throw e;
  }
}

async function importarEncomendas(integId, adminUserId, { since } = {}) {
  const { rows: itg } = await db.query('SELECT * FROM integrations WHERE id=$1', [integId]);
  if (!itg.length) throw new Error('Integração não encontrada.');
  if (itg[0].status !== 'ativo') throw new Error('Integração não está ativa.');

  const conector = CONECTORES[itg[0].connector_type];
  const { rows: jobRows } = await db.query(
    `INSERT INTO sync_jobs (integration_id, job_type, status, started_at, criado_por)
     VALUES ($1,'sync_orders','em_curso',now(),$2) RETURNING id`,
    [integId, adminUserId || null]
  );
  const jobId = jobRows[0].id;
  const resumo = { importadas: 0, ignoradas: 0, erros: 0 };

  try {
    const encs = await conector.pullOrders(itg[0].config || {}, { since });
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      for (const o of encs) {
        const { rows: ex } = await client.query(
          `SELECT internal_id FROM integration_entity_mappings
            WHERE integration_id=$1 AND entity_type='order' AND external_id=$2`,
          [integId, o.external_id]
        );
        if (ex.length) { resumo.ignoradas++; continue; }
        const mapa = { pending: 'pendente', processing: 'preparacao',
          completed: 'entregue', cancelled: 'cancelado', refunded: 'cancelado' };
        const estado = mapa[o.estado] || 'pendente';
        const numero = `EXT-${o.external_id}`;
        const { rows: ord } = await client.query(
          `INSERT INTO orders
             (numero, nome, email, telefone, endereco, metodo_pagamento,
              subtotal, total, estado, notas, created_at)
           VALUES ($1,$2,$3,$4,$5,'externo',$6,$6,$7,$8,$9)
           ON CONFLICT (numero) DO NOTHING RETURNING id`,
          [numero, o.cliente.nome || 'Cliente externo', o.cliente.email || '',
           o.cliente.telefone, o.cliente.endereco, o.total, estado,
           `Importada de ${itg[0].provider} #${o.external_id}`,
           o.created_at || new Date()]
        );
        if (!ord.length) { resumo.ignoradas++; continue; }
        const orderId = ord[0].id;
        for (const it of o.itens) {
          const { rows: prod } = await client.query('SELECT id FROM products WHERE sku=$1', [it.sku]);
          await client.query(
            `INSERT INTO order_items
               (order_id, product_id, sku, nome, preco, quantidade, subtotal)
             VALUES ($1,$2,$3,$4,$5,$6,$7)`,
            [orderId, prod[0]?.id || null, it.sku, it.nome,
             it.preco, it.quantidade, it.preco * it.quantidade]
          );
        }
        await upsertMapping(client, integId, 'order', orderId, o.external_id);
        resumo.importadas++;
      }
      await client.query('COMMIT');
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }

    await db.query(
      `UPDATE sync_jobs SET status='concluido', finished_at=now(), summary=$1 WHERE id=$2`,
      [resumo, jobId]
    );
    return { jobId, resumo };
  } catch (e) {
    await db.query(
      `UPDATE sync_jobs SET status='erro', finished_at=now(), summary=$1 WHERE id=$2`,
      [{ erro: e.message }, jobId]
    );
    throw e;
  }
}

/* ---------- 9. SCHEDULER ---------- */
const tarefasCron = new Map();

async function adquirirLock(integId) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query(`DELETE FROM scheduler_locks WHERE integration_id=$1 AND expires_at<now()`, [integId]);
    const { rowCount } = await client.query(
      `INSERT INTO scheduler_locks (integration_id, expires_at)
       VALUES ($1, now() + interval '15 minutes')
       ON CONFLICT (integration_id) DO NOTHING`, [integId]);
    await client.query('COMMIT');
    return rowCount === 1;
  } catch (e) { await client.query('ROLLBACK'); throw e; }
  finally { client.release(); }
}

async function libertarLock(integId) {
  await db.query('DELETE FROM scheduler_locks WHERE integration_id=$1', [integId]);
}

async function executarCiclo(integId, source = 'cron') {
  const ok = await adquirirLock(integId);
  if (!ok) return { skipped: true };
  try {
    const { rows } = await db.query('SELECT * FROM integrations WHERE id=$1', [integId]);
    const i = rows[0];
    if (!i || !i.schedule_enabled) return { skipped: true };
    const jobs = Array.isArray(i.schedule_jobs) ? i.schedule_jobs : [];
    const out = [];
    for (const j of jobs) {
      if (!j?.job) continue;
      try {
        const { rows: runRows } = await db.query(
          `INSERT INTO scheduled_runs (integration_id, job_type, trigger_source, status)
           VALUES ($1,$2,$3,'em_curso') RETURNING id`, [integId, j.job, source]);
        const runId = runRows[0].id;
        let resumo;
        if (j.job === 'import_products') resumo = (await importarProdutos(integId)).resumo;
        else if (j.job === 'export_products') resumo = (await exportarProdutos(integId, null, { apenasPublicados: j.apenasPublicados !== false })).resumo;
        else if (j.job === 'import_orders') {
          const since = j.since_hours ? new Date(Date.now() - j.since_hours * 3600_000).toISOString() : undefined;
          resumo = (await importarEncomendas(integId, null, { since })).resumo;
        }
        await db.query(
          `UPDATE scheduled_runs SET status='concluido', finished_at=now(), summary=$1 WHERE id=$2`,
          [resumo || {}, runId]);
        out.push({ job: j.job, ok: true });
      } catch (e) {
        out.push({ job: j.job, ok: false, error: e.message });
      }
    }
    const todosOk = out.every(r => r.ok);
    await db.query(
      `UPDATE integrations SET last_run_at=now(), last_run_status=$1 WHERE id=$2`,
      [todosOk ? 'ok' : 'parcial', integId]);
    return { resultados: out };
  } finally { await libertarLock(integId); }
}

async function recarregarCron(integId) {
  if (tarefasCron.has(integId)) { tarefasCron.get(integId).stop(); tarefasCron.delete(integId); }
  const { rows } = await db.query('SELECT * FROM integrations WHERE id=$1', [integId]);
  const i = rows[0];
  if (!i || !i.schedule_enabled || !i.schedule_cron) return;
  if (!cron.validate(i.schedule_cron)) return;
  const t = cron.schedule(i.schedule_cron, () => {
    executarCiclo(integId, 'cron').catch(e => console.warn(`[cron #${integId}]`, e.message));
  });
  tarefasCron.set(integId, t);
}

async function carregarCrons() {
  const { rows } = await db.query(
    `SELECT id FROM integrations WHERE schedule_enabled = true AND schedule_cron IS NOT NULL`);
  for (const r of rows) await recarregarCron(r.id);
  console.log(`✔ ${rows.length} cron(s) carregado(s)`);
}

/* ---------- 10. RELATÓRIOS ---------- */
const RELATORIOS = {
  produtos: {
    titulo: 'Produtos',
    query: async (f) => (await db.query(
      `SELECT id,sku,nome,categoria,preco,stock,publicado,partilhado,created_at
         FROM products ${f.apenasPublicados ? 'WHERE publicado=true' : ''} ORDER BY id`)).rows,
    colunas: [
      { key: 'id', label: 'ID' }, { key: 'sku', label: 'SKU' }, { key: 'nome', label: 'Nome' },
      { key: 'categoria', label: 'Categoria' }, { key: 'preco', label: 'Preço (Kz)', value: r => Number(r.preco) },
      { key: 'stock', label: 'Stock' },
      { key: 'publicado', label: 'Publicado', value: r => r.publicado ? 'Sim' : 'Não' },
      { key: 'created_at', label: 'Criado', value: r => new Date(r.created_at).toLocaleString('pt-PT') },
    ],
  },
  encomendas: {
    titulo: 'Encomendas',
    query: async (f) => {
      const p = [], w = [];
      if (f.estado) { p.push(f.estado); w.push(`estado=$${p.length}`); }
      return (await db.query(
        `SELECT id,numero,nome,email,telefone,metodo_pagamento,
                subtotal,total,estado,fatura_numero,created_at FROM orders
         ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY id DESC`, p)).rows;
    },
    colunas: [
      { key: 'id', label: 'ID' }, { key: 'numero', label: 'Nº' },
      { key: 'created_at', label: 'Data', value: r => new Date(r.created_at).toLocaleString('pt-PT') },
      { key: 'nome', label: 'Cliente' }, { key: 'email', label: 'Email' },
      { key: 'total', label: 'Total (Kz)', value: r => Number(r.total) },
      { key: 'estado', label: 'Estado' }, { key: 'fatura_numero', label: 'Fatura' },
    ],
  },
  orcamentos: {
    titulo: 'Orçamentos',
    query: async (f) => {
      const p = [], w = [];
      if (f.estado) { p.push(f.estado); w.push(`estado=$${p.length}`); }
      return (await db.query(
        `SELECT id,numero,nome,email,telefone,urgencia,estado,
                valor_estimado,valor_final,created_at FROM quotes
         ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY id DESC`, p)).rows;
    },
    colunas: [
      { key: 'id', label: 'ID' }, { key: 'numero', label: 'Nº' },
      { key: 'created_at', label: 'Data', value: r => new Date(r.created_at).toLocaleString('pt-PT') },
      { key: 'nome', label: 'Cliente' }, { key: 'email', label: 'Email' },
      { key: 'urgencia', label: 'Urgência' },
      { key: 'valor_estimado', label: 'Estimado', value: r => r.valor_estimado ? Number(r.valor_estimado) : 0 },
      { key: 'valor_final', label: 'Final', value: r => r.valor_final ? Number(r.valor_final) : 0 },
      { key: 'estado', label: 'Estado' },
    ],
  },
  servicos: {
    titulo: 'Serviços',
    query: async (_f) => (await db.query(
      `SELECT id,sku,nome,categoria,preco_base,unidade,duracao_dias,ativo,destaque
         FROM services ORDER BY id`)).rows,
    colunas: [
      { key: 'id', label: 'ID' }, { key: 'sku', label: 'SKU' }, { key: 'nome', label: 'Nome' },
      { key: 'categoria', label: 'Categoria' },
      { key: 'preco_base', label: 'Preço (Kz)', value: r => Number(r.preco_base) },
      { key: 'unidade', label: 'Unidade' },
      { key: 'duracao_dias', label: 'Duração (dias)' },
      { key: 'ativo', label: 'Ativo', value: r => r.ativo ? 'Sim' : 'Não' },
    ],
  },
  mensagens: {
    titulo: 'Mensagens',
    query: async (f) => {
      const p = [], w = [];
      if (f.estado) { p.push(f.estado); w.push(`estado=$${p.length}`); }
      return (await db.query(
        `SELECT id,nome,email,telefone,assunto,estado,created_at,mensagem
           FROM contact_messages ${w.length ? 'WHERE ' + w.join(' AND ') : ''}
          ORDER BY id DESC`, p)).rows;
    },
    colunas: [
      { key: 'id', label: 'ID' },
      { key: 'created_at', label: 'Data', value: r => new Date(r.created_at).toLocaleString('pt-PT') },
      { key: 'nome', label: 'Nome' }, { key: 'email', label: 'Email' },
      { key: 'assunto', label: 'Assunto' }, { key: 'estado', label: 'Estado' },
    ],
  },
};

function escCsv(v) {
  if (v == null) return '';
  const s = String(v);
  return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

async function gerarRelatorio(key, formato, filtros) {
  const def = RELATORIOS[key];
  if (!def) throw new Error('Relatório desconhecido.');
  const linhas = await def.query(filtros);
  if (formato === 'csv') {
    const head = def.colunas.map(c => escCsv(c.label)).join(',');
    const body = linhas.map(l => def.colunas.map(c =>
      escCsv(typeof c.value === 'function' ? c.value(l) : l[c.key])).join(',')).join('\n');
    return { buffer: Buffer.from('\uFEFF' + head + '\n' + body, 'utf8'),
             mime: 'text/csv; charset=utf-8',
             filename: `${key}-${new Date().toISOString().slice(0,10)}.csv`, linhas: linhas.length };
  }
  if (formato === 'xlsx') {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(def.titulo);
    ws.columns = def.colunas.map(c => ({ header: c.label, key: c.key, width: 20 }));
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0A1F3D' } };
    for (const l of linhas) {
      const row = {};
      for (const c of def.colunas) {
        row[c.key] = typeof c.value === 'function' ? c.value(l) : l[c.key];
      }
      ws.addRow(row);
    }
    const buf = await wb.xlsx.writeBuffer();
    return { buffer: Buffer.from(buf),
             mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
             filename: `${key}-${new Date().toISOString().slice(0,10)}.xlsx`, linhas: linhas.length };
  }
  throw new Error('Formato não suportado.');
}

/* ---------- 11. IA FAQ ---------- */
const FAQ = [
  { q: ['quem somos', 'empresa', 'd.pedro'], a: 'A D.PEDRO SOLUÇÕES, LDA. atua em soluções tecnológicas e e-commerce em Angola, com suporte 24/7.' },
  { q: ['horário', 'horario', 'atendimento'], a: 'O nosso suporte funciona 24/7 via WhatsApp e formulário do site.' },
  { q: ['pagamento', 'pagar'], a: 'Aceitamos transferência bancária, Multicaixa Express e dinheiro na entrega.' },
  { q: ['entrega', 'envio'], a: 'As entregas são combinadas por WhatsApp após a confirmação da encomenda.' },
  { q: ['serviço', 'instalação', 'manutenção'], a: 'Instalamos e mantemos CFTV, alarmes, controlo de acesso, solar e redes. Pede orçamento na página de Serviços!' },
  { q: ['orçamento', 'cotação'], a: 'No menu Serviços escolhes o que precisas, clicas em "Orçamento" e preenches o formulário. Resposta em 24h úteis.' },
];
function responderIA(msg) {
  const m = String(msg || '').toLowerCase();
  const hit = FAQ.find(e => e.q.some(k => m.includes(k)));
  return hit?.a || null;
}

/* ---------- 12. APP ---------- */
const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/faturas', express.static(FATURAS_DIR, {
  setHeaders: (res) => res.setHeader('Content-Type', 'application/pdf'),
}));
app.use('/orcamentos', express.static(ORCAMENTOS_DIR, {
  setHeaders: (res) => res.setHeader('Content-Type', 'application/pdf'),
}));

/* ----- Auth ----- */
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
app.post('/api/auth/login', loginLimit, async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email e password obrigatórios.' });
  const { rows } = await db.query(
    'SELECT * FROM admin_users WHERE email=$1 AND ativo=true',
    [String(email).toLowerCase().trim()]
  );
  if (!rows.length) return res.status(401).json({ error: 'Credenciais inválidas.' });
  const u = rows[0];
  if (!await bcrypt.compare(password, u.password_hash)) {
    return res.status(401).json({ error: 'Credenciais inválidas.' });
  }
  await db.query('UPDATE admin_users SET last_login=now() WHERE id=$1', [u.id]);
  const token = jwt.sign({ sub: u.id, email: u.email, role: u.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
  res.cookie('admin_token', token, {
    httpOnly: true, sameSite: 'lax', path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 8 * 60 * 60 * 1000,
  });
  res.json({ ok: true, user: { id: u.id, nome: u.nome, email: u.email, role: u.role } });
});
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('admin_token', { httpOnly: true, sameSite: 'lax', path: '/', secure: process.env.NODE_ENV === 'production' });
  res.json({ ok: true });
});
app.get('/api/auth/me', requireAdmin, async (req, res) => {
  const { rows } = await db.query(
    'SELECT id,nome,email,role,last_login FROM admin_users WHERE id=$1', [req.user.sub]);
  if (!rows.length) return res.status(401).json({ error: 'Sessão inválida.' });
  res.json(rows[0]);
});

/* ----- Loja: produtos ----- */
app.get('/api/loja/produtos', async (req, res) => {
  const { q = '', categoria = '', page = 1, limit = 200 } = req.query;
  const off = (Number(page) - 1) * Number(limit);
  try {
    const { rows } = await db.query(
      `SELECT id,sku,nome,preco,stock,categoria,marca,garantia,especificacoes,
              imagem,partilhado,publicado,descricao
         FROM products
        WHERE publicado=true AND ($1='' OR nome ILIKE '%'||$1||'%')
          AND ($2='' OR categoria=$2)
        ORDER BY id LIMIT $3 OFFSET $4`,
      [q, categoria, limit, off]);
    const tot = await db.query(
      `SELECT count(*) FROM products WHERE publicado=true
        AND ($1='' OR nome ILIKE '%'||$1||'%') AND ($2='' OR categoria=$2)`,
      [q, categoria]);
    res.json({ items: rows, total: Number(tot.rows[0].count), page: Number(page) });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Erro.' }); }
});

/* ----- Loja: serviços ----- */
app.get('/api/loja/servicos', async (req, res) => {
  const { categoria = '', q = '' } = req.query;
  try {
    const { rows } = await db.query(
      `SELECT id, sku, nome, descricao, categoria, preco_base, unidade,
              duracao_dias, imagem, destaque
         FROM services
        WHERE ativo = true
          AND ($1 = '' OR categoria = $1)
          AND ($2 = '' OR nome ILIKE '%'||$2||'%' OR descricao ILIKE '%'||$2||'%')
        ORDER BY destaque DESC, id ASC`,
      [categoria, q]
    );
    res.json(rows);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Erro ao listar serviços.' }); }
});

app.get('/api/loja/servicos/:id', async (req, res) => {
  const { rows } = await db.query(
    'SELECT * FROM services WHERE id = $1 AND ativo = true', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Serviço não encontrado.' });
  res.json(rows[0]);
});

/* ----- Loja: checkout ----- */
const checkoutLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
app.post('/api/loja/checkout', checkoutLimit, async (req, res) => {
  const { cliente, itens, metodo_pagamento, notas = '' } = req.body || {};
  if (!Array.isArray(itens) || !itens.length) return res.status(400).json({ error: 'Carrinho vazio.' });
  if (!cliente?.nome || !cliente?.email) return res.status(400).json({ error: 'Nome e email obrigatórios.' });
  if (!metodo_pagamento) return res.status(400).json({ error: 'Método de pagamento obrigatório.' });

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const ids = itens.map(i => i.product_id);
    const { rows: prods } = await client.query(
      'SELECT id,sku,nome,preco,stock FROM products WHERE id = ANY($1) FOR UPDATE', [ids]);
    const mapa = new Map(prods.map(p => [p.id, p]));
    let subtotal = 0;
    const linhas = [];
    for (const it of itens) {
      const p = mapa.get(it.product_id);
      if (!p) throw Object.assign(new Error('Produto não encontrado.'), { status: 404 });
      if (p.stock < it.quantidade) {
        throw Object.assign(new Error(`Stock insuficiente para "${p.nome}".`), { status: 409 });
      }
      const sub = Number(p.preco) * it.quantidade;
      subtotal += sub;
      linhas.push({ ...p, quantidade: it.quantidade, subtotal: sub });
    }

    let customerId = null;
    const { rows: c } = await client.query(
      'SELECT id FROM customers WHERE email=$1', [cliente.email.toLowerCase().trim()]);
    if (c.length) customerId = c[0].id;
    else {
      const { rows: novo } = await client.query(
        `INSERT INTO customers (nome,email,telefone) VALUES ($1,$2,$3) RETURNING id`,
        [cliente.nome.trim(), cliente.email.toLowerCase().trim(), cliente.telefone || null]);
      customerId = novo[0].id;
    }

    const seq = await client.query("SELECT nextval('order_seq') AS n");
    const numero = `DP-${new Date().getFullYear()}-${String(seq.rows[0].n).padStart(4, '0')}`;
    const { rows: ord } = await client.query(
      `INSERT INTO orders
         (numero,customer_id,nome,email,telefone,endereco,cidade,
          metodo_pagamento,subtotal,total,notas)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9,$10) RETURNING *`,
      [numero, customerId, cliente.nome.trim(), cliente.email.toLowerCase().trim(),
       cliente.telefone || null, cliente.endereco || null, cliente.cidade || null,
       metodo_pagamento, subtotal, notas]);
    const order = ord[0];

    for (const l of linhas) {
      await client.query(
        `INSERT INTO order_items
           (order_id,product_id,sku,nome,preco,quantidade,subtotal)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [order.id, l.id, l.sku, l.nome, l.preco, l.quantidade, l.subtotal]);
      await client.query(
        'UPDATE products SET stock=stock-$1, updated_at=now() WHERE id=$2',
        [l.quantidade, l.id]);
    }

    await client.query('COMMIT');
    res.status(201).json({ ok: true, numero, total: order.total, estado: order.estado });
  } catch (e) {
    await client.query('ROLLBACK');
    res.status(e.status || 500).json({ error: e.message || 'Erro.' });
  } finally { client.release(); }
});

app.get('/api/loja/encomenda/:numero', async (req, res) => {
  const { rows } = await db.query(
    `SELECT o.numero,o.estado,o.total,o.created_at,
            json_agg(json_build_object('sku',i.sku,'nome',i.nome,
              'quantidade',i.quantidade,'preco',i.preco,'subtotal',i.subtotal)) AS itens
       FROM orders o JOIN order_items i ON i.order_id=o.id
      WHERE o.numero=$1 GROUP BY o.id`, [req.params.numero]);
  if (!rows.length) return res.status(404).json({ error: 'Não encontrada.' });
  res.json(rows[0]);
});

/* ----- Loja: orçamentos ----- */
const quoteLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 10 });
app.post('/api/loja/orcamentos', quoteLimit, async (req, res) => {
  const {
    nome, email, telefone = '', empresa = '', endereco = '', cidade = '',
    descricao = '', urgencia = 'normal', itens = [],
  } = req.body || {};

  if (!nome || !email) return res.status(400).json({ error: 'Nome e email obrigatórios.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Email inválido.' });
  if (!Array.isArray(itens) || !itens.length) return res.status(400).json({ error: 'Adiciona pelo menos 1 item.' });
  if (!['normal', 'urgente', 'planeado'].includes(urgencia)) return res.status(400).json({ error: 'Urgência inválida.' });

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const seq = await client.query("SELECT nextval('quote_seq') AS n");
    const numero = `ORC-${new Date().getFullYear()}-${String(seq.rows[0].n).padStart(4, '0')}`;

    const { rows: qRows } = await client.query(
      `INSERT INTO quotes
        (numero, nome, email, telefone, empresa, endereco, cidade, descricao, urgencia, estado)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'novo') RETURNING *`,
      [numero, nome.trim(), email.trim().toLowerCase(), telefone, empresa, endereco, cidade, descricao, urgencia]
    );
    const quote = qRows[0];

    let total = 0;
    for (const it of itens) {
      const tipo = it.tipo || 'manual';
      const qtd = Number(it.quantidade) || 1;
      let nomeItem = it.nome || 'Item';
      let unidade = it.unidade || null;
      let refId = it.ref_id || null;
      let sku = it.sku || null;
      let precoUnit = Number(it.preco_unit) || 0;
      let desc = it.descricao || null;

      if (tipo === 'servico' && it.ref_id) {
        const { rows: srv } = await client.query(
          'SELECT id, sku, nome, descricao, unidade, preco_base FROM services WHERE id=$1', [it.ref_id]);
        if (srv.length) {
          nomeItem = srv[0].nome;
          unidade = srv[0].unidade;
          sku = srv[0].sku;
          precoUnit = Number(srv[0].preco_base);
          desc = srv[0].descricao;
        }
      }
      if (tipo === 'produto' && it.ref_id) {
        const { rows: prd } = await client.query(
          'SELECT id, sku, nome, descricao, preco FROM products WHERE id=$1', [it.ref_id]);
        if (prd.length) {
          nomeItem = prd[0].nome;
          unidade = 'unidade';
          sku = prd[0].sku;
          precoUnit = Number(prd[0].preco);
          desc = prd[0].descricao;
        }
      }

      const subtotal = precoUnit * qtd;
      total += subtotal;

      await client.query(
        `INSERT INTO quote_items
          (quote_id, tipo, ref_id, sku, nome, descricao, unidade, quantidade, preco_unit, subtotal)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [quote.id, tipo, refId, sku, nomeItem, desc, unidade, qtd, precoUnit, subtotal]
      );
    }

    await client.query(
      'UPDATE quotes SET valor_estimado=$1, updated_at=now() WHERE id=$2',
      [total, quote.id]
    );

    await client.query('COMMIT');

    enviarEmail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: email,
      subject: `Pedido de orçamento ${numero} recebido — D.PEDRO`,
      html: `<h2>Olá ${nome}</h2>
             <p>Recebemos o teu pedido de orçamento <b>${numero}</b>.</p>
             <p>A nossa equipa vai analisar e responder em breve.</p>`,
    }).catch(() => {});

    if (process.env.ADMIN_EMAIL) {
      enviarEmail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: process.env.ADMIN_EMAIL,
        replyTo: email,
        subject: `[Novo orçamento ${numero}] ${nome}`,
        html: `<h3>Novo pedido de orçamento</h3>
               <p><b>Nº:</b> ${numero}<br>
                  <b>Cliente:</b> ${nome} (${email})<br>
                  <b>Telefone:</b> ${telefone || '—'}<br>
                  <b>Urgência:</b> ${urgencia}<br>
                  <b>Valor estimado:</b> ${total.toLocaleString('pt-AO')} Kz</p>`,
      }).catch(() => {});
    }

    res.status(201).json({
      ok: true, numero: quote.numero, total, estado: 'novo', validade_dias: 15,
    });
  } catch (e) {
    await client.query('ROLLBACK');
    console.error(e);
    res.status(500).json({ error: 'Erro ao criar pedido de orçamento.' });
  } finally {
    client.release();
  }
});

app.get('/api/loja/orcamentos/:numero', async (req, res) => {
  const { rows } = await db.query(
    `SELECT q.numero, q.estado, q.valor_estimado, q.valor_final, q.validade_dias,
            q.created_at, q.pdf_emitido_em,
            (SELECT json_agg(json_build_object(
              'nome', nome, 'quantidade', quantidade, 'unidade', unidade,
              'preco_unit', preco_unit, 'subtotal', subtotal
            )) FROM quote_items WHERE quote_id = q.id) AS itens
       FROM quotes q WHERE numero = $1`,
    [req.params.numero]
  );
  if (!rows.length) return res.status(404).json({ error: 'Orçamento não encontrado.' });
  res.json(rows[0]);
});

/* ----- Institucional + IA + contacto ----- */
app.get('/api/institucional/metricas', async (_req, res) => {
  try {
    const [p, s, c, a] = await Promise.all([
      db.query('SELECT count(*) FROM products WHERE publicado=true'),
      db.query('SELECT count(*) FROM services WHERE ativo=true'),
      db.query('SELECT count(*) FROM customers'),
      db.query("SELECT extract(year FROM age(now(), '2021-01-01')) AS a"),
    ]);
    res.json({
      produtos: Number(p.rows[0].count),
      servicos: Number(s.rows[0].count),
      clientes: Number(c.rows[0].count),
      anosAtividade: Math.floor(Number(a.rows[0].a)),
      suporte: '24/7',
    });
  } catch { res.status(500).json({ error: 'Erro.' }); }
});

app.post('/api/institucional/ai/chat', (req, res) => {
  const { mensagem = '' } = req.body || {};
  const r = responderIA(mensagem);
  if (r) return res.json({ resposta: r, redirecionarWhatsapp: false });
  res.json({
    resposta: 'Não encontrei essa informação. Vou encaminhar-te para o WhatsApp da empresa.',
    redirecionarWhatsapp: true,
    whatsappUrl: `https://wa.me/${WHATSAPP}`,
  });
});

const contactLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 5 });
app.post('/api/institucional/contacto', contactLimit, async (req, res) => {
  const { nome, email, telefone = '', assunto, mensagem, _honeypot = '' } = req.body || {};
  if (_honeypot) return res.status(201).json({ ok: true });
  if (!nome || !email || !assunto || !mensagem) {
    return res.status(400).json({ error: 'Preenche todos os campos obrigatórios.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Email inválido.' });
  }
  try {
    const { rows } = await db.query(
      `INSERT INTO contact_messages (nome,email,telefone,assunto,mensagem,ip)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,created_at`,
      [nome.trim(), email.trim(), telefone.trim(), assunto.trim(), mensagem.trim(), req.ip]);
    const id = rows[0].id;
    enviarEmail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: email,
      subject: `Recebemos a tua mensagem — ${assunto}`,
      html: `<h2>Olá ${nome}</h2><p>Recebemos a tua mensagem sobre <b>${assunto}</b>.</p>`,
    }).catch(() => {});
    res.status(201).json({ ok: true, id });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Erro.' }); }
});

/* ----- Admin: métricas / produtos ----- */
app.get('/api/admin/metricas', requireAdmin, async (_req, res) => {
  const [p, s, c, a] = await Promise.all([
    db.query('SELECT count(*) FROM products'),
    db.query('SELECT count(*) FROM services'),
    db.query('SELECT count(*) FROM customers'),
    db.query("SELECT extract(year FROM age(now(), '2021-01-01')) AS a"),
  ]);
  res.json({
    produtos: Number(p.rows[0].count),
    servicos: Number(s.rows[0].count),
    clientes: Number(c.rows[0].count),
    anosAtividade: Math.floor(Number(a.rows[0].a)),
    suporte: '24/7',
  });
});

app.get('/api/admin/produtos', requireAdmin, async (_req, res) => {
  const { rows } = await db.query('SELECT * FROM products ORDER BY id');
  res.json(rows);
});

app.post('/api/admin/produtos', requireAdmin, async (req, res) => {
  const { sku, nome, descricao = '', preco, stock = 0, categoria = '',
          marca = '—', garantia = '1 ano', especificacoes = '',
          imagem = '', publicado = false } = req.body;
  if (!sku || !nome || preco == null) return res.status(400).json({ error: 'sku, nome e preco obrigatórios.' });
  try {
    const { rows } = await db.query(
      `INSERT INTO products
        (sku, nome, descricao, preco, stock, categoria, marca, garantia, especificacoes, imagem, publicado)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [sku, nome, descricao, preco, stock, categoria, marca, garantia, especificacoes, imagem, publicado]);
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(400).json({ error: e.code === '23505' ? 'SKU já existe.' : e.message });
  }
});

app.put('/api/admin/produtos/:id', requireAdmin, async (req, res) => {
  const campos = ['sku', 'nome', 'descricao', 'preco', 'stock', 'categoria',
                  'marca', 'garantia', 'especificacoes', 'imagem', 'publicado', 'partilhado'];
  const sets = [], vals = [];
  for (const c of campos) if (req.body[c] !== undefined) {
    sets.push(`${c}=$${vals.length + 1}`); vals.push(req.body[c]);
  }
  if (!sets.length) return res.status(400).json({ error: 'Nada a atualizar.' });
  vals.push(req.params.id);
  const { rows } = await db.query(
    `UPDATE products SET ${sets.join(',')}, updated_at=now() WHERE id=$${vals.length} RETURNING *`, vals);
  res.json(rows[0] || {});
});

app.delete('/api/admin/produtos/:id', requireAdmin, async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM products WHERE id=$1', [req.params.id]);
  res.status(rowCount ? 204 : 404).end();
});

app.post('/api/admin/produtos/:id/publicar', requireAdmin, async (req, res) => {
  const { rows } = await db.query(
    'UPDATE products SET publicado=true, updated_at=now() WHERE id=$1 RETURNING *', [req.params.id]);
  res.json(rows[0] || {});
});

app.post('/api/admin/produtos/:id/partilhar', requireAdmin, async (req, res) => {
  const { rows } = await db.query(
    'UPDATE products SET partilhado=true, updated_at=now() WHERE id=$1 RETURNING *', [req.params.id]);
  res.json(rows[0] || {});
});

/* ----- Admin: serviços ----- */
app.get('/api/admin/servicos', requireAdmin, async (_req, res) => {
  const { rows } = await db.query('SELECT * FROM services ORDER BY id');
  res.json(rows);
});

app.post('/api/admin/servicos', requireAdmin, async (req, res) => {
  const { sku, nome, descricao = '', categoria, preco_base, unidade = 'serviço',
          duracao_dias = null, imagem = '', destaque = false } = req.body;
  if (!sku || !nome || !categoria || preco_base == null) {
    return res.status(400).json({ error: 'sku, nome, categoria e preco_base são obrigatórios.' });
  }
  try {
    const { rows } = await db.query(
      `INSERT INTO services
        (sku, nome, descricao, categoria, preco_base, unidade, duracao_dias, imagem, ativo, destaque)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9) RETURNING *`,
      [sku, nome, descricao, categoria, preco_base, unidade, duracao_dias, imagem, destaque]);
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(400).json({ error: e.code === '23505' ? 'SKU já existe.' : e.message });
  }
});

app.put('/api/admin/servicos/:id', requireAdmin, async (req, res) => {
  const campos = ['sku', 'nome', 'descricao', 'categoria', 'preco_base',
                  'unidade', 'duracao_dias', 'imagem', 'ativo', 'destaque'];
  const sets = [], vals = [];
  for (const c of campos) if (req.body[c] !== undefined) {
    sets.push(`${c}=$${vals.length + 1}`); vals.push(req.body[c]);
  }
  if (!sets.length) return res.status(400).json({ error: 'Nada a atualizar.' });
  vals.push(req.params.id);
  const { rows } = await db.query(
    `UPDATE services SET ${sets.join(',')}, updated_at=now() WHERE id=$${vals.length} RETURNING *`, vals);
  res.json(rows[0] || {});
});

app.delete('/api/admin/servicos/:id', requireAdmin, async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM services WHERE id = $1', [req.params.id]);
  res.status(rowCount ? 204 : 404).end();
});

/* ----- Admin: orçamentos ----- */
app.get('/api/admin/orcamentos/count', requireAdmin, async (_req, res) => {
  const { rows } = await db.query(
    "SELECT count(*) FROM quotes WHERE estado IN ('novo','em_analise')");
  res.json({ pendentes: Number(rows[0].count) });
});

app.get('/api/admin/orcamentos', requireAdmin, async (req, res) => {
  const { estado = '', q = '' } = req.query;
  const { rows } = await db.query(
    `SELECT q.*,
            (SELECT json_agg(json_build_object(
              'nome', nome, 'quantidade', quantidade, 'subtotal', subtotal
            )) FROM quote_items WHERE quote_id = q.id) AS itens
       FROM quotes q
      WHERE ($1 = '' OR q.estado = $1)
        AND ($2 = '' OR q.numero ILIKE '%'||$2||'%' OR q.nome ILIKE '%'||$2||'%' OR q.email ILIKE '%'||$2||'%')
      ORDER BY q.created_at DESC LIMIT 200`,
    [estado, q]
  );
  res.json(rows);
});

app.get('/api/admin/orcamentos/:id', requireAdmin, async (req, res) => {
  const { rows } = await db.query('SELECT * FROM quotes WHERE id=$1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Não encontrado.' });
  const itens = await db.query('SELECT * FROM quote_items WHERE quote_id=$1 ORDER BY id', [req.params.id]);
  res.json({ ...rows[0], itens: itens.rows });
});

app.patch('/api/admin/orcamentos/:id', requireAdmin, async (req, res) => {
  const estados = ['novo', 'em_analise', 'orcamentado', 'enviado', 'aceite', 'recusado', 'expirado', 'convertido'];
  const { estado, valor_final, notas_admin, validade_dias } = req.body || {};
  const sets = [], vals = [];
  if (estado) {
    if (!estados.includes(estado)) return res.status(400).json({ error: 'Estado inválido.' });
    sets.push(`estado = $${vals.length + 1}`); vals.push(estado);
  }
  if (valor_final != null) { sets.push(`valor_final = $${vals.length + 1}`); vals.push(valor_final); }
  if (notas_admin !== undefined) { sets.push(`notas_admin = $${vals.length + 1}`); vals.push(notas_admin); }
  if (validade_dias != null) { sets.push(`validade_dias = $${vals.length + 1}`); vals.push(validade_dias); }
  if (!sets.length) return res.status(400).json({ error: 'Nada a atualizar.' });
  vals.push(req.params.id);
  const { rows } = await db.query(
    `UPDATE quotes SET ${sets.join(', ')}, updated_at=now()
      WHERE id=$${vals.length} RETURNING *`, vals);
  res.json(rows[0] || {});
});

app.post('/api/admin/orcamentos/:id/pdf', requireAdmin, async (req, res) => {
  try { res.json({ ok: true, ...(await gerarOrcamentoPDF(Number(req.params.id))) }); }
  catch (e) { res.status(400).json({ ok: false, error: e.message }); }
});

app.post('/api/admin/orcamentos/:id/enviar', requireAdmin, async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM quotes WHERE id=$1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Não encontrado.' });
    const q = rows[0];
    const pdf = await gerarOrcamentoPDF(Number(req.params.id));

    await enviarEmail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: q.email,
      subject: `Orçamento ${q.numero} — D.PEDRO SOLUÇÕES`,
      html: `<h2>Olá ${q.nome}</h2>
             <p>Em anexo o orçamento <b>${q.numero}</b>.</p>
             <p>Validade: ${q.validade_dias} dias.</p>`,
      attachments: [{ filename: `${q.numero}.pdf`, path: pdf.path }],
    });

    await db.query("UPDATE quotes SET estado='enviado', updated_at=now() WHERE id=$1", [req.params.id]);
    res.json({ ok: true, numero: q.numero });
  } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

app.post('/api/admin/orcamentos/:id/converter', requireAdmin, async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query('SELECT * FROM quotes WHERE id=$1', [req.params.id]);
    if (!rows.length) throw new Error('Orçamento não encontrado.');
    const q = rows[0];
    if (q.convertido_order) throw new Error('Este orçamento já foi convertido.');

    const itens = (await client.query(
      'SELECT * FROM quote_items WHERE quote_id=$1', [req.params.id]
    )).rows;

    const seq = await client.query("SELECT nextval('order_seq') AS n");
    const numero = `DP-${new Date().getFullYear()}-${String(seq.rows[0].n).padStart(4, '0')}`;
    const total = q.valor_final || q.valor_estimado || 0;

    const { rows: ordRows } = await client.query(
      `INSERT INTO orders
        (numero, nome, email, telefone, endereco, cidade, metodo_pagamento,
         subtotal, total, estado, notas)
       VALUES ($1,$2,$3,$4,$5,$6,'a_combinar',$7,$7,'pendente',$8) RETURNING *`,
      [numero, q.nome, q.email, q.telefone, q.endereco, q.cidade, total,
       `Convertido do orçamento ${q.numero}`]
    );
    const order = ordRows[0];

    for (const it of itens) {
      await client.query(
        `INSERT INTO order_items
          (order_id, product_id, sku, nome, preco, quantidade, subtotal)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [order.id, it.tipo === 'produto' ? it.ref_id : null,
         it.sku || 'ORC', it.nome, it.preco_unit, it.quantidade, it.subtotal]
      );
    }

    await client.query(
      `UPDATE quotes SET estado='convertido', convertido_order=$1, updated_at=now()
        WHERE id=$2`, [order.id, req.params.id]
    );

    await client.query('COMMIT');
    res.json({ ok: true, order_numero: numero, order_id: order.id });
  } catch (e) {
    await client.query('ROLLBACK');
    res.status(500).json({ ok: false, error: e.message });
  } finally { client.release(); }
});

/* ----- Admin: mensagens ----- */
app.get('/api/admin/mensagens', requireAdmin, async (req, res) => {
  const { estado = '' } = req.query;
  res.json((await db.query(
    `SELECT * FROM contact_messages WHERE ($1='' OR estado=$1) ORDER BY created_at DESC LIMIT 200`,
    [estado])).rows);
});

app.patch('/api/admin/mensagens/:id', requireAdmin, async (req, res) => {
  const { estado } = req.body;
  if (!['novo', 'lido', 'respondido'].includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido.' });
  }
  const { rows } = await db.query(
    'UPDATE contact_messages SET estado=$1 WHERE id=$2 RETURNING *',
    [estado, req.params.id]);
  res.json(rows[0] || {});
});

app.delete('/api/admin/mensagens/:id', requireAdmin, async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM contact_messages WHERE id=$1', [req.params.id]);
  res.status(rowCount ? 204 : 404).end();
});

/* ----- Admin: encomendas + faturas ----- */
app.get('/api/admin/encomendas', requireAdmin, async (req, res) => {
  const { estado = '', q = '' } = req.query;
  res.json((await db.query(
    `SELECT o.*, (SELECT json_agg(json_build_object('nome',nome,'quantidade',quantidade))
                    FROM order_items WHERE order_id=o.id) AS itens
       FROM orders o
      WHERE ($1='' OR o.estado=$1)
        AND ($2='' OR o.numero ILIKE '%'||$2||'%' OR o.email ILIKE '%'||$2||'%')
      ORDER BY o.created_at DESC LIMIT 200`, [estado, q])).rows);
});

app.get('/api/admin/encomendas/metricas', requireAdmin, async (_req, res) => {
  const { rows } = await db.query(`
    SELECT count(*) FILTER (WHERE estado='pendente') AS pendentes,
           count(*) FILTER (WHERE estado='entregue') AS entregues,
           count(*) AS total,
           COALESCE(sum(total) FILTER (WHERE estado<>'cancelado'),0) AS receita
      FROM orders`);
  res.json(rows[0]);
});

app.patch('/api/admin/encomendas/:id', requireAdmin, async (req, res) => {
  const estados = ['pendente', 'pago', 'preparacao', 'enviado', 'entregue', 'cancelado'];
  const { estado, notas } = req.body || {};
  const sets = [], vals = [];
  if (estado) {
    if (!estados.includes(estado)) return res.status(400).json({ error: 'Estado inválido.' });
    sets.push(`estado=$${vals.length + 1}`); vals.push(estado);
  }
  if (notas !== undefined) { sets.push(`notas=$${vals.length + 1}`); vals.push(notas); }
  if (!sets.length) return res.status(400).json({ error: 'Nada.' });
  vals.push(req.params.id);
  const { rows } = await db.query(
    `UPDATE orders SET ${sets.join(',')}, updated_at=now() WHERE id=$${vals.length} RETURNING *`, vals);
  const u = rows[0];
  if (estado === 'pago' && u && !u.fatura_numero) {
    gerarFatura(u.id).catch(e => console.warn('[fatura]', e.message));
  }
  res.json(u || {});
});

app.post('/api/admin/encomendas/:id/fatura', requireAdmin, async (req, res) => {
  try { res.json({ ok: true, ...(await gerarFatura(Number(req.params.id))) }); }
  catch (e) { res.status(400).json({ ok: false, error: e.message }); }
});

/* ----- Admin: dashboard ----- */
app.get('/api/admin/dashboard', requireAdmin, async (_req, res) => {
  try {
    const [rec, est, top, stock, msg, kpi] = await Promise.all([
      db.query(`SELECT to_char(dia,'YYYY-MM-DD') AS dia,
                       COALESCE(sum(o.total),0) AS receita, count(o.id) AS encomendas
                  FROM generate_series(current_date-interval '29 days',current_date,interval '1 day') AS dia
                  LEFT JOIN orders o ON o.created_at::date=dia AND o.estado<>'cancelado'
                 GROUP BY dia ORDER BY dia`),
      db.query(`SELECT estado, count(*) AS n FROM orders GROUP BY estado`),
      db.query(`SELECT i.nome, sum(i.quantidade)::int AS qtd
                  FROM order_items i JOIN orders o ON o.id=i.order_id
                 WHERE o.estado<>'cancelado' GROUP BY i.nome ORDER BY qtd DESC LIMIT 8`),
      db.query(`SELECT nome, stock FROM products WHERE stock<10 AND publicado=true ORDER BY stock LIMIT 10`),
      db.query(`SELECT to_char(dia,'YYYY-MM-DD') AS dia, count(m.id)::int AS n
                  FROM generate_series(current_date-interval '13 days',current_date,interval '1 day') AS dia
                  LEFT JOIN contact_messages m ON m.created_at::date=dia GROUP BY dia ORDER BY dia`),
      db.query(`SELECT (SELECT count(*) FROM products) AS produtos,
                       (SELECT count(*) FROM services) AS servicos,
                       (SELECT count(*) FROM products WHERE publicado) AS publicados,
                       (SELECT count(*) FROM customers) AS clientes,
                       (SELECT count(*) FROM orders) AS encomendas,
                       (SELECT count(*) FROM quotes) AS orcamentos,
                       (SELECT count(*) FROM contact_messages WHERE estado='novo') AS msgs_novas,
                       (SELECT COALESCE(sum(total),0) FROM orders WHERE estado<>'cancelado') AS receita_total`),
    ]);
    res.json({ kpis: kpi.rows[0], receita_dia: rec.rows, estados: est.rows,
               top_produtos: top.rows, stock_baixo: stock.rows, mensagens_dia: msg.rows });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Erro.' }); }
});

/* ----- Admin: conflitos ----- */
app.get('/api/admin/conflitos', requireAdmin, async (req, res) => {
  const { integrationId } = req.query;
  const p = [], w = ["c.status='pendente'"];
  if (integrationId) { p.push(integrationId); w.push(`c.integration_id=$${p.length}`); }
  res.json((await db.query(
    `SELECT c.*, i.name AS integration_name, pr.nome AS produto_nome
       FROM integration_conflicts c
       JOIN integrations i ON i.id=c.integration_id
       LEFT JOIN products pr ON pr.id=c.internal_id AND c.entity_type='product'
      WHERE ${w.join(' AND ')} ORDER BY c.created_at DESC LIMIT 100`, p)).rows);
});

app.get('/api/admin/conflitos/count', requireAdmin, async (_req, res) => {
  const { rows } = await db.query(
    "SELECT count(*) FROM integration_conflicts WHERE status='pendente'");
  res.json({ pendentes: Number(rows[0].count) });
});

app.post('/api/admin/conflitos/:id/resolver', requireAdmin, async (req, res) => {
  const { escolha, valorManual } = req.body || {};
  if (!['interno', 'externo', 'manual', 'ignorar'].includes(escolha)) {
    return res.status(400).json({ error: 'Escolha inválida.' });
  }
  const { rows } = await db.query('SELECT * FROM integration_conflicts WHERE id=$1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Não encontrado.' });
  const c = rows[0];
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    if (c.entity_type === 'product' && c.campo
        && ['sku', 'nome', 'descricao', 'preco', 'stock', 'categoria', 'imagem'].includes(c.campo)) {
      let v = c.internal_snapshot?.[c.campo];
      if (escolha === 'externo') v = c.external_snapshot?.[c.campo];
      else if (escolha === 'manual') v = valorManual;
      if (v != null) {
        await client.query(`UPDATE products SET ${c.campo}=$1, updated_at=now() WHERE id=$2`, [v, c.internal_id]);
      }
    }
    await client.query(
      `UPDATE integration_conflicts
         SET status='resolvido', resolucao_escolhida=$1, resolvido_por=$2,
             resolvido_em=now(), resolution=$3
       WHERE id=$4`,
      [escolha, req.user.sub, { valorManual }, c.id]);
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (e) { await client.query('ROLLBACK'); res.status(500).json({ error: e.message }); }
  finally { client.release(); }
});

/* ----- Admin: relatórios ----- */
app.get('/api/admin/relatorios', requireAdmin, (_req, res) => {
  res.json(Object.entries(RELATORIOS).map(([k, r]) => ({
    key: k, titulo: r.titulo, colunas: r.colunas.map(c => c.label),
  })));
});

app.get('/api/admin/relatorios/:key.:formato', requireAdmin, async (req, res) => {
  try {
    const { buffer, mime, filename, linhas } = await gerarRelatorio(
      req.params.key, req.params.formato, {
        estado: req.query.estado, de: req.query.de, ate: req.query.ate,
        apenasPublicados: req.query.apenasPublicados === '1',
      });
    res.setHeader('Content-Type', mime);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('X-Total-Rows', String(linhas));
    res.send(buffer);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

/* ----- Admin: utilizadores ----- */
app.get('/api/admin/utilizadores', requireAdmin, requireRole('super'), async (_req, res) => {
  res.json((await db.query(
    'SELECT id,nome,email,role,ativo,last_login,created_at FROM admin_users ORDER BY id')).rows);
});

app.post('/api/admin/utilizadores', requireAdmin, requireRole('super'), async (req, res) => {
  const { nome, email, password, role = 'editor' } = req.body || {};
  if (!nome || !email || !password || password.length < 8) {
    return res.status(400).json({ error: 'Dados inválidos (password min 8).' });
  }
  try {
    const hash = await bcrypt.hash(password, 12);
    const { rows } = await db.query(
      `INSERT INTO admin_users (nome,email,password_hash,role)
       VALUES ($1,$2,$3,$4) RETURNING id,nome,email,role,ativo`,
      [nome.trim(), email.toLowerCase().trim(), hash, role]);
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(e.code === '23505' ? 409 : 500).json({ error: 'Erro.' });
  }
});

/* ----- Admin: integrações ----- */
app.get('/api/v1/integrations/connectors', requireAdmin, (_req, res) => {
  res.json(Object.values(CONECTORES).map(c => ({
    provider: c.provider, displayName: c.displayName,
    requiredFields: c.requiredFields,
  })));
});

app.get('/api/v1/integrations', requireAdmin, async (_req, res) => {
  res.json((await db.query('SELECT * FROM integrations ORDER BY id')).rows);
});

app.post('/api/v1/integrations', requireAdmin, requireRole('super', 'admin'), async (req, res) => {
  const { name, provider, connector_type, config = {}, direction = 'bidirecional' } = req.body;
  const { rows } = await db.query(
    `INSERT INTO integrations (name,provider,connector_type,status,config,direction)
     VALUES ($1,$2,$3,'nao_configurado',$4,$5) RETURNING *`,
    [name, provider, connector_type, config, direction]);
  res.status(201).json(rows[0]);
});

app.post('/api/v1/integrations/:id/test', requireAdmin, async (req, res) => {
  const { rows } = await db.query('SELECT * FROM integrations WHERE id=$1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Não encontrada.' });
  const c = CONECTORES[rows[0].connector_type];
  if (!c) return res.status(400).json({ error: 'Conector inválido.' });
  const r = await c.test(rows[0].config || {});
  await db.query(
    `UPDATE integrations SET last_tested_at=now(), last_test_ok=$1 WHERE id=$2`,
    [r.ok, req.params.id]);
  if (!r.ok) {
    await db.query(
      `INSERT INTO integration_logs (integration_id,level,message) VALUES ($1,'error',$2)`,
      [req.params.id, r.error]);
    return res.status(502).json({ ok: false, error: r.error });
  }
  res.json(r);
});

app.post('/api/v1/integrations/:id/activate', requireAdmin, async (req, res) => {
  const { rows } = await db.query('SELECT * FROM integrations WHERE id=$1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Não encontrada.' });
  if (!rows[0].last_test_ok) return res.status(400).json({ error: 'Testa antes de ativar.' });
  const upd = await db.query(
    "UPDATE integrations SET status='ativo', updated_at=now() WHERE id=$1 RETURNING *",
    [req.params.id]);
  res.json(upd.rows[0]);
});

app.post('/api/v1/integrations/:id/disable', requireAdmin, async (req, res) => {
  const { rows } = await db.query(
    "UPDATE integrations SET status='desativado', updated_at=now() WHERE id=$1 RETURNING *",
    [req.params.id]);
  res.json(rows[0] || {});
});

app.post('/api/v1/integrations/:id/import-products', requireAdmin, async (req, res) => {
  try { res.json({ ok: true, ...(await importarProdutos(Number(req.params.id), req.user.sub)) }); }
  catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

app.post('/api/v1/integrations/:id/export-products', requireAdmin, async (req, res) => {
  try { res.json({ ok: true, ...(await exportarProdutos(Number(req.params.id), req.user.sub,
    { apenasPublicados: req.body.apenasPublicados !== false })) }); }
  catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

app.post('/api/v1/integrations/:id/import-orders', requireAdmin, async (req, res) => {
  try { res.json({ ok: true, ...(await importarEncomendas(Number(req.params.id), req.user.sub,
    { since: req.body.since })) }); }
  catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

app.put('/api/v1/integrations/:id/schedule', requireAdmin, requireRole('super', 'admin'), async (req, res) => {
  const { enabled = false, cron: expr, jobs = [] } = req.body || {};
  if (enabled && (!expr || !cron.validate(expr))) {
    return res.status(400).json({ error: 'Cron inválido.' });
  }
  const permitidos = ['import_products', 'export_products', 'import_orders'];
  for (const j of jobs) if (!permitidos.includes(j.job)) {
    return res.status(400).json({ error: `Job inválido: ${j.job}` });
  }
  await db.query(
    `UPDATE integrations SET schedule_enabled=$1, schedule_cron=$2,
       schedule_jobs=$3, updated_at=now() WHERE id=$4`,
    [enabled, expr || null, JSON.stringify(jobs), req.params.id]);
  await recarregarCron(Number(req.params.id));
  res.json({ ok: true });
});

app.get('/api/v1/integrations/:id/schedule', requireAdmin, async (req, res) => {
  const { rows } = await db.query(
    `SELECT id,schedule_enabled,schedule_cron,schedule_jobs,last_run_at,last_run_status
       FROM integrations WHERE id=$1`, [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Não encontrada.' });
  res.json(rows[0]);
});

app.post('/api/v1/integrations/:id/run-now', requireAdmin, async (req, res) => {
  try { res.json({ ok: true, ...(await executarCiclo(Number(req.params.id), 'manual')) }); }
  catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

app.get('/api/v1/integrations/:id/runs', requireAdmin, async (req, res) => {
  res.json((await db.query(
    `SELECT * FROM scheduled_runs WHERE integration_id=$1
     ORDER BY started_at DESC LIMIT 100`, [req.params.id])).rows);
});

app.get('/api/v1/integrations/logs', requireAdmin, async (_req, res) => {
  res.json((await db.query(
    'SELECT * FROM integration_logs ORDER BY created_at DESC LIMIT 200')).rows);
});

/* ----- Seed: 100 produtos (1×) ----- */
async function seedProdutos() {
  const { rows } = await db.query('SELECT count(*) FROM products');
  if (Number(rows[0].count) > 0) return;
  const cats = ['Eletrónica', 'Informática', 'Acessórios', 'Rede', 'Energia'];
  const marcas = ['Hikvision', 'Dahua', 'TP-Link', 'JA Solar', 'Growatt', 'HP', 'ZKTeco', 'Samsung'];
  for (let i = 1; i <= 100; i++) {
    const cat = cats[i % cats.length];
    const marca = marcas[i % marcas.length];
    await db.query(
      `INSERT INTO products
        (sku,nome,descricao,preco,stock,categoria,marca,garantia,especificacoes,imagem,publicado)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (sku) DO NOTHING`,
      [`SKU-${String(i).padStart(3, '0')}`,
       `Produto ${i} — ${cat}`,
       `Descrição do produto ${i}.`,
       (5000 + i * 450).toFixed(2),
       10 + (i % 50),
       cat, marca,
       i % 3 === 0 ? '2 anos' : '1 ano',
       `Modelo DP-${i} · Alta qualidade`,
       `assets/produtos/${i}.png`,
       i % 7 !== 0]
    );
  }
  console.log('✔ 100 produtos seed');
}

/* ----- Seed: 20 serviços (1×) ----- */
async function seedServices() {
  const { rows } = await db.query('SELECT count(*) FROM services');
  if (Number(rows[0].count) > 0) return;

  const lista = [
    { sku: 'SRV-CFTV-01', nome: 'Instalação CFTV (4 câmaras)', categoria: 'seguranca',
      descricao: 'Projeto, instalação e configuração de sistema de videovigilância com 4 câmaras IP, NVR e acesso remoto.',
      preco: 180000, unidade: 'sistema', duracao: 3, imagem: 'assets/produtos/1.png', destaque: true },
    { sku: 'SRV-CFTV-02', nome: 'Manutenção preventiva CFTV', categoria: 'seguranca',
      descricao: 'Limpeza de lentes, verificação de gravações, firmware e teste remoto.',
      preco: 35000, unidade: 'visita', duracao: 1, imagem: 'assets/produtos/2.png' },
    { sku: 'SRV-ALARME-01', nome: 'Instalação alarme residencial', categoria: 'seguranca',
      descricao: 'Central, sensores de movimento, sirene e notificações no telemóvel.',
      preco: 95000, unidade: 'sistema', duracao: 2, imagem: 'assets/produtos/3.png', destaque: true },
    { sku: 'SRV-ACESSO-01', nome: 'Controlo de acesso biométrico', categoria: 'seguranca',
      descricao: 'Terminal biométrico, fechadura eletrónica e software de gestão.',
      preco: 220000, unidade: 'sistema', duracao: 4, imagem: 'assets/produtos/4.png' },
    { sku: 'SRV-SOLAR-01', nome: 'Instalação solar 3kW residencial', categoria: 'energia',
      descricao: 'Painéis 550W, inversor híbrido, baterias e quadro elétrico.',
      preco: 1850000, unidade: 'sistema', duracao: 5, imagem: 'assets/produtos/5.png', destaque: true },
    { sku: 'SRV-SOLAR-02', nome: 'Instalação solar 10kW comercial', categoria: 'energia',
      descricao: 'Projeto fotovoltaico comercial completo.',
      preco: 5800000, unidade: 'sistema', duracao: 10, imagem: 'assets/produtos/6.png' },
    { sku: 'SRV-SOLAR-03', nome: 'Manutenção sistema solar', categoria: 'energia',
      descricao: 'Limpeza de painéis, verificação de inversores e baterias.',
      preco: 45000, unidade: 'visita', duracao: 1, imagem: 'assets/produtos/7.png' },
    { sku: 'SRV-REDES-01', nome: 'Rede estruturada (20 pontos)', categoria: 'redes',
      descricao: 'Cabeamento Cat6, patch panel, switch gerível e certificação.',
      preco: 650000, unidade: 'projeto', duracao: 7, imagem: 'assets/produtos/8.png', destaque: true },
    { sku: 'SRV-REDES-02', nome: 'Configuração Wi-Fi profissional', categoria: 'redes',
      descricao: 'Até 4 access points com portal cativo.',
      preco: 180000, unidade: 'projeto', duracao: 2, imagem: 'assets/produtos/9.png' },
    { sku: 'SRV-REDES-03', nome: 'Ponto de rede adicional', categoria: 'redes',
      descricao: 'Instalação de ponto Cat6 certificado.',
      preco: 25000, unidade: 'ponto', duracao: 1, imagem: 'assets/produtos/10.png' },
    { sku: 'SRV-IT-01', nome: 'Manutenção de computador', categoria: 'informatica',
      descricao: 'Diagnóstico, limpeza, otimização e software.',
      preco: 25000, unidade: 'serviço', duracao: 1, imagem: 'assets/produtos/11.png' },
    { sku: 'SRV-IT-02', nome: 'Instalação servidor Windows', categoria: 'informatica',
      descricao: 'Windows Server, domínio, utilizadores e backups.',
      preco: 350000, unidade: 'projeto', duracao: 5, imagem: 'assets/produtos/12.png' },
    { sku: 'SRV-TEL-01', nome: 'Instalação antena parabólica', categoria: 'telecom',
      descricao: 'Antena 90cm, LNB e cablagem.',
      preco: 45000, unidade: 'serviço', duracao: 1, imagem: 'assets/produtos/13.png' },
    { sku: 'SRV-TEL-02', nome: 'Internet rural por antena', categoria: 'telecom',
      descricao: 'Antena direcional, router 4G e rede local.',
      preco: 180000, unidade: 'sistema', duracao: 2, imagem: 'assets/produtos/14.png' },
    { sku: 'SRV-GPS-01', nome: 'Instalação GPS veicular', categoria: 'rastreio',
      descricao: 'Rastreador com corte de motor e cerca eletrónica.',
      preco: 65000, unidade: 'veículo', duracao: 1, imagem: 'assets/produtos/15.png', destaque: true },
    { sku: 'SRV-GPS-02', nome: 'Gestão de frota (10 veículos)', categoria: 'rastreio',
      descricao: 'Rastreadores e dashboard centralizado.',
      preco: 550000, unidade: 'projeto', duracao: 5, imagem: 'assets/produtos/16.png' },
    { sku: 'SRV-GRAF-01', nome: 'Criação de identidade visual', categoria: 'grafica',
      descricao: 'Logotipo, paleta de cores e papelaria.',
      preco: 85000, unidade: 'projeto', duracao: 7, imagem: 'assets/produtos/17.png', destaque: true },
    { sku: 'SRV-GRAF-02', nome: 'Gestão de redes sociais (mensal)', categoria: 'grafica',
      descricao: '12 posts mensais, calendário e relatório.',
      preco: 120000, unidade: 'mês', duracao: 30, imagem: 'assets/produtos/18.png' },
    { sku: 'SRV-CONS-01', nome: 'Consultoria TI (hora)', categoria: 'informatica',
      descricao: 'Análise e planeamento de soluções.',
      preco: 15000, unidade: 'hora', duracao: 1, imagem: 'assets/produtos/19.png' },
    { sku: 'SRV-CONS-02', nome: 'Auditoria segurança eletrónica', categoria: 'seguranca',
      descricao: 'Levantamento de vulnerabilidades e recomendações.',
      preco: 250000, unidade: 'projeto', duracao: 5, imagem: 'assets/produtos/20.png' },
  ];

  for (const s of lista) {
    await db.query(
      `INSERT INTO services
        (sku, nome, descricao, categoria, preco_base, unidade, duracao_dias, imagem, ativo, destaque)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9)`,
      [s.sku, s.nome, s.descricao, s.categoria, s.preco, s.unidade, s.duracao, s.imagem, s.destaque || false]
    );
  }
  console.log(`✔ ${lista.length} serviços seed`);
}

/* ----- Bootstrap ----- */
(async () => {
  try {
    await aplicarSchema();
    await garantirSuperAdmin();
    await seedProdutos();
    await seedServices();
    await carregarCrons();
    app.listen(PORT, () => console.log(`🚀 http://localhost:${PORT}`));
  } catch (e) {
    console.error('✘ Arranque falhou:', e);
    process.exit(1);
  }
})();