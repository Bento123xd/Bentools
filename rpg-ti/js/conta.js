/* =====================================================================
 * CONTA DO JOGADOR NA TELA
 * ---------------------------------------------------------------------
 * Liga a tela de login e o fim de partida à nuvem: entrar, criar conta, sair,
 * salvar o resultado e atualizar o ranking.
 *
 * Ligações: chama Auth (js/nuvem.js); USER e RANKING são mostrados por js/telas.js;
 * refreshRanking também recarrega os recordes do evento (evCarregar, js/ringue-regras.js).
 * ===================================================================== */
"use strict";

let USER = null, RANKING = [];
/* estado do formulário de login: aba aberta, erro mostrado, nome digitado e "manter conectado" */
const authInicial = () => ({ tab: "login", error: "", busy: false, name: "", remember: true });
let authUI = authInicial();
async function refreshRanking() {
  try {
    const [r] = await Promise.all([Auth.ranking(), evCarregar()]);
    RANKING = r.ok ? r.ranking : [];
  } catch (e) { RANKING = []; }
}
async function submitAuth(form) {
  if (authUI.busy) return;
  const name = form.elements.user.value.trim();
  const password = form.elements.pass.value;
  const remember = form.elements.remember.checked;
  authUI.name = name; authUI.remember = remember;
  const reg = authUI.tab === "register";
  const erro = reg ? validarConta(name, password) : (!name || !password ? "Preencha usuário e senha." : null);
  if (erro) { authUI.error = erro; render(); return; }
  if (reg && password !== form.elements.pass2.value) { authUI.error = "As senhas não conferem."; render(); return; }
  authUI.busy = true; authUI.error = ""; render();
  let r;
  try { r = await (reg ? Auth.register({ name, password, remember }) : Auth.login({ name, password, remember })); }
  catch (e) { r = { ok: false, error: "Não foi possível acessar as contas agora." }; }
  authUI.busy = false;
  if (!r.ok) { authUI.error = r.error; render(); return; }
  USER = r.user;
  authUI = authInicial();
  await refreshRanking();
  S = { screen: "start" };
  render();
}
async function logout() {
  await Auth.logout();
  USER = null; EV_REC = {}; EV_RANK = [];
  authUI = authInicial();
  S = { screen: "login" };
  render();
}
async function saveGame() {
  S.saved = true;
  let r;
  try { r = await Auth.saveResult({ score: S.score, cleared: S.cleared, win: S.cleared === NIVEIS.length - 1, cls: S.cls }); }
  catch (e) { r = { ok: false, error: "Não foi possível salvar o resultado." }; }
  if (r.ok) { USER = r.user; S.newBest = r.newBest; S.saveError = ""; } else S.saveError = r.error;
  await refreshRanking();
  if (S.screen === "end" || S.screen === "start") render();
}
