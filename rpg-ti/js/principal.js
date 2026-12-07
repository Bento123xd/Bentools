/* =====================================================================
 * RENDER, CONTROLES E INÍCIO
 * ---------------------------------------------------------------------
 * Último script carregado: desenha a tela atual (render), trata cliques, teclas e
 * envios de formulário, roda o relógio das perguntas e inicia o jogo (start).
 *
 * Ligações: render() escolhe a tela pelo nome em S.screen e chama a função de
 * js/telas.js ou js/ringue-telas.js; os botões têm data-act="...", e cada ação
 * chama uma função de js/regras.js, js/conta.js ou js/ringue-regras.js.
 * ===================================================================== */
"use strict";

/* nome da tela (S.screen) → função que devolve o HTML dela */
const TELAS = {
  login: vLogin, start: vStart, intro: vIntro, battle: vBattle, clear: vClear, shop: vShop, end: vEnd, /* js/telas.js */
  "mat-home": vMatHome, "mat-intro": vMatIntro, "mat-ring": vMatRing, "mat-end": vMatEnd             /* js/ringue-telas.js */
};
/* redesenha a página inteira a partir do estado S. Chamada depois de toda mudança de estado. */
function render() {
  if (!USER && S.screen !== "login") S = { screen: "login" };
  const prevScreen = $app.dataset.screen;
  $app.innerHTML = (TELAS[S.screen] || vStart)();
  $app.dataset.screen = S.screen;
  $modal.innerHTML = S.screen === "battle" && S.cur ? vQuestion() : "";
  drawSprites($app);
  fx = { cards: new Set(), modal: false };
  if (S.screen !== "shop") toast = "";
  if (prevScreen !== S.screen) window.scrollTo(0, 0);
  const focus = $modal.querySelector("#nextBtn") || $modal.querySelector(".opt:not(:disabled)");
  if (focus) focus.focus({ preventScroll: true });
  if (S.screen === "login" && !authUI.busy) {
    const u = $app.querySelector("#f-user"), pw = $app.querySelector("#f-pass");
    (u && !u.value ? u : pw)?.focus({ preventScroll: true });
  }
  if (S.screen === "end" && !S.saved) saveGame();
  if (S.screen === "mat-ring" && S.m.cur) {
    const c = S.m.cur;
    const alvo = c.done ? $app.querySelector("#matNext:not(:disabled)")
      : $app.querySelector(c.err && c.errAt != null ? `#matForm input[name="r${c.errAt}"]` : "#matForm input") || $app.querySelector(".mat-q .opt");
    if (alvo) alvo.focus({ preventScroll: true });
    fx.modal = false;
  }
}

/* relógio das perguntas: a cada 0,2 s atualiza a barra e o número da pergunta aberta.
 * Quando não há pergunta com tempo (Júnior, ringue, telas), sai na primeira linha. */
setInterval(() => {
  const c = S.cur;
  if (S.screen !== "battle" || !c || c.chosen != null || !c.deadline) return;
  const rem = timeLeft(c);
  const bar = document.querySelector("#tbar"), num = document.querySelector("#tnum");
  if (bar) { bar.firstElementChild.style.width = (rem / (lvl().tempo * 1000)) * 100 + "%"; bar.classList.toggle("low", rem < 10000); }
  if (num) num.textContent = Math.ceil(rem / 1000);
  if (rem <= 0) answer(-1);
}, 200);

/* troca de tela na hora e, quando os dados da nuvem chegarem, redesenha se o jogador ainda estiver nela */
function irPara(screen, carregar) {
  S = { screen };
  render();
  carregar().then(() => { if (S.screen === screen) render(); });
}

/* cliques: todo botão do jogo tem data-act="ação" (e data-v="valor", quando precisa).
 * Um único ouvinte na página trata todos, inclusive os botões criados depois (delegação). */
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  if (!t || t.disabled) return;
  const v = t.dataset.v;
  switch (t.dataset.act) {
    /* jogo principal (js/regras.js) */
    case "cls": newGame(v); break;
    case "enter": enterChapter(); break;
    case "play": play(+v); break;
    case "ans": answer(+v); break;
    case "next": next(); break;
    case "so": useSO(); break;
    case "pato": usePato(); break;
    case "hotfix": useHotfix(); break;
    case "shop": S.screen = "shop"; render(); break;
    case "buy": buy(v); break;
    case "promote": promote(); break;
    case "again": newGame(S.cls); break;
    case "home": irPara("start", refreshRanking); break;
    case "logout": logout(); break;
    /* evento semanal (js/ringue-regras.js) */
    case "mat-home": irPara("mat-home", evCarregar); break;
    case "mat-go": S = { screen: "mat-intro", lvl: +v }; render(); break;
    case "mat-start": matComecar(+v); break;
    case "mat-cont": matContinuar(); break;
    case "mat-mc": matResponder(+v); break;
    case "mat-next": matProxima(); break;
    case "mat-key": matTecla(v); break;
    /* abas Entrar / Criar conta do login */
    case "tab": {
      const u = $app.querySelector("#f-user");
      if (u) authUI.name = u.value;
      authUI.tab = v; authUI.error = ""; render(); break;
    }
  }
});

/* formulários: login/cadastro (js/conta.js) e resposta digitada do ringue (js/ringue-regras.js) */
document.addEventListener("submit", (e) => {
  if (e.target.id === "authForm") { e.preventDefault(); submitAuth(e.target); }
  if (e.target.id === "matForm") { e.preventDefault(); matResponder([...e.target.querySelectorAll("input")].map((x) => x.value)); }
});

/* tecla → alternativa: A, B, C, D ou 1, 2, 3, 4 viram 0 a 3 (−1 se não for nenhuma) */
const alternativaDaTecla = (k) => { const i = "abcd".indexOf(k); return i >= 0 ? i : "1234".indexOf(k); };

/* teclado: na batalha, 1–3 jogam uma carta; na pergunta, A–D (ou 1–4) respondem e Enter segue */
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || busy || S.screen === "login") return;
  const k = e.key.toLowerCase();
  if (S.screen === "mat-ring") {
    const c = S.m.cur;
    if (c && !c.done && MQ[c.id].o && !e.target.matches("input")) {
      const idx = alternativaDaTecla(k);
      if (idx >= 0) { e.preventDefault(); matResponder(idx); }
    }
    return;
  }
  if (S.screen === "battle" && S.cur) {
    if (S.cur.chosen == null) {
      const idx = alternativaDaTecla(k);
      if (idx >= 0) { e.preventDefault(); answer(idx); }
    } else if (k === "enter" || k === " ") { e.preventDefault(); next(); }
  } else if (S.screen === "battle") {
    const idx = "123".indexOf(k);
    if (idx >= 0) { e.preventDefault(); play(idx); }
  }
});

/* ================= início =================
 * start() confere se há sessão salva na nuvem (Auth.current, js/nuvem.js) e abre a tela
 * de login ou a inicial. O "data.state" só existe quando a página roda dentro do
 * visualizador do Claude (window.claude.hot), que guarda a partida ao recarregar. */
async function start(data) {
  try { USER = (await Auth.current()).user || null; } catch (e) { USER = null; }
  if (USER) await refreshRanking();
  if (USER && data && data.state && data.state.screen && data.state.screen !== "login") {
    S = data.state;
    if (S.pending) resolvePending();
    if (S.cur && S.cur.deadline && S.cur.chosen == null) S.cur.deadline = Date.now() + lvl().tempo * 1000;
  } else {
    S = { screen: USER ? "start" : "login" };
  }
  render();
}
try { window.claude?.hot?.snapshot?.(() => ({ state: S })); } catch (e) { /* fora do viewer */ }
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
