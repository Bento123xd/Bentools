/* =====================================================================
 * AVISO DE ATUALIZAÇÃO (só no app instalado)
 * ---------------------------------------------------------------------
 * Mostra o aviso "Nova versão disponível" no canto da tela e repassa os botões
 * Atualizar agora / Depois para o app.
 *
 * Ligações: o download e a instalação acontecem em desktop/main.js; a ponte entre
 * a página e o app é window.masmorraDesktop.atualizacao, criada em desktop/preload.js.
 * Na versão web UPD é falso e nada aqui roda.
 * ===================================================================== */
"use strict";

const UPD = IS_DESKTOP && window.masmorraDesktop.atualizacao;
const $upd = document.getElementById("upd");
function vUpd(e) {
  const v = esc(e.versao || ""), pag = `<a href="${esc(e.pagina || RELEASES)}" target="_blank" rel="noopener">O que mudou</a>`;
  const emJogo = S.screen === "battle" || S.screen === "mat-ring";
  switch (e.fase) {
    case "disponivel": return `<b>Nova versão ${v} disponível</b>
      <p>Você está na ${esc(e.atual)}. A atualização é baixada e instalada sozinha, e o jogo reabre já atualizado.${emJogo ? " A partida em andamento será encerrada." : ""}</p>
      <div class="row"><button class="btn small" data-upd="instalar">Atualizar agora</button><button class="btn ghost small" data-upd="adiar">Depois</button>${pag}</div>`;
    case "baixando": return `<b>Baixando a versão ${v}…</b>
      <div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${e.pct || 0}"><span style="width:${e.pct || 0}%"></span></div><p>${e.pct || 0}%</p>`;
    case "instalando": return `<b>Instalando a versão ${v}…</b>
      <p>${e.senha ? "Digite a sua senha na janela do sistema para autorizar a instalação. O jogo reabre sozinho em seguida." : "O jogo vai fechar e reabrir sozinho já atualizado."}</p>`;
    case "erro": return `<b>Não foi possível atualizar</b>
      <p>Motivo: ${esc(e.erro || "erro desconhecido")}. Suas contas e recordes não foram afetados.</p>
      <div class="row"><button class="btn small" data-upd="instalar">Tentar de novo</button><button class="btn ghost small" data-upd="adiar">Fechar</button>${pag}</div>`;
    default: return "";
  }
}
function mostrarUpd(e) {
  const html = e && vUpd(e);
  $upd.hidden = !html;
  $upd.classList.toggle("erro", !!e && e.fase === "erro");
  if (html) $upd.innerHTML = html;
}
if (UPD) {
  UPD.aoMudar(mostrarUpd);
  UPD.estado().then(mostrarUpd);
  $upd.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-upd]");
    if (!b || b.disabled) return;
    b.disabled = true;
    UPD[b.dataset.upd]().then(mostrarUpd);
  });
}
