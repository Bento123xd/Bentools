/* =====================================================================
 * FUNÇÕES DE APOIO
 * ---------------------------------------------------------------------
 * Pequenas ferramentas usadas por todos os outros arquivos: sorteio, ordem das
 * alternativas, escape de HTML e espera. Não guardam estado do jogo.
 *
 * Ligações: $app e $modal são os elementos de index.html onde js/principal.js (render)
 * desenha as telas; ordemAlternativas é usada por js/regras.js e js/ringue-regras.js.
 * ===================================================================== */
"use strict";

/* áreas da página (index.html): a tela atual e a janela da pergunta */
const $app = document.getElementById("app");
const $modal = document.getElementById("modal");
/* verdadeiro quando o sistema pede menos animação (acessibilidade) */
const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* devolve uma cópia embaralhada (Fisher-Yates) */
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
/* Ordem das alternativas. A posição da certa sai de um "saco" com uma ficha por letra:
 * a cada 4 perguntas ela cai uma vez em A, B, C e D, em ordem embaralhada, e nenhuma
 * letra fica mais provável que as outras. order[k] = índice original da alternativa k. */
const sacosLetras = {};
function ordemAlternativas(n) {
  if (!sacosLetras[n] || !sacosLetras[n].length) sacosLetras[n] = shuffle([...Array(n).keys()]);
  const pos = sacosLetras[n].pop();
  const erradas = shuffle([...Array(n).keys()].slice(1));
  erradas.splice(pos, 0, 0);
  return erradas;
}
/* esc: escapa texto para entrar no HTML sem virar tag (contra XSS em nomes de jogadores).
 * rich: igual, mas mostra `trechos entre crases` como <code>. wait: pausa (para animações). */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rich = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
