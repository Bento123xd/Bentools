/* =====================================================================
 * TELAS DO JOGO PRINCIPAL
 * ---------------------------------------------------------------------
 * Cada função v<Nome>() devolve o HTML de uma tela a partir do estado S.
 * Elas só leem o estado; quem troca de tela é render() em js/principal.js, e
 * os cliques nos botões (data-act) são tratados também em js/principal.js.
 *
 * Ligações: dados de js/dados-jogo.js, conta de js/conta.js (USER, RANKING),
 * banner do evento de js/ringue-telas.js (vMatBanner) e versão de js/config.js.
 * ===================================================================== */
"use strict";

/* ---------- pedaços reaproveitados em várias telas ---------- */
const domChip = (d, txt) => `<span class="chip d-${d}">${txt || DOM[d].nome}</span>`;
const leds = (hp, max) => `<div class="leds" aria-label="Uptime ${hp} de ${max}">${Array.from({ length: max }, (_, i) => `<span class="led ${i < hp ? "on" : ""}"></span>`).join("")}</div>`;
const wallet = () => `<div class="wallet"><span><b>${S.xp}</b> XP para gastar</span><span>Pontuação ${S.score}</span></div>`;
const weakChip = (b) => b.fraco ? domChip(b.fraco, `Fraqueza: ${DOM[b.fraco].nome}`) : `<span class="chip">Sem fraqueza</span>`;

const nomeNivel = (c) => (c == null || c < 0) ? "Estagiário(a)" : NIVEIS[c].nome;
function vDownloads() {
  const base = `${RELEASES}/download/rpg-ti-v${VERSAO}`;
  return `
  <section class="downloads">
    <h2 style="font-size:24px">Jogue no computador</h2>
    <p class="muted">O app usa a mesma conta da versão web e se atualiza sozinho quando sai uma versão nova.</p>
    <div class="dl-grid">
      <a class="dl" href="${base}/masmorra-do-deploy_${VERSAO}_amd64.deb" target="_blank" rel="noopener">
        <span class="os">.deb</span>
        <span class="txt"><b>Linux: Debian, Ubuntu, Mint</b><p>64 bits. Instale com <code>sudo apt install ./masmorra-do-deploy_${VERSAO}_amd64.deb</code></p></span>
      </a>
      <a class="dl" href="${base}/Masmorra-do-Deploy-Setup-${VERSAO}.exe" target="_blank" rel="noopener">
        <span class="os">.exe</span>
        <span class="txt"><b>Windows 10 e 11</b><p>Instalador de 64 bits. O app não tem assinatura digital: se o Windows avisar, clique em “Mais informações” e depois em “Executar assim mesmo”.</p></span>
      </a>
    </div>
    <p class="note">Todas as versões: <a class="link" href="${RELEASES}" target="_blank" rel="noopener">github.com/Bento123xd/Bentools/releases</a></p>
  </section>`;
}

function vLogin() {
  const reg = authUI.tab === "register";
  return `
  <section class="auth">
    <div class="title">
      <span class="eyebrow">Um RPG de cartas para quem programa para a web</span>
      <h1>Masmorra do <span>Deploy</span></h1>
      <p class="lead">Suba de Júnior a Tech Lead respondendo perguntas de Front-end, JavaScript e Back-end. Entre na sua conta para guardar recordes, vitórias e o histórico das partidas.</p>
      <p class="note">Sua conta fica na nuvem: entre com o mesmo usuário em qualquer navegador ou computador.</p>
    </div>
    <form class="panel form" id="authForm" novalidate>
      <div class="tabs" role="tablist" aria-label="Acesso">
        <button type="button" role="tab" aria-selected="${!reg}" data-act="tab" data-v="login">Entrar</button>
        <button type="button" role="tab" aria-selected="${reg}" data-act="tab" data-v="register">Criar conta</button>
      </div>
      <div class="field">
        <label for="f-user">Usuário</label>
        <input id="f-user" name="user" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" value="${esc(authUI.name)}">
        ${reg ? `<small>De 3 a 20 caracteres: letras, números, ponto, hífen ou sublinhado.</small>` : ""}
      </div>
      <div class="field">
        <label for="f-pass">Senha</label>
        <input id="f-pass" name="pass" type="password" autocomplete="${reg ? "new-password" : "current-password"}">
        ${reg ? `<small>Pelo menos 6 caracteres.</small>` : ""}
      </div>
      ${reg ? `<div class="field"><label for="f-pass2">Confirme a senha</label><input id="f-pass2" name="pass2" type="password" autocomplete="new-password"></div>` : ""}
      <label class="check"><input id="f-remember" name="remember" type="checkbox" ${authUI.remember ? "checked" : ""}> Manter conectado ${ONDE}</label>
      <p class="err" role="alert">${esc(authUI.error)}</p>
      <button class="btn" type="submit" ${authUI.busy ? "disabled" : ""}>${authUI.busy ? "Verificando…" : reg ? "Criar conta e jogar" : "Entrar"}</button>
      <p class="note">${reg ? "Já tem conta? Use a aba Entrar." : `Primeira vez? Use a aba Criar conta.`}</p>
    </form>
  </section>
  ${IS_DESKTOP ? "" : vDownloads()}`;
}

function vProfile() {
  const u = USER, ult = u.history && u.history[0];
  return `
  <section class="profile">
    <div class="panel">
      <div class="me"><div><span class="eyebrow">Jogando como</span><h3>${esc(u.name)}</h3></div><button class="btn ghost small" data-act="logout">Sair</button></div>
      <div class="kpis"><div><b>${u.best}</b><span>Recorde</span></div><div><b>${u.games}</b><span>Partidas</span></div><div><b>${u.wins}</b><span>Vitórias</span></div></div>
      <p class="note">${ult ? `Última partida: ${ult.score} pontos, nível ${nomeNivel(ult.cleared)}${ult.win ? ", com vitória" : ""}.` : "Nenhuma partida ainda. Escolha uma classe abaixo para começar."}</p>
    </div>
    <div class="panel">
      <span class="eyebrow">Ranking geral</span>
      ${RANKING.length ? `<ol class="rank">${RANKING.map((r, i) => `<li class="${r.name === u.name ? "mine" : ""}"><span class="pos">${i + 1}º</span><span class="nm">${esc(r.name)}</span><span class="pts">${r.best}</span></li>`).join("")}</ol>`
        : `<p class="note">O ranking aparece depois da primeira partida concluída.</p>`}
    </div>
  </section>`;
}

function vStart() {
  return `
  <section class="title">
    <span class="eyebrow">Um RPG de cartas para quem programa para a web</span>
    <h1>Masmorra do <span>Deploy</span></h1>
    <p class="lead">Suba de Júnior a Tech Lead enfrentando quatro chefes. Cada carta é um desafio de Front-end, JavaScript ou Back-end: jogue, responda à pergunta técnica e cause dano. A classe escolhida define o seu caminho e de qual área vem a maioria dos desafios. A cada nível as perguntas ficam mais difíceis, o tempo encurta e nenhuma pergunta se repete na jornada.</p>
  </section>
  ${vProfile()}
  ${vMatBanner()}
  <section class="rules">
    <div class="panel"><h3>Escolha seu caminho</h3><p>Cada carta é um desafio da área. A classe define o caminho: a maioria dos desafios vem dela, e as perguntas ficam mais difíceis a cada nível.</p></div>
    <div class="panel"><h3>Ataque a fraqueza</h3><p>Cada chefe tem uma área fraca. Cartas dessa área causam dano dobrado.</p></div>
    <div class="panel"><h3>Uptime e relógio</h3><p>Errar derruba seu uptime. A partir do Pleno, cada pergunta tem tempo limite.</p></div>
    <div class="panel"><h3>Loja entre chefes</h3><p>Gaste o XP ganho em recuperação, cartas de suporte e melhorias permanentes.</p></div>
  </section>
  <section style="display:flex;flex-direction:column;gap:12px">
    <h2 style="font-size:24px">Escolha sua classe e seu caminho</h2>
    <div class="classes">
      ${CLASSES.map((c) => `
        <button class="card d-${c.id}" data-act="cls" data-v="${c.id}">
          <span class="band"><span>${DOM[c.id].nome}</span><span>Classe</span></span>
          <span class="skill">${esc(c.nome)}</span>
          <span class="desc">${esc(c.txt)} No caminho de ${DOM[c.id].nome}, ${Math.round(PESO_CAMINHO * 100)}% dos desafios são da sua área.</span>
          <span class="power"><b>+1</b> dano nos Desafios de ${DOM[c.id].nome}</span>
        </button>`).join("")}
    </div>
  </section>
  ${IS_DESKTOP ? "" : vDownloads()}`;
}

function vPath() {
  return `<div class="path">${NIVEIS.map((n, i) => {
    const st = i <= S.cleared ? "done" : i === S.ch ? "now" : "locked";
    return `<div class="step ${st}"><span class="eyebrow">Capítulo ${i + 1}</span><b>${n.nome}</b></div>`;
  }).join("")}</div>`;
}

function vIntro() {
  const n = lvl(), b = n.boss;
  return `
  ${vPath()}
  <section class="panel intro">
    ${sprite(S.ch, "sprite")}
    <div class="txt">
      <span class="eyebrow">Capítulo ${S.ch + 1} · Desafios de nível ${n.nome}</span>
      <h2>${esc(b.nome)}</h2>
      <p class="muted" style="font-style:italic">“${esc(b.fala)}”</p>
      <div class="row">
        <span class="chip">HP ${S.ch === NIVEIS.length - 1 ? "?" : b.hp}</span>
        ${weakChip(b)}
        <span class="chip">Cada erro: −${n.dano} uptime</span>
        <span class="chip">${n.tempo ? `${n.tempo} s por pergunta` : "Sem limite de tempo"}</span>
      </div>
      <div class="row">${leds(S.hp, S.maxHp)} <span class="muted">Uptime ${S.hp}/${S.maxHp}</span></div>
      ${wallet()}
      <div class="row"><button class="btn" data-act="enter">Entrar na masmorra</button></div>
    </div>
  </section>`;
}

function vCard(id, i) {
  const q = Q[id], d = dmgFor(q), b = boss();
  const tags = [];
  if (q.dom === b.fraco) tags.push(`<span class="tag weak">Fraqueza ×2</span>`);
  if (q.dom === S.cls) tags.push(`<span class="tag">Classe +1</span>`);
  if (S.cert[q.dom]) tags.push(`<span class="tag">Cert. +${S.cert[q.dom]}</span>`);
  return `
  <button class="card d-${q.dom}${fx.cards.has(id) ? " deal" : ""}" data-act="play" data-v="${i}" aria-label="Carta ${i + 1}: ${nomeCarta(q.dom)}, ${d} de dano" style="animation-delay:${i * 70}ms" ${busy ? "disabled" : ""}>
    <span class="band"><span>${DOM[q.dom].nome}</span><span>${q.dom === S.cls ? "Seu caminho" : "Desafio"}</span></span>
    <span class="skill">${nomeCarta(q.dom)}</span>
    <span class="tags">${tags.join("")}</span>
    <span class="power"><b>${d}</b> dano</span>
    <span class="key">${i + 1}</span>
  </button>`;
}

function vBattle() {
  const n = lvl(), b = n.boss;
  const vidaMax = S.bossMax || b.hp;
  const pct = (S.bossHp / vidaMax) * 100;
  const inv = S.inv;
  return `
  <header class="hud">
    <div class="lvl"><span class="eyebrow">Capítulo ${S.ch + 1} de ${NIVEIS.length}</span><h2>Nível ${n.nome}</h2></div>
    ${wallet()}
  </header>
  <section class="arena">
    <div class="panel boss">
      ${sprite(S.ch)}
      <div class="info">
        <h3>${esc(b.nome)}</h3>
        <p class="quote">“${esc(b.fala)}”</p>
        <div class="bar" role="progressbar" aria-label="Vida do chefe" aria-valuemin="0" aria-valuemax="${vidaMax}" aria-valuenow="${S.bossHp}"><i style="width:${pct}%"></i></div>
        <div class="row between">
          <span class="hpnum">HP ${S.bossHp}/${vidaMax}</span>
          ${weakChip(b)}
        </div>
      </div>
    </div>
    <div class="panel player">
      <div class="row between">
        <span class="eyebrow">Uptime ${S.hp}/${S.maxHp}</span>
        ${domChip(S.cls, esc(CLASSES.find((c) => c.id === S.cls).nome))}
      </div>
      ${leds(S.hp, S.maxHp)}
      <div class="inv">
        <button class="item" data-act="hotfix" ${!hotfixNivel() || S.hotfixUsado || busy ? "disabled" : ""}><b>Hotfix${hotfixNivel() ? ` nível ${hotfixNivel()}` : ""}</b>${!hotfixNivel() ? "Compre na loja" : S.hotfixUsado ? "Já usado neste chefe" : `${hotfixDano()} de dano direto`}</button>
        ${inv.rollback ? `<span class="item passive"><b>Rollback ×${inv.rollback}</b>Anula o próximo erro</span>` : ""}
        <span class="item" title="Use durante uma pergunta"><b>Stack Overflow ×${inv.so}</b>Na pergunta</span>
        <span class="item" title="Use durante uma pergunta"><b>Pato ×${inv.pato}</b>Na pergunta</span>
      </div>
      <p class="log">${S.log}</p>
    </div>
  </section>
  <section class="hand" aria-label="Sua mão">${S.hand.map(vCard).join("")}</section>
  <p class="hint">Escolha uma carta para atacar. Atalhos: teclas 1, 2 e 3.${n.tempo ? ` Neste nível você tem ${n.tempo} segundos por pergunta.` : ""}</p>`;
}

function timeLeft(c) { return c.deadline ? Math.max(0, c.deadline - Date.now()) : 0; }

function vQuestion() {
  const c = S.cur, q = Q[c.id], d = dmgFor(q);
  const done = c.chosen != null;
  const letters = "ABCD";
  const t = lvl().tempo;
  const rem = timeLeft(c);
  return `
  <div class="overlay">
    <div class="qbox d-${q.dom}${fx.modal ? " enter" : ""}" role="dialog" aria-modal="true" aria-labelledby="qt">
      <div class="band"><span>${nomeCarta(q.dom)}</span><span>${d} de dano${t && !done ? ` · <span id="tnum">${Math.ceil(rem / 1000)}</span> s` : ""}</span></div>
      ${t && !done ? `<div class="timer${rem < 10000 ? " low" : ""}" id="tbar"><i style="width:${(rem / (t * 1000)) * 100}%"></i></div>` : ""}
      <div class="qbody">
        <h2 id="qt">${rich(q.q)}</h2>
        <div class="opts">
          ${c.order.map((oi, k) => {
            let cls = "opt";
            if (c.elim.includes(k)) cls += " elim";
            if (done && oi === 0) cls += " right";
            if (done && k === c.chosen && oi !== 0) cls += " wrong";
            return `<button class="${cls}" data-act="ans" data-v="${k}" ${done || c.elim.includes(k) ? "disabled" : ""}><span class="l">${letters[k]}</span><span>${rich(q.opts[oi])}</span></button>`;
          }).join("")}
        </div>
        ${done ? `
          <div class="feedback ${c.ok ? "ok" : "bad"}">
            <strong>${c.ok ? `Acertou! ${c.dmg} de dano no chefe` : c.chosen < 0 ? "Tempo esgotado" : "Errou"}${!c.ok ? (S.inv.rollback ? " · o Rollback vai segurar o golpe" : ` · −${lvl().dano} de uptime`) : ""}</strong>
            <p>${rich(q.exp)}</p>
          </div>
          <button class="btn" data-act="next" id="nextBtn">${c.ok ? "Atacar" : "Continuar"}</button>` : `
          <div class="qtools">
            <div class="row">
              <button class="tool" data-act="so" ${S.inv.so && !c.elim.length ? "" : "disabled"}>Stack Overflow ×${S.inv.so}: corta 2</button>
              <button class="tool" data-act="pato" ${S.inv.pato ? "" : "disabled"}>Pato de Borracha ×${S.inv.pato}: troca a pergunta</button>
            </div>
            <small>Teclas A–D ou 1–4</small>
          </div>`}
      </div>
    </div>
  </div>`;
}

function vClear() {
  const prox = NIVEIS[S.ch + 1];
  const r = S.lastReward || { bonus: 0, uptime: 0 };
  return `
  ${vPath()}
  <section class="panel intro">
    ${sprite(S.ch, "sprite")}
    <div class="txt">
      <span class="eyebrow">Chefe derrotado</span>
      <h2>Promoção: agora você é ${prox.nome}</h2>
      <p>${esc(boss().nome)} caiu. Você ganhou <b>${r.bonus} XP</b> pelo capítulo e <b>${r.uptime} XP</b> pelo uptime que sobrou.</p>
      <p class="muted">O próximo chefe tem mais vida, perguntas mais difíceis${prox.tempo ? ` e ${prox.tempo} segundos por pergunta` : ""}. Passe na loja antes de seguir.</p>
      ${wallet()}
      <div class="row"><button class="btn" data-act="shop">Abrir a loja</button></div>
    </div>
  </section>`;
}

function vShop() {
  const prox = NIVEIS[S.ch + 1];
  return `
  <section class="shop-head">
    <div style="display:flex;flex-direction:column;gap:6px">
      <span class="eyebrow">Entre o capítulo ${S.ch + 1} e o ${S.ch + 2}</span>
      <h1>Loja do Plantão</h1>
      <p class="muted">Gastar XP não reduz sua pontuação final.</p>
    </div>
    <div class="shop-status panel">
      ${wallet()}
      <div class="row">${leds(S.hp, S.maxHp)} <span class="muted">Uptime ${S.hp}/${S.maxHp}</span></div>
    </div>
  </section>
  <p class="toast" role="status">${esc(toast)}</p>
  <section class="shop">
    ${SHOP.map((it) => {
      const p = price(it), qtd = it.inv ? S.inv[it.inv] : it.dom ? S.cert[it.dom] : it.id === "rack" ? (S.buys.rack || 0) : null;
      const hf = it.id === "hotfix", nivelHf = hotfixNivel();
      const esgotado = it.max && (S.buys[it.id] || 0) >= it.max;
      const motivo = esgotado ? (hf ? "Nível máximo" : "Esgotado") : it.pode && !it.pode() ? "Uptime cheio" : S.xp < p ? "Falta XP" : "";
      return `
      <div class="card k-${it.k}${it.dom ? ` d-${it.dom}` : ""}">
        <span class="band"><span>${it.tipo}</span></span>
        <span class="skill">${esc(it.nome)}</span>
        <span class="desc">${esc(it.txt)}</span>
        <span class="owned" style="padding:0 14px">${hf ? (nivelHf ? `Seu Hotfix: nível ${nivelHf} de ${HOTFIX_MAX} · ${hotfixDano()} de dano` : "Você ainda não tem") : qtd != null ? `Você tem: ${qtd}` : "&nbsp;"}</span>
        <div class="buy">
          <span class="price">${p} <small>XP</small></span>
          <button data-act="buy" data-v="${it.id}" ${motivo ? "disabled" : ""} aria-label="${hf && nivelHf ? "Melhorar" : "Comprar"} ${esc(it.nome)} por ${p} XP">${motivo || (hf && nivelHf ? `Melhorar para o nível ${nivelHf + 1}` : "Comprar")}</button>
        </div>
      </div>`;
    }).join("")}
  </section>
  <div class="row"><button class="btn" data-act="promote">Seguir para o capítulo ${S.ch + 2}: ${prox.nome}</button></div>`;
}

function rankName() { return S.cleared < 0 ? "Estagiário(a)" : NIVEIS[S.cleared].nome; }

function vEnd() {
  const win = S.cleared === NIVEIS.length - 1;
  return `
  <section class="title end">
    <span class="eyebrow">${win ? "Fim de jogo · vitória" : "Fim de jogo · incidente P1"}</span>
    <h1>${win ? "Tech Lead de verdade" : "O servidor caiu"}</h1>
    <p class="lead">${win
      ? "Você derrotou o Dragão do Débito Técnico e venceu os quatro capítulos."
      : `Seu uptime chegou a zero no capítulo ${S.ch + 1}. Nível alcançado: <b>${rankName()}</b>.`}</p>
    <p class="wallet"><span>Pontuação <b>${S.score}</b></span><span>${S.saveError ? esc(S.saveError) : !S.saved || S.newBest == null ? "Salvando na sua conta…" : S.newBest ? `Novo recorde pessoal de ${esc(USER.name)}!` : `Recorde de ${esc(USER.name)}: ${USER.best}`}</span></p>
    <div class="row">
      <button class="btn" data-act="again">Jogar de novo</button>
      <button class="btn ghost" data-act="home">Trocar de classe</button>
    </div>
  </section>
  ${vPath()}
  <section class="stats">
    ${Object.keys(DOM).map((d) => {
      const [ok, tot] = S.stats[d];
      const p = tot ? Math.round((ok / tot) * 100) : 0;
      return `<div class="panel stat d-${d}">${domChip(d)}<span class="big">${ok}/${tot}</span><div class="bar"><i style="width:${p}%"></i></div><span class="hpnum">${tot ? p + "% de acerto" : "Nenhuma carta jogada"}</span></div>`;
    }).join("")}
  </section>
  ${S.missed.length ? `
  <section class="review">
    <h2 style="font-size:24px">Para revisar</h2>
    ${S.missed.map((m) => {
      const q = Q[m.id];
      return `<div class="panel miss d-${q.dom}">
        <span class="eyebrow">${DOM[q.dom].nome} · Nível ${NIVEIS[q.lvl].nome}</span>
        <p><b>${rich(q.q)}</b></p>
        <p class="you">Sua resposta: ${m.picked < 0 ? "tempo esgotado" : rich(q.opts[m.picked])}</p>
        <p class="ans">Correta: ${rich(q.opts[0])}</p>
        <p class="exp">${rich(q.exp)}</p>
      </div>`;
    }).join("")}
  </section>` : ""}`;
}
