/* =====================================================================
 * VERIFICAÇÃO DAS PERGUNTAS E DA VERSÃO
 * ---------------------------------------------------------------------
 * Confere se os arquivos de perguntas/ seguem o formato descrito no topo de
 * cada um, para que um erro de digitação não quebre o jogo publicado.
 * Roda sozinho (`npm run verificar`), dentro da montagem (ferramentas/montar.js,
 * que não publica nada se houver problema) e nos testes (testes/perguntas.test.js).
 *
 * Também confere se VERSAO (js/config.js) é igual à versão de package.json,
 * que é a usada no nome dos instaladores e na tag da release.
 * ===================================================================== */
"use strict";

const path = require("path");
const { RAIZ, carregarJogo } = require("./fontes");

const AREAS = ["front", "js", "back"];
const POR_NIVEL_E_AREA = 12;

function verificar() {
  const problemas = [];
  const erro = (onde, msg) => problemas.push(`${onde}: ${msg}`);
  const ler = carregarJogo();
  const texto = (x) => typeof x === "string" && x.trim().length > 0;

  /* ---------- jogo principal: perguntas/masmorra.js ---------- */
  const P = ler("PERGUNTAS_MASMORRA"), NIVEIS = ler("NIVEIS");
  const contagem = {}, enunciados = new Set();
  P.forEach((r, i) => {
    const onde = `perguntas/masmorra.js, pergunta ${i + 1}`;
    if (!Array.isArray(r) || r.length !== 5) return erro(onde, "cada pergunta precisa de 5 partes: [nível, área, pergunta, alternativas, explicação]");
    const [lvl, dom, q, opts, exp] = r;
    if (!Number.isInteger(lvl) || lvl < 0 || lvl >= NIVEIS.length) erro(onde, `nível ${lvl} não existe (use 0 a ${NIVEIS.length - 1})`);
    if (!AREAS.includes(dom)) erro(onde, `área "${dom}" não existe (use ${AREAS.join(", ")})`);
    if (!texto(q)) erro(onde, "pergunta vazia");
    else if (enunciados.has(q)) erro(onde, "pergunta repetida"); else enunciados.add(q);
    if (!Array.isArray(opts) || opts.length !== 4 || !opts.every(texto)) erro(onde, "precisa de exatamente 4 alternativas preenchidas");
    else if (new Set(opts).size !== 4) erro(onde, "há alternativas repetidas");
    if (!texto(exp)) erro(onde, "explicação vazia");
    const k = `${lvl}-${dom}`; contagem[k] = (contagem[k] || 0) + 1;
  });
  NIVEIS.forEach((n, lvl) => AREAS.forEach((dom) => {
    const qt = contagem[`${lvl}-${dom}`] || 0;
    if (qt !== POR_NIVEL_E_AREA) erro("perguntas/masmorra.js", `${n.nome} / ${dom}: ${qt} perguntas (o jogo espera ${POR_NIVEL_E_AREA})`);
  }));

  /* ---------- eventos semanais: perguntas/ringue-*.js ---------- */
  const matLer = ler("matLer");
  for (const ev of ler("EVENTOS")) {
    const arq = `ficha "${ev.id}"`;
    for (const campo of ["id", "ringue", "materia", "desc", "responder"]) if (!texto(ev[campo])) erro(arq, `campo ${campo} vazio`);
    if (!Array.isArray(ev.exemplos) || !ev.exemplos.length) erro(arq, "faltam os exemplos de resposta");
    if (!Array.isArray(ev.niveis) || !ev.niveis.length) { erro(arq, "nenhum nível"); continue; }
    ev.niveis.forEach((n, i) => {
      for (const campo of ["nome", "cor", "tema", "txt", "fonte"]) if (!texto(n[campo])) erro(arq, `nível ${i + 1}: campo ${campo} vazio`);
      if (!Array.isArray(n.resumo) || !n.resumo.length) erro(arq, `nível ${i + 1}: resumo vazio`);
      if (!ev.perguntas.some((q) => q.l === i)) erro(arq, `nível ${i + 1} sem perguntas`);
    });
    const vistos = new Set();
    ev.perguntas.forEach((q, i) => {
      const onde = `${arq}, pergunta ${i + 1}`;
      if (!Number.isInteger(q.l) || q.l < 0 || q.l >= ev.niveis.length) erro(onde, `nível l: ${q.l} não existe`);
      if (!texto(q.q)) erro(onde, "enunciado vazio");
      else if (vistos.has(q.q)) erro(onde, "enunciado repetido"); else vistos.add(q.q);
      if (!Array.isArray(q.s) || !q.s.length || !q.s.every(texto)) erro(onde, "falta a resolução passo a passo (s)");
      const tipos = ["o", "f", "t"].filter((t) => q[t] != null);
      if (tipos.length !== 1) return erro(onde, `precisa de exatamente um tipo de resposta (o, f ou t); tem: ${tipos.join(", ") || "nenhum"}`);
      if (q.o) {
        if (!Array.isArray(q.o) || q.o.length < 2 || !q.o.every(texto)) erro(onde, "alternativas (o) inválidas");
        else if (new Set(q.o).size !== q.o.length) erro(onde, "alternativas repetidas");
        if (!Array.isArray(q.ow) || q.ow.length !== (q.o || []).length || q.ow[0] !== null || !q.ow.slice(1).every(texto))
          erro(onde, "ow precisa ter null para a certa e um motivo para cada alternativa errada");
      }
      if (q.f) {
        if (!Array.isArray(q.f) || !q.f.length) erro(onde, "respostas (f) vazias");
        else q.f.forEach((v) => { if (!matLer(v)) erro(onde, `o leitor de respostas não entende "${v}"`); });
        if (q.lab && q.lab.length !== q.f.length) erro(onde, "lab precisa de um rótulo por resposta");
      }
      if (q.t && (!Array.isArray(q.t) || !q.t.length || !q.t.every(texto))) erro(onde, "nomes aceitos (t) vazios");
    });
  }

  /* ---------- versão ---------- */
  const versaoPacote = require(path.join(RAIZ, "package.json")).version;
  if (ler("VERSAO") !== versaoPacote) erro("js/config.js", `VERSAO é ${ler("VERSAO")}, mas package.json diz ${versaoPacote}: as duas precisam ser iguais`);

  return problemas;
}

module.exports = { verificar };

if (require.main === module) {
  const p = verificar();
  if (p.length) { console.error(`${p.length} problema(s) encontrado(s):\n- ${p.join("\n- ")}`); process.exit(1); }
  console.log("Perguntas e versão conferidas: nenhum problema.");
}
