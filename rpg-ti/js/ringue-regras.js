/* =====================================================================
 * EVENTO SEMANAL: REGRAS DO RINGUE
 * ---------------------------------------------------------------------
 * Treino sem relógio contra um boneco de palha (saco de pancadas) com 1000 de vida.
 * Cada acerto é um soco. Golpe nº k da sequência: dano = força^expoente, com
 *   força    = 1 + 0.1·(k − 1)            → o 1º golpe é 1^1.001 = 1
 *   expoente = 1.001 · 1.1^(k − 1)        → a cada acerto seguido soma 1/10 dele mesmo
 * Errar zera a sequência.
 *
 * A matéria muda toda semana: EVENTOS define o rodízio. A semana vira na
 * segunda-feira às 00:00 de Brasília (UTC−3). Recordes e ranking valem por semana.
 *
 * Ligações:
 *   perguntas/ringue-*.js → RINGUE_BOTANICA, RINGUE_GEOMETRIA, RINGUE_POLINOMIOS (fichas dos eventos)
 *   js/nuvem.js           → Auth.recordesEvento / salvarEvento / rankingEvento
 *   js/ringue-telas.js    → telas e animações do ringue
 * ===================================================================== */
"use strict";

const MAT_HP = 1000;
const MAT_FORCA_PASSO = 0.1, MAT_EXP_INICIAL = 1.001, MAT_EXP_SOMA = 0.1;
const matForca = (k) => 1 + MAT_FORCA_PASSO * (k - 1);
/* o expoente começa em 1.001 e, a cada acerto seguido, soma 1/10 dele mesmo */
const matExpo = (k) => MAT_EXP_INICIAL * (1 + MAT_EXP_SOMA) ** (k - 1);
const matGolpe = (k) => matForca(k) ** matExpo(k);

/* ---------- rodízio semanal ----------
 * Para pôr uma matéria nova no rodízio: crie perguntas/ringue-<matéria>.js com a ficha
 * do evento, carregue o arquivo em index.html e acrescente a ficha nesta lista. */
const EVENTOS = [RINGUE_BOTANICA, RINGUE_GEOMETRIA, RINGUE_POLINOMIOS];
const SEMANA_MS = 7 * 24 * 3600 * 1000;
const EV_INICIO = Date.UTC(2026, 10, 30, 3); /* segunda-feira, 30/11/2026, 00:00 em Brasília */
function semanaDoEvento(agora = Date.now()) {
  const n = Math.floor((agora - EV_INICIO) / SEMANA_MS);
  const inicio = EV_INICIO + n * SEMANA_MS;
  const ev = EVENTOS[((n % EVENTOS.length) + EVENTOS.length) % EVENTOS.length];
  return { ...ev, semana: new Date(inicio - 3 * 3600 * 1000).toISOString().slice(0, 10), fim: inicio + SEMANA_MS };
}
const EVENTO = semanaDoEvento();
const MAT_NIVEIS = EVENTO.niveis;
const MAT_RAW = EVENTO.perguntas;
/* perguntas de escrever um nome (t) usam o mesmo formulário das de número, com um campo */
const MQ = MAT_RAW.map((r, id) => ({ id, ...r, ...(r.t ? { f: [r.t[0]] } : {}) }));
const matNormTexto = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, " ").replace(/\b(o|a|os|as|um|uma)\b/g, " ").replace(/\s+/g, " ").trim();
function matTextoIgual(q, v) {
  const d = matNormTexto(v), sing = (x) => x.replace(/s$/, "");
  return !!d && q.t.some((t) => { const c = matNormTexto(t); return d === c || sing(d) === sing(c); });
}

/* ---------- leitor de respostas ----------
 * Aceita ponto ou vírgula como separador decimal, frações (3/4), raízes (2√7, √2/2),
 * números complexos (2-3i, -i, 1/2i) e um "x =" no começo. Devolve { re, im } ou null. */
function matLerReal(t, vazioVale1) {
  if (t === "") return vazioVale1 ? 1 : null;
  const partes = t.split("/");
  if (partes.length > 2) return null;
  const vals = partes.map((p) => {
    const m = /^(\d*\.?\d*)(?:√(\d*\.?\d+))?$/.exec(p);
    if (!m || (!m[1] && m[2] == null)) return null;
    if (m[1] && !/\d/.test(m[1])) return null;
    const coef = m[1] ? Number(m[1]) : 1;
    return m[2] != null ? coef * Math.sqrt(Number(m[2])) : coef;
  });
  if (vals.includes(null)) return null;
  if (vals.length === 2) return vals[1] === 0 ? null : vals[0] / vals[1];
  return vals[0];
}
function matLer(bruto) {
  let s = String(bruto == null ? "" : bruto).toLowerCase()
    .replace(/\s+/g, "").replace(/[−–—]/g, "-").replace(/,/g, ".")
    .replace(/[°º]|graus?/g, "").replace(/sqrt|raiz/g, "√").replace(/[*·×]/g, "")
    .replace(/√\((\d*\.?\d+)\)/g, "√$1").replace(/pi/g, "π");
  s = s.replace(/^(?:\|z\||[a-zθρ][a-z0-9₀-₉]*)=/, "")
    .replace(/(?:metros?|cent[ií]metros?|(?:cm|dm|mm|km|m)(?:²|³|2|3)?)$/, "");
  if (!s) return null;
  const termos = s.match(/[+-]?[^+-]+/g);
  if (!termos || termos.join("") !== s) return null;
  let re = 0, im = 0;
  for (let t of termos) {
    let sinal = 1;
    if (t[0] === "+" || t[0] === "-") { if (t[0] === "-") sinal = -1; t = t.slice(1); }
    const nI = (t.match(/i/g) || []).length, nPi = (t.match(/π/g) || []).length;
    if (nI > 1 || nPi > 1) return null;
    t = t.replace("i", "").replace("π", "");
    if (t[0] === "/") t = "1" + t;
    let v = matLerReal(t, nI === 1 || nPi === 1);
    if (v != null && nPi) v *= Math.PI;
    if (v == null || !Number.isFinite(v)) return null;
    if (nI) im += sinal * v; else re += sinal * v;
  }
  return { re, im };
}
const matPerto = (a, b) => Math.abs(a - b) <= 0.011 + 0.001 * Math.abs(b);
const matIgual = (a, b) => matPerto(a.re, b.re) && matPerto(a.im, b.im);
/* compara as respostas do jogador com as esperadas; em "set" a ordem não importa */
function matConfere(q, vals) {
  const dados = vals.map(matLer), certos = q.f.map(matLer);
  if (!q.set) return certos.every((c, i) => matIgual(dados[i], c));
  const usado = new Array(certos.length).fill(false);
  const tenta = (i) => {
    if (i === dados.length) return true;
    for (let j = 0; j < certos.length; j++) {
      if (!usado[j] && matIgual(dados[i], certos[j])) { usado[j] = true; if (tenta(i + 1)) return true; usado[j] = false; }
    }
    return false;
  };
  return tenta(0);
}

/* ---------- formatação ---------- */
const mfmt = (s) => esc(s).replace(/\^\{([^}]+)\}/g, "<sup>$1</sup>");
const matMostra = (s) => esc(String(s).replace(/(.)([+-])/g, "$1 $2 ").replace(/-/g, "−"));
const matSup = (n) => String(n).replace(/[0-9-]/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(c)] || "⁻");
function matNum(x) {
  if (!Number.isFinite(x)) return "∞";
  if (x >= 1e6) { const [m, e] = x.toExponential(2).split("e"); return `${m.replace(/\.?0+$/, "")} × 10${matSup(+e)}`; }
  const [int, dec] = String(Math.round(x * 100) / 100).split(".");
  const g = int.length > 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : int;
  return dec ? `${g}.${dec}` : g;
}
const matExpoTxt = (k) => String(Math.round(matExpo(k) * 1000) / 1000);
const matFormula = (k) => `${matForca(k).toFixed(1).replace(/\.0$/, "")}<sup>${matExpoTxt(k)}</sup>`;

/* ---------- recordes e ranking do evento (na nuvem, por semana) ---------- */
let EV_REC = {}, EV_RANK = [];
function evPrazo(agora = Date.now()) {
  const h = Math.max(0, Math.ceil((EVENTO.fim - agora) / 3600000));
  const d = Math.floor(h / 24);
  const quando = h <= 1 ? "na próxima hora" : h <= 24 ? `em ${h} horas` : d === 1 ? "em 1 dia" : `em ${d} dias`;
  return `Termina ${quando}`;
}
async function evCarregar() {
  if (!USER) { EV_REC = {}; EV_RANK = []; return; }
  const [a, b] = await Promise.all([Auth.recordesEvento(EVENTO.semana), Auth.rankingEvento(EVENTO.semana)]);
  if (a.ok) { EV_REC = {}; a.recordes.forEach((r) => { EV_REC[r.nivel] = { best: r.pontos, ko: r.ko, combo: r.combo }; }); }
  if (b.ok) EV_RANK = b.ranking;
}
function matSalvaRecorde(lvl, r) {
  const ant = EV_REC[lvl] || { best: 0, ko: false, combo: 0 };
  const novo = r.score > ant.best;
  EV_REC[lvl] = { best: Math.max(ant.best, r.score), ko: ant.ko || r.ko, combo: Math.max(ant.combo, r.combo) };
  const m = S.m;
  Auth.salvarEvento({ semana: EVENTO.semana, evento: EVENTO.id, nivel: lvl, score: r.score, ko: r.ko, combo: r.combo })
    .then((x) => { if (!x.ok && m) m.saveError = x.error; return evCarregar(); })
    .catch(() => { if (m) m.saveError = "Não foi possível salvar o recorde na nuvem."; })
    .then(() => { if (S.screen === "mat-end" || S.screen === "mat-home" || S.screen === "start") render(); });
  return novo;
}
function vEvRanking() {
  return `
    <div class="panel">
      <h3>Ranking da semana</h3>
      ${EV_RANK.length ? `<ol class="rank">${EV_RANK.map((r, i) => `<li class="${USER && r.name === USER.name ? "mine" : ""}"><span class="pos">${i + 1}º</span><span class="nm">${esc(r.name)}${r.kos ? ` · ${r.kos} KO` : ""}</span><span class="pts">${r.pontos}</span></li>`).join("")}</ol>`
        : `<p class="muted">Ninguém pontuou nesta semana ainda. A pontuação de cada jogador é a soma do melhor resultado em cada nível.</p>`}
      <p class="note">${evPrazo()}. Na segunda-feira começa um evento com outra matéria e o ranking recomeça.</p>
    </div>`;
}

/* ---------- regras ---------- */
function matComecar(lvl) {
  const ids = MQ.filter((q) => q.l === lvl).map((q) => q.id); /* ordem fixa: da mais fácil para a mais difícil */
  S = { screen: "mat-ring", m: { lvl, hp: MAT_HP, k: 0, combo: 0, score: 0, hits: 0, tries: 0, log: [], ko: false, continuar: false, deck: ids, total: ids.length, cur: null } };
  matSacar();
  render();
}
function matSacar() {
  const m = S.m, id = m.deck.shift();
  m.cur = { id, n: m.total - m.deck.length, vals: [], err: "", done: false, order: MQ[id].o ? ordemAlternativas(MQ[id].o.length) : null };
  fx.modal = true;
}
async function matResponder(escolha) {
  const m = S.m, c = m.cur, q = MQ[c.id];
  if (!c || c.done || busy) return;
  let ok;
  if (q.o) {
    c.chosen = escolha;
    ok = c.order[escolha] === 0;
  } else {
    c.vals = escolha;
    if (escolha.some((v) => !String(v).trim())) { c.err = q.f.length > 1 ? "Preencha todos os campos." : "Digite uma resposta."; c.errAt = escolha.findIndex((v) => !String(v).trim()); render(); return; }
    const ruim = q.t ? -1 : escolha.findIndex((v) => !matLer(v));
    if (ruim >= 0) { c.err = `Não entendi “${escolha[ruim]}”. Escreva números como 1.5, 3/4, 6√3 ou 36π.`; c.errAt = ruim; render(); return; }
    ok = q.t ? matTextoIgual(q, escolha[0]) : matConfere(q, escolha);
  }
  c.err = ""; c.done = true; c.ok = ok;
  m.tries++;
  const antes = m.hp, jaCaiu = m.ko;
  c.hpAntes = antes;
  if (ok) {
    m.k++; m.hits++;
    c.k = m.k;
    c.dmg = jaCaiu ? 0 : matGolpe(m.k);
    m.hp = Math.max(0, m.hp - c.dmg);
    c.pts = 10 * m.k * (m.lvl + 1) + Math.round(Math.min(c.dmg, antes));
    if (!jaCaiu && m.hp <= 0) { m.ko = true; c.bonus = 250 * (m.lvl + 1); c.pts += c.bonus; }
    m.score += c.pts;
    m.combo = Math.max(m.combo, m.k);
  } else {
    c.lost = m.k;
    m.k = 0;
  }
  m.log.push({ id: c.id, ok, given: q.o ? q.o[c.order[escolha]] : escolha.slice() });
  busy = true;
  render();
  try { await (jaCaiu ? wait(150) : ok ? matSoco(c, antes) : matErro(c)); } finally { busy = false; }
  $app.querySelectorAll("[data-act='mat-next'], [data-act='mat-cont']").forEach((b) => { b.disabled = false; });
  const nb = document.getElementById("matNext");
  if (nb) nb.focus({ preventScroll: true });
}
function matProxima() {
  const m = S.m;
  if (busy || !m.cur || !m.cur.done) return;
  if (!m.deck.length || (m.ko && !m.continuar)) {
    m.newBest = matSalvaRecorde(m.lvl, { score: m.score, ko: m.ko, combo: m.combo });
    S.screen = "mat-end";
  } else matSacar();
  render();
}
function matContinuar() {
  if (busy || !S.m.cur || !S.m.cur.done) return;
  S.m.continuar = true;
  matProxima();
}
