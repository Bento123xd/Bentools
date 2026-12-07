/* =====================================================================
 * TESTES AUTOMÁTICOS (rodam com `npm test`, sem navegador e sem internet)
 * ---------------------------------------------------------------------
 * Carregam os mesmos arquivos da página (lista lida de index.html por
 * ferramentas/fontes.js) e conferem as regras que não dependem da tela:
 * formato das perguntas, sorteio das alternativas, compra de cartas por
 * caminho, rodízio do evento semanal e o leitor de respostas do ringue.
 * O workflow .github/workflows/rpg-ti-desktop.yml roda estes testes antes de
 * gerar os instaladores, e .github/workflows/rpg-ti-testes.yml a cada push.
 * ===================================================================== */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { carregarJogo, lerPagina } = require("../ferramentas/fontes");
const { verificar } = require("../ferramentas/verificar");

const ler = carregarJogo();

test("as perguntas seguem o formato e a versão bate com o package.json", () => {
  assert.deepEqual(verificar(), []);
});

test("index.html carrega todos os arquivos de js/ e perguntas/", () => {
  const fs = require("fs"), path = require("path");
  const raiz = path.join(__dirname, "..");
  const usados = new Set(lerPagina().scripts.map((s) => s.arquivo));
  for (const pasta of ["js", "perguntas"])
    for (const f of fs.readdirSync(path.join(raiz, pasta)).filter((f) => f.endsWith(".js")))
      assert.ok(usados.has(`${pasta}/${f}`), `${pasta}/${f} existe mas não é carregado por index.html`);
});

test("a resposta certa cai uma vez em cada letra a cada 4 perguntas", () => {
  const ordemAlternativas = ler("ordemAlternativas");
  for (let rodada = 0; rodada < 50; rodada++) {
    const posicoes = [];
    for (let i = 0; i < 4; i++) {
      const ordem = ordemAlternativas(4);
      assert.deepEqual([...ordem].sort(), [0, 1, 2, 3], "a ordem é uma permutação das 4 alternativas");
      posicoes.push(ordem.indexOf(0));
    }
    assert.deepEqual(posicoes.sort(), [0, 1, 2, 3]);
  }
});

test("Q_POR_GRUPO mantém a ordem de dificuldade do banco", () => {
  const Q = ler("Q"), grupos = ler("Q_POR_GRUPO");
  assert.equal(Object.values(grupos).reduce((n, g) => n + g.length, 0), Q.length);
  for (const [chave, g] of Object.entries(grupos)) {
    assert.ok(g.every((q) => `${q.lvl}-${q.dom}` === chave));
    assert.ok(g.every((q, i) => i === 0 || q.id > g[i - 1].id), `${chave} fora da ordem do banco`);
  }
});

test("a classe escolhida domina as cartas compradas e nenhuma pergunta se repete", () => {
  for (const cls of ["front", "js", "back"]) {
    /* simula uma jornada só com as regras de compra (sem tela) */
    ler(`S = { cls: "${cls}", ch: 0, seen: [], hand: [] }; fx = { cards: new Set() }; 0`);
    const contagem = { front: 0, js: 0, back: 0 };
    for (let ch = 0; ch < 4; ch++) {
      ler(`S.ch = ${ch}; S.hand = []; 0`);
      for (let i = 0; i < 20; i++) {
        assert.ok(ler("draw()"), "sempre há carta para comprar");
        contagem[ler("Q[S.hand[S.hand.length - 1]].dom")]++;
      }
    }
    const seen = ler("S.seen");
    assert.equal(new Set(seen).size, seen.length, "pergunta repetida na jornada");
    const total = contagem.front + contagem.js + contagem.back;
    assert.ok(contagem[cls] / total >= 0.5, `${cls}: só ${contagem[cls]} de ${total} cartas do caminho`);
  }
});

test("rodízio do evento: Botânica, Geometria, Polinômios, e a semana vira segunda 00:00 de Brasília", () => {
  const semana = (iso) => ler(`semanaDoEvento(Date.parse("${iso}"))`);
  assert.equal(semana("2026-11-30T03:00:00Z").id, "botanica");
  assert.equal(semana("2026-12-07T02:59:59Z").id, "botanica", "domingo 23:59 em Brasília ainda é a semana anterior");
  assert.equal(semana("2026-12-07T03:00:00Z").id, "geometria-espacial");
  assert.equal(semana("2026-12-14T12:00:00Z").id, "polinomios");
  assert.equal(semana("2026-12-21T12:00:00Z").id, "botanica");
  assert.equal(semana("2026-12-09T12:00:00Z").semana, "2026-12-07");
});

test("leitor de respostas do ringue: frações, raízes, π, complexos e nomes", () => {
  const confere = (f, v, extra = "") => ler(`matConfere({ f: ${JSON.stringify(f)}${extra} }, ${JSON.stringify(v)})`);
  assert.ok(confere(["5/2"], ["2.5"]));
  assert.ok(confere(["5/2"], ["2,5"]));
  assert.ok(confere(["6√3"], ["10.39"]));
  assert.ok(confere(["36π"], ["113.1"]));
  assert.ok(confere(["36π"], ["36pi cm³"]));
  assert.ok(confere(["3-i"], ["x = 3 − i"]));
  assert.ok(confere(["2", "-3"], ["-3", "2"], ", set: true"), "em set a ordem não importa");
  assert.ok(!confere(["2", "-3"], ["-3", "2"]), "sem set a ordem importa");
  assert.ok(!confere(["17"], ["18"]));
  assert.equal(ler(`matLer("abc")`), null);
  const nome = (t, v) => ler(`matTextoIgual({ t: ${JSON.stringify(t)} }, ${JSON.stringify(v)})`);
  assert.ok(nome(["prótalo"], "O Protalo"));
  assert.ok(nome(["soro"], "soros"));
  assert.ok(!nome(["soro"], "esporo"));
});

test("Hotfix: 100/200/300 XP, 2 de dano por nível, máximo 3; chefe final = 20 + uptime perdido", () => {
  const hotfix = ler(`SHOP.find((s) => s.id === "hotfix")`);
  ler(`S = { buys: {}, perdido: 0 }; 0`);
  const precos = [];
  for (let n = 0; n < 3; n++) { precos.push(ler(`price(SHOP.find((s) => s.id === "hotfix"))`)); ler(`S.buys.hotfix = ${n + 1}; 0`); }
  assert.deepEqual(precos, [100, 200, 300]);
  assert.equal(hotfix.max, 3);
  assert.equal(ler("hotfixDano()"), 6);
  ler(`S.perdido = 3; 0`);
  assert.equal(ler("vidaChefe(3)"), 23);
  assert.equal(ler("vidaChefe(0)"), ler("NIVEIS[0].boss.hp"));
});
