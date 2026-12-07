/* =====================================================================
 * DADOS DO JOGO PRINCIPAL
 * ---------------------------------------------------------------------
 * Áreas, classes, níveis/chefes, Hotfix e loja. As perguntas ficam separadas em
 * perguntas/masmorra.js; aqui elas viram a lista Q usada pelas regras e telas.
 *
 * Ligações:
 *   perguntas/masmorra.js → PERGUNTAS_MASMORRA → Q (abaixo)
 *   js/regras.js          → usa NIVEIS, Q, SHOP e o estado S para jogar
 *   js/telas.js           → mostra CLASSES, NIVEIS e SHOP
 * As funções que leem S (hotfixNivel, vidaChefe, SHOP.compra) só rodam durante a
 * partida, quando js/regras.js já criou S.
 * ===================================================================== */
"use strict";

/* ================= dados ================= */
const DOM = {
  front: { nome: "Front-end",  desc: "HTML5 semântico, tags, formulários, CSS, layout, acessibilidade, SEO e performance." },
  js:    { nome: "JavaScript", desc: "Lógica de programação, algoritmos, DOM, eventos, arrays e código assíncrono." },
  back:  { nome: "Back-end",   desc: "PHP e Java no servidor: formulários, sessões, banco de dados, segurança e orientação a objetos." }
};

/* caminho: a classe escolhida define a área da maioria das cartas.
 * As áreas saem de um "saco" de 5 fichas embaralhadas: 3 da classe e 1 de cada
 * outra área. Assim, a cada 5 cartas compradas, 3 são do caminho (60%). */
const SACO_CAMINHO = 3;
const PESO_CAMINHO = SACO_CAMINHO / (SACO_CAMINHO + 2);
const nomeCarta = (dom) => `Desafio de ${DOM[dom].nome}`;

const CLASSES = [
  { id: "front", nome: "Guarda das Tags",       txt: "Ergue páginas sólidas: HTML5 semântico, CSS, acessibilidade e SEO." },
  { id: "js",    nome: "Arcanista do Script",   txt: "Dá vida às páginas: lógica, algoritmos, DOM e eventos em JavaScript." },
  { id: "back",  nome: "Sentinela do Servidor", txt: "Protege o que roda no servidor: PHP, Java, sessões, banco de dados e segurança." }
];

const NIVEIS = [
  { nome: "Júnior", tempo: 0, dano: 1, bonus: 100, boss: { nome: "Bug do Ponto-e-Vírgula", fala: "Na sua máquina compila? Na de produção, não.", hp: 8, fraco: "js",
    cores: { a: "#7fb069", b: "#c2e0a4", r: "#e65a66", w: "#f4f1e8" },
    px: ["..k......k..","...k....k...","....kkkk....","...kaaaak...","..kawwwwak..",".kkarwwrakk.","k.kaaaaaak.k","..kabaabak..",".kkaabbaakk.","k.kaaaaaak.k","...kaaaak...","....kkkk...."] } },
  { nome: "Pleno", tempo: 45, dano: 1, bonus: 150, boss: { nome: "Servidor Zumbi", fala: "Roda PHP 5 desde 2009. Ninguém ousa me atualizar.", hp: 11, fraco: "back",
    cores: { a: "#6d7b8f", b: "#a6b3c4", r: "#e65a66", w: "#f4f1e8", g: "#6fcb8f" },
    px: [".kkkkkkkkkk.",".kaaaaaaaak.",".kabbbbbbak.",".kaaaaaaaak.",".kawrkkwrak.",".kaaaaaaaak.",".kakwkwkwak.",".kaaaaaaaak.",".kagagaaaak.",".kaaaaaaaak.",".kkkkkkkkkk.","..kk....kk.."] } },
  { nome: "Sênior", tempo: 35, dano: 1, bonus: 200, boss: { nome: "Hidra do CSS", fala: "Corte um !important e nascem dois. É sempre o CSS.", hp: 14, fraco: "front",
    cores: { a: "#5ab6c8", b: "#a9e1ea", r: "#e65a66", w: "#f4f1e8" },
    px: [".kk..kk..kk.","kark.kar.kar","kaak.kaak.ka",".kak..kak.ka","..ka..ka.ka.","..kak.kakak.","...kakaaak..","...kaaaaak..","..kaabbbaak.","..kaaaaaaak.","...kaaaaak..","....kk.kk..."] } },
  { nome: "Tech Lead", tempo: 30, dano: 2, bonus: 0, boss: { nome: "Dragão do Débito Técnico", fala: "Fui escrito em 2009 só pra resolver por enquanto.", hp: 20, fraco: null,
    cores: { a: "#c0563f", b: "#e6b648", r: "#f4f1e8", w: "#f4f1e8" },
    px: ["k........k..","kk......kk..",".kaa..aak...","..kaaaak....","..karrak....",".kaaaaaaak..","kaabaaabaak.","kab.kaak.bak","k...kaak...k","....kaak....","...kaaaak...","...kk..kk..."] } }
];

/* cada linha de perguntas/masmorra.js vira um objeto; o id é a posição na lista */
const Q = PERGUNTAS_MASMORRA.map((r, id) => ({ id, lvl: r[0], dom: r[1], q: r[2], opts: r[3], exp: r[4] }));
/* as mesmas perguntas agrupadas por "nível-área" (ex.: "2-js"), na ordem do banco,
 * para a compra de cartas (proximaDaArea, js/regras.js) não percorrer a lista toda */
const Q_POR_GRUPO = {};
for (const q of Q) (Q_POR_GRUPO[`${q.lvl}-${q.dom}`] ||= []).push(q);

/* Hotfix: uma carta só, comprada e melhorada na loja (100, 200 e 300 XP; nível máximo 3).
 * Causa 2 de dano por nível e pode ser usada uma vez por chefe. O nível é S.buys.hotfix. */
const HOTFIX_MAX = 3, HOTFIX_DANO_POR_NIVEL = 2;
const hotfixNivel = () => (S.buys && S.buys.hotfix) || 0;
const hotfixDano = () => hotfixNivel() * HOTFIX_DANO_POR_NIVEL;
/* O chefe final não tem vida fixa: o débito técnico cresce com cada uptime perdido antes dele.
 * (De propósito, isso não aparece nas regras: o jogador descobre na luta.) */
const vidaChefe = (ch) => ch === NIVEIS.length - 1 ? NIVEIS[ch].boss.hp + (S.perdido || 0) : NIVEIS[ch].boss.hp;

/* loja */
const SHOP = [
  { id: "cafe",     k: "rec", tipo: "Recuperação",      nome: "Café Expresso",       txt: "Recupera 1 ponto de uptime.", preco: 40,
    pode: () => S.hp < S.maxHp, compra: () => { S.hp++; } },
  { id: "restart",  k: "rec", tipo: "Recuperação",      nome: "Restart Completo",    txt: "Recupera todo o uptime.", preco: 110,
    pode: () => S.hp < S.maxHp, compra: () => { S.hp = S.maxHp; } },
  { id: "so",       k: "sup", tipo: "Carta de suporte", nome: "Stack Overflow",      txt: "Durante uma pergunta, elimina 2 alternativas erradas.", preco: 50,
    inv: "so", compra: () => { S.inv.so++; } },
  { id: "pato",     k: "sup", tipo: "Carta de suporte", nome: "Pato de Borracha",    txt: "Troca a pergunta atual por outra da mesma área, sem penalidade.", preco: 60,
    inv: "pato", compra: () => { S.inv.pato++; } },
  { id: "rollback", k: "sup", tipo: "Carta de suporte", nome: "Rollback",            txt: "Fica ativa e anula o dano do próximo erro.", preco: 80,
    inv: "rollback", compra: () => { S.inv.rollback++; } },
  { id: "hotfix",   k: "atk", tipo: "Carta de ataque",  nome: "Hotfix em Produção",  txt: "Uma carta fixa: 2 de dano direto no chefe, sem pergunta, uma vez por chefe. Cada melhoria soma +2 de dano (até o nível 3).", preco: 100, passo: 100, max: HOTFIX_MAX,
    compra: () => { /* o nível é o número de compras (S.buys.hotfix) */ } },
  { id: "cert-front", k: "up", dom: "front", tipo: "Melhoria", nome: "Certificação de Front-end",  txt: "+1 de dano permanente nos Desafios de Front-end.", preco: 140, passo: 70,
    compra: () => { S.cert.front++; } },
  { id: "cert-js",    k: "up", dom: "js",    tipo: "Melhoria", nome: "Certificação de JavaScript", txt: "+1 de dano permanente nos Desafios de JavaScript.", preco: 140, passo: 70,
    compra: () => { S.cert.js++; } },
  { id: "cert-back",  k: "up", dom: "back",  tipo: "Melhoria", nome: "Certificação de Back-end",   txt: "+1 de dano permanente nos Desafios de Back-end.", preco: 140, passo: 70,
    compra: () => { S.cert.back++; } },
  { id: "rack",     k: "up", tipo: "Melhoria", nome: "Servidor Redundante", txt: "+1 de uptime máximo e recupera 1 ponto.", preco: 160, passo: 80, max: 2,
    compra: () => { S.maxHp++; S.hp++; } }
];
