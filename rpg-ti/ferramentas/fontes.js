/* =====================================================================
 * LEITURA DOS ARQUIVOS DO JOGO (usada pelas ferramentas e pelos testes)
 * ---------------------------------------------------------------------
 * index.html é a fonte da verdade sobre QUAIS arquivos compõem o jogo e EM QUE
 * ORDEM eles carregam. Este módulo lê essa lista de lá, para que a montagem
 * (ferramentas/montar.js), a verificação (ferramentas/verificar.js) e os testes
 * (testes/) nunca fiquem com uma lista diferente da página.
 *
 *   lerPagina()        → { html, estilos: [{ tag, arquivo, texto }], scripts: [...] }
 *   carregarJogo(ate)  → roda os scripts no Node (sem navegador) até o arquivo "ate"
 *                         e devolve uma função para ler as constantes criadas por eles.
 * ===================================================================== */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RAIZ = path.join(__dirname, "..");

/* só arquivos locais: as fontes do Google (https://...) continuam como link */
const RE_ESTILO = /<link rel="stylesheet" href="(?!https?:)([^"]+)">/g;
const RE_SCRIPT = /<script src="(?!https?:)([^"]+)"><\/script>/g;

function lerPagina() {
  const html = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
  const ler = (re) => [...html.matchAll(re)].map((m) => ({
    tag: m[0], arquivo: m[1], texto: fs.readFileSync(path.join(RAIZ, m[1]), "utf8")
  }));
  return { html, estilos: ler(RE_ESTILO), scripts: ler(RE_SCRIPT) };
}

/* Um navegador de mentira, só com o que os scripts usam ao carregar.
 * As funções que mexem na tela só rodam em cliques, e os testes não clicam. */
function navegadorFalso() {
  const elemento = () => ({ addEventListener() {}, querySelector: () => null, dataset: {}, classList: { toggle() {} } });
  return {
    window: {},
    document: { getElementById: elemento, addEventListener() {}, querySelector: () => null },
    console, crypto: globalThis.crypto, TextEncoder, setInterval: () => 0, setTimeout, clearTimeout
  };
}

function carregarJogo(ate = "js/ringue-regras.js") {
  const { scripts } = lerPagina();
  const fim = scripts.findIndex((s) => s.arquivo === ate);
  if (fim < 0) throw new Error(`${ate} não está na lista de scripts de index.html`);
  const ctx = vm.createContext(navegadorFalso());
  /* cada arquivo roda como um <script> separado, no mesmo contexto: as constantes de
   * um ficam visíveis para os seguintes, exatamente como na página */
  for (const s of scripts.slice(0, fim + 1)) vm.runInContext(s.texto, ctx, { filename: s.arquivo });
  return (expressao) => vm.runInContext(expressao, ctx);
}

module.exports = { RAIZ, lerPagina, carregarJogo };
