/* =====================================================================
 * MONTAGEM DO ARQUIVO PUBLICADO (site/index.html)
 * ---------------------------------------------------------------------
 * Junta index.html + estilo/ + js/ + perguntas/ num único site/index.html, com o
 * CSS e os scripts embutidos, na mesma ordem da página. Esse arquivo único é:
 *   - o que a Vercel publica (vercel.json: buildCommand e outputDirectory);
 *   - o que o app instalado abre (desktop/main.js e "files" do package.json);
 *   - uma versão que funciona offline, abrindo direto no navegador.
 * Um arquivo só = uma requisição para carregar o jogo.
 *
 * Antes de montar, roda ferramentas/verificar.js: se alguma pergunta estiver
 * fora do formato, nada é gerado e a publicação falha (de propósito).
 *
 * Uso: npm run montar
 * ===================================================================== */
"use strict";

const fs = require("fs");
const path = require("path");
const { RAIZ, lerPagina } = require("./fontes");
const { verificar } = require("./verificar");

const problemas = verificar();
if (problemas.length) {
  console.error(`Montagem cancelada: ${problemas.length} problema(s).\n- ${problemas.join("\n- ")}`);
  process.exit(1);
}

const { html, estilos, scripts } = lerPagina();

/* Dentro de <script> e <style>, a sequência "</script" ou "</style" fecharia a tag antes
 * da hora. "<\/" é equivalente para o JavaScript e para o CSS, então é seguro trocar. */
const seguro = (texto, tag) => texto.split(`</${tag}`).join(`<\\/${tag}`);

/* Troca cada <link>/<script src> pelo conteúdo. Usa split/join (e não replace) porque
 * o texto das perguntas tem "$", que o replace interpretaria como padrão especial. */
let saida = html;
for (const e of estilos) saida = saida.split(e.tag).join(`<style>/* ${e.arquivo} */\n${seguro(e.texto, "style")}</style>`);
for (const s of scripts) saida = saida.split(s.tag).join(`<script>/* ${s.arquivo} */\n${seguro(s.texto, "script")}</script>`);

/* o comentário grande do topo explica o código-fonte; no arquivo gerado, só um aviso */
const ini = saida.indexOf("<!--"), fim = saida.indexOf("-->", ini);
if (ini >= 0 && ini < saida.indexOf("<html")) {
  saida = saida.slice(0, ini) + "<!-- Arquivo gerado por ferramentas/montar.js a partir de rpg-ti/index.html. Não edite aqui: edite estilo/, js/ e perguntas/. -->" + saida.slice(fim + 3);
}

const destino = path.join(RAIZ, "site", "index.html");
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, saida);
console.log(`site/index.html montado: ${estilos.length} estilo(s), ${scripts.length} scripts, ${(Buffer.byteLength(saida) / 1024).toFixed(0)} KB.`);
