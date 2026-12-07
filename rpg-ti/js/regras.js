/* =====================================================================
 * REGRAS DO JOGO PRINCIPAL
 * ---------------------------------------------------------------------
 * Estado da partida (S) e tudo o que muda esse estado: nova jornada, compra de
 * cartas, resposta, dano, Hotfix, cartas de suporte, loja e promoção de nível.
 * Nenhuma função aqui monta HTML: elas mudam S e chamam render() (js/principal.js).
 *
 * Ligações: lê os dados de js/dados-jogo.js; as animações de ataque/erro ficam em
 * js/animacoes.js; as telas que mostram S ficam em js/telas.js.
 * ===================================================================== */
"use strict";

/* ================= estado ================= */
const BASE_HP = 5, HAND = 3;
let S = { screen: "start" };
let fx = { cards: new Set(), modal: false };
let busy = false;
let toast = "";

const lvl = () => NIVEIS[S.ch];
const boss = () => lvl().boss;
function dmgFor(q) {
  let d = 2 + (q.dom === S.cls ? 1 : 0) + (S.cert[q.dom] || 0);
  if (q.dom === boss().fraco) d *= 2;
  return d;
}
const price = (it) => it.preco + (it.passo || 0) * (S.buys[it.id] || 0);

function newGame(cls) {
  S = { screen: "intro", cls, ch: 0, hp: BASE_HP, maxHp: BASE_HP, xp: 0, score: 0, cleared: -1,
        perdido: 0, inv: { so: 1, pato: 1, rollback: 0 }, cert: { front: 0, js: 0, back: 0 }, buys: {},
        seen: [], stats: { front: [0, 0], js: [0, 0], back: [0, 0] }, missed: [] };
  render();
}
function enterChapter() {
  S.hand = [];
  S.bossMax = vidaChefe(S.ch);
  S.bossHp = S.bossMax;
  S.hotfixUsado = false;
  S.cur = null; S.pending = null;
  S.log = `<b>${esc(boss().nome)}</b> bloqueia o caminho. Escolha uma carta.`;
  while (S.hand.length < HAND && draw()) { /* compra */ }
  S.screen = "battle";
  render();
}
/* S.seen guarda toda pergunta que já entrou na mão (inclusive as que estão nela agora),
 * então "não vista" basta para nunca repetir uma pergunta na jornada. */
const naoVista = (q) => !S.seen.includes(q.id);
/* compra uma pergunta nunca vista na jornada; se o nível acabar, usa um nível vizinho */
function freshId(filter) {
  const pool = Q.filter((q) => naoVista(q) && filter(q));
  return pool.length ? pick(pool).id : null;
}
/* dentro do nível as perguntas de cada área vêm da mais fácil para a mais difícil:
 * sorteia entre as duas primeiras ainda não vistas, na ordem do banco.
 * Q_POR_GRUPO (js/dados-jogo.js) já separa as perguntas por nível e área. */
function proximaDaArea(dom, nivel) {
  const proximas = [];
  for (const q of Q_POR_GRUPO[`${nivel}-${dom}`] || []) {
    if (naoVista(q)) proximas.push(q.id);
    if (proximas.length === 2) break;
  }
  return proximas.length ? pick(proximas) : null;
}
/* abre a pergunta da carta no espaço "slot" da mão (o relógio só existe do Pleno em diante) */
function abrirPergunta(slot, id) {
  const t = lvl().tempo;
  S.cur = { slot, id, order: ordemAlternativas(4), elim: [], chosen: null, deadline: t ? Date.now() + t * 1000 : 0 };
  fx.modal = true;
  render();
}
function sorteiaArea() {
  if (!S.saco || !S.saco.length)
    S.saco = shuffle([...Array(SACO_CAMINHO).fill(S.cls), ...Object.keys(DOM).filter((d) => d !== S.cls)]);
  return S.saco.pop();
}
function draw() {
  let id = null;
  for (const dom of [sorteiaArea(), S.cls, ...Object.keys(DOM)]) { id = proximaDaArea(dom, S.ch); if (id != null) break; }
  if (id == null) id = freshId((q) => Math.abs(q.lvl - S.ch) === 1) ?? freshId(() => true);
  if (id == null) return false;
  S.hand.push(id);
  S.seen.push(id);
  fx.cards.add(id);
  return true;
}
function play(i) {
  if (busy || S.cur || S.hand[i] == null) return;
  abrirPergunta(i, S.hand[i]);
}
function answer(k) {
  const c = S.cur;
  if (!c || c.chosen != null || (k >= 0 && c.elim.includes(k))) return;
  c.chosen = k;
  const q = Q[c.id];
  c.ok = k >= 0 && c.order[k] === 0;
  S.stats[q.dom][1]++;
  if (c.ok) {
    c.dmg = dmgFor(q);
    S.stats[q.dom][0]++;
    S.xp += c.dmg * 10; S.score += c.dmg * 10;
  } else {
    S.missed.push({ id: q.id, picked: k >= 0 ? c.order[k] : -1 });
  }
  render();
}
async function next() {
  const c = S.cur;
  if (busy || !c || c.chosen == null) return;
  const q = Q[c.id];
  S.cur = null;
  S.pending = { kind: c.ok ? "hit" : "miss", slot: c.slot, dom: q.dom, dmg: c.ok ? c.dmg : 0, crit: c.ok && q.dom === boss().fraco, shield: !c.ok && S.inv.rollback > 0 };
  await animateAndResolve();
}
async function useHotfix() {
  if (busy || S.cur || !hotfixNivel() || S.hotfixUsado) return;
  S.hotfixUsado = true;
  const dano = hotfixDano();
  S.xp += dano * 5; S.score += dano * 5;
  S.pending = { kind: "hit", slot: null, dom: "hotfix", dmg: dano, crit: false, hotfix: true };
  await animateAndResolve();
}
async function animateAndResolve() {
  busy = true;
  render();
  try { await (S.pending.kind === "hit" ? animHit(S.pending) : animMiss(S.pending)); } catch (e) { /* animação é opcional */ }
  resolvePending();
  busy = false;
  render();
}
function resolvePending() {
  const p = S.pending;
  if (!p) return;
  const nomeAtk = p.slot != null ? nomeCarta(Q[S.hand[p.slot]].dom) : "Hotfix em Produção";
  if (p.kind === "hit") {
    S.bossHp = Math.max(0, S.bossHp - p.dmg);
    S.log = `<b>${esc(nomeAtk)}</b> causou ${p.dmg} de dano${p.crit ? " (fraqueza!)" : ""}.`;
  } else if (p.shield) {
    S.inv.rollback--;
    S.log = `O <b>Rollback</b> desfez o golpe de ${esc(boss().nome)}. Nenhum uptime perdido.`;
  } else {
    const antes = S.hp;
    S.hp = Math.max(0, S.hp - lvl().dano);
    S.perdido = (S.perdido || 0) + (antes - S.hp);
    S.log = `<b>${esc(nomeAtk)}</b> falhou. ${esc(boss().nome)} derrubou ${lvl().dano} de uptime.`;
  }
  if (p.slot != null) { S.hand.splice(p.slot, 1); draw(); }
  S.pending = null;
  if (S.bossHp <= 0) {
    S.cleared = S.ch;
    const ganho = lvl().bonus + S.hp * 20;
    S.lastReward = { bonus: lvl().bonus, uptime: S.hp * 20 };
    S.xp += ganho; S.score += ganho;
    S.screen = S.ch === NIVEIS.length - 1 ? "end" : "clear";
  } else if (S.hp <= 0) {
    S.screen = "end";
  } else if (!S.hand.length) {
    S.screen = "end";
  }
}
function useSO() {
  const c = S.cur;
  if (!c || c.chosen != null || !S.inv.so || c.elim.length) return;
  S.inv.so--;
  c.elim = shuffle([0, 1, 2, 3].filter((k) => c.order[k] !== 0)).slice(0, 2);
  render();
}
function usePato() {
  const c = S.cur;
  if (!c || c.chosen != null || !S.inv.pato) return;
  const dom = Q[c.id].dom;
  const id = proximaDaArea(dom, S.ch) ?? freshId((q) => q.lvl === S.ch);
  if (id == null) return;
  S.inv.pato--;
  S.seen.push(id);
  S.hand[c.slot] = id;
  abrirPergunta(c.slot, id);
}
function buy(id) {
  const it = SHOP.find((s) => s.id === id);
  if (!it || !canBuy(it)) return;
  S.xp -= price(it);
  S.buys[id] = (S.buys[id] || 0) + 1;
  it.compra();
  toast = id === "hotfix" ? `Hotfix agora no nível ${hotfixNivel()}: ${hotfixDano()} de dano, uma vez por chefe.` : `Compra feita: ${it.nome}.`;
  render();
}
function canBuy(it) {
  if (S.xp < price(it)) return false;
  if (it.max && (S.buys[it.id] || 0) >= it.max) return false;
  if (it.pode && !it.pode()) return false;
  return true;
}
function promote() {
  S.ch++;
  S.screen = "intro";
  render();
}
