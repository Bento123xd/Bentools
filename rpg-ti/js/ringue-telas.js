/* =====================================================================
 * EVENTO SEMANAL: ANIMAÇÕES E TELAS DO RINGUE
 * ---------------------------------------------------------------------
 * Soco da luva, balanço do boneco, nocaute e as telas do ringue (banner na tela
 * inicial, escolha de nível, resumo, pergunta, resultado e revisão).
 *
 * Ligações: o estado do ringue é S.m, criado e mudado por js/ringue-regras.js;
 * vMatBanner aparece na tela inicial (vStart, js/telas.js); os cliques ficam em
 * js/principal.js (ações mat-*).
 * ===================================================================== */
"use strict";

const MAT_LUVA = `<svg viewBox="0 0 92 64" aria-hidden="true"><rect class="cuff" x="0" y="17" width="22" height="30" rx="5"/><rect class="fist" x="16" y="3" width="70" height="58" rx="27"/><ellipse class="thumb" cx="46" cy="50" rx="19" ry="8"/><path class="shine" d="M40 13 q16 -6 30 2"/></svg>`;
async function matSoco(c, antes) {
  const bag = $app.querySelector(".bag"), ring = $app.querySelector(".ringbox");
  const bar = $app.querySelector(".mat-hp i"), hpn = $app.querySelector(".mat-hpnum");
  const fim = () => { if (bar) bar.style.width = (S.m.hp / MAT_HP) * 100 + "%"; if (hpn) hpn.textContent = `${matNum(S.m.hp)} / ${MAT_HP}`; };
  if (!bag || !ring || reduceMotion()) { fim(); if (S.m.ko && bag) bag.classList.add("down"); await wait(120); return; }
  const forte = c.dmg >= 100 || S.m.ko;
  const luva = document.createElement("div");
  luva.className = "glove";
  luva.innerHTML = MAT_LUVA;
  ring.appendChild(luva);
  const rr = ring.getBoundingClientRect(), br = bag.getBoundingClientRect();
  const alvoX = br.left - rr.left + br.width * 0.18, alvoY = br.top - rr.top + br.height * (0.42 + Math.random() * 0.12);
  luva.style.top = alvoY + "px";
  await luva.animate([
    { transform: `translate(-120px, -50%) scale(.8) rotate(-8deg)`, opacity: 0 },
    { transform: `translate(${alvoX * 0.35}px, -50%) scale(.95)`, opacity: 1, offset: .45 },
    { transform: `translate(${alvoX - 60}px, -50%) scale(${forte ? 1.25 : 1.08})`, opacity: 1 }
  ], { duration: forte ? 300 : 240, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }).finished;
  /* impacto */
  bag.classList.add("hit");
  const giro = Math.min(32, 8 + c.k * 3 + (forte ? 10 : 0));
  bag.animate([{ transform: "rotate(0)" }, { transform: `rotate(${giro}deg)` }, { transform: `rotate(${-giro * 0.45}deg)` }, { transform: `rotate(${giro * 0.2}deg)` }, { transform: "rotate(0)" }],
    { duration: forte ? 1100 : 800, easing: "cubic-bezier(.3,.6,.3,1)" });
  if (forte) $app.animate([{ transform: "none" }, { transform: "translate(-8px,3px)" }, { transform: "translate(7px,-3px)" }, { transform: "translate(-4px,2px)" }, { transform: "none" }], { duration: 380 });
  const px = alvoX, py = alvoY;
  const onda = spawnIn(ring, "burst", px + rr.left, py + rr.top);
  onda.style.setProperty("--dom", "var(--straw)");
  onda.animate([{ width: "16px", height: "16px", opacity: 1 }, { width: forte ? "200px" : "110px", height: forte ? "200px" : "110px", opacity: 0 }], { duration: 480, easing: "ease-out" }).finished.then(() => onda.remove());
  for (let i = 0; i < (forte ? 18 : 10); i++) {
    const s = spawnIn(ring, "straw", px + rr.left, py + rr.top);
    const ang = -Math.PI / 2 + (Math.random() - 0.2) * Math.PI * 1.2, dist = 50 + Math.random() * (forte ? 120 : 70);
    s.animate([{ transform: `translate(-50%,-50%) rotate(${Math.random() * 180}deg)`, opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist + 40}px)) rotate(${200 + Math.random() * 300}deg)`, opacity: 0 }],
      { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.4,1)" }).finished.then(() => s.remove());
  }
  const fl = spawnIn(ring, `float${forte ? " crit" : ""}`, br.left + br.width / 2, br.top + br.height * 0.3,
    `−${matNum(c.dmg)}<small>${S.m.ko ? "NOCAUTE!" : `GOLPE ${c.k}`}</small>`);
  fl.animate([{ transform: "translate(-50%,-30%) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-80%) scale(1.15)", opacity: 1, offset: .25 }, { transform: "translate(-50%,-170%) scale(1)", opacity: 0 }],
    { duration: 1100, easing: "ease-out", fill: "forwards" }).finished.then(() => fl.remove());
  fim();
  luva.animate([{ transform: `translate(${alvoX - 60}px, -50%) scale(1.1)` }, { transform: `translate(-140px, -50%) scale(.8)`, opacity: 0 }], { duration: 320, delay: 90, easing: "ease-in", fill: "forwards" })
    .finished.then(() => luva.remove());
  await wait(200);
  bag.classList.remove("hit");
  if (S.m.ko) {
    await wait(500);
    bag.classList.add("down");
    const lado = $app.querySelector(".ring-side") || ring, lr = lado.getBoundingClientRect();
    const st = spawnIn(lado, "ko-stamp", lr.left + lr.width / 2, lr.top + lr.height * 0.4, "NOCAUTE");
    st.animate([{ transform: "translate(-50%,-50%) scale(2.4) rotate(-14deg)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1) rotate(-8deg)", opacity: 1 }],
      { duration: 360, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "forwards" });
    await wait(700);
  } else await wait(550);
}
async function matErro(c) {
  const bag = $app.querySelector(".bag"), ring = $app.querySelector(".ringbox"), meter = $app.querySelector(".combo");
  if (!bag || !ring || reduceMotion()) { await wait(120); return; }
  bag.animate([{ transform: "rotate(0)" }, { transform: "rotate(-18deg)" }, { transform: "rotate(9deg)" }, { transform: "rotate(-4deg)" }, { transform: "rotate(0)" }], { duration: 760, easing: "ease-in-out" });
  ring.animate([{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-3px)" }, { transform: "none" }], { duration: 340, delay: 160 });
  if (meter) meter.classList.add("broken");
  const r = bag.getBoundingClientRect();
  const fl = spawnIn(ring, "float hurt", r.left + r.width / 2, r.top + r.height * 0.3, c.lost ? `×${c.lost}<small>SEQUÊNCIA QUEBRADA</small>` : `ERROU<small>DE VOLTA AO GOLPE 1</small>`);
  fl.animate([{ transform: "translate(-50%,-30%) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-70%) scale(1.05)", opacity: 1, offset: .25 }, { transform: "translate(-50%,-150%)", opacity: 0 }], { duration: 1000, fill: "forwards" })
    .finished.then(() => fl.remove());
  await wait(800);
}

/* ---------- telas ---------- */
const MAT_SACO = `
<svg class="bag-svg" viewBox="0 0 160 290" aria-hidden="true">
  <g class="chain"><ellipse cx="80" cy="8" rx="5" ry="8"/><ellipse cx="80" cy="22" rx="5" ry="8"/><line x1="80" y1="30" x2="56" y2="46"/><line x1="80" y1="30" x2="104" y2="46"/></g>
  <rect class="cap" x="40" y="42" width="80" height="18" rx="7"/>
  <g class="tuft"><path d="M48 60 l-8 12 M58 60 l-3 14 M70 60 l2 13 M88 60 l-2 13 M100 60 l4 14 M112 60 l8 12"/></g>
  <rect class="sack" x="32" y="56" width="96" height="206" rx="40"/>
  <path class="seam" d="M80 64 V254"/>
  <rect class="band" x="32" y="104" width="96" height="10"/>
  <rect class="band" x="32" y="214" width="96" height="10"/>
  <g class="face"><path d="M58 140 l12 12 M70 140 l-12 12 M90 140 l12 12 M102 140 l-12 12"/><path d="M62 176 q18 10 36 0"/></g>
  <g class="tuft"><path d="M46 258 l-10 16 M58 262 l-4 20 M72 264 l0 22 M88 264 l0 22 M102 262 l4 20 M114 258 l10 16"/></g>
</svg>`;

function vMatBanner() {
  const rec = EV_REC, kos = MAT_NIVEIS.filter((_, i) => rec[i] && rec[i].ko).length;
  return `
  <section class="panel dlc-banner">
    <div class="mini-bag" aria-hidden="true">${MAT_SACO}</div>
    <div class="dlc-txt">
      <span class="eyebrow"><span class="dlc-tag">Evento da semana</span> ${evPrazo()}</span>
      <h2>${esc(EVENTO.ringue)}: ${esc(EVENTO.materia)}</h2>
      <p class="muted">${esc(EVENTO.desc)} Sem relógio e com a resolução completa de cada pergunta. Cada acerto é um soco, e a sequência de acertos faz o golpe crescer até o nocaute. Toda segunda-feira começa um evento com outra matéria.</p>
      <div class="row"><button class="btn" data-act="mat-home">Entrar no ringue</button>${kos ? `<span class="chip">${kos} de ${MAT_NIVEIS.length} ${MAT_NIVEIS.length === 1 ? "nocaute" : "nocautes"} nesta semana</span>` : ""}</div>
    </div>
  </section>`;
}

/* ---------- explicações ---------- */
const matCerta = (q) => q.o ? mfmt(q.o[0]) : q.t ? esc(q.t.join(" ou "))
  : q.set ? `{ ${q.f.map(matMostra).join(" ; ")} }`
  : q.f.map((v, i) => `${q.lab ? esc(q.lab[i]) + " " : ""}${matMostra(v)}`).join(" · ");
const matDada = (q, given) => q.o ? mfmt(given)
  : given.map((v, i) => `${q.lab ? esc(q.lab[i]) + " " : ""}${esc(String(v).trim())}`).join(q.lab ? " · " : " ; ");
const matPassos = (q) => `<div class="passos"><span class="eyebrow">Resolução passo a passo</span><ol>${q.s.map((p) => `<li>${mfmt(p)}</li>`).join("")}</ol></div>`;
function matAlternativas(q, dada) {
  if (!q.o) return "";
  const outras = q.o.map((t, i) => ({ t, w: q.ow[i] })).slice(1).filter((x) => x.t !== dada);
  const marcada = dada != null && dada !== q.o[0] ? `<p class="porque"><b>Por que “${mfmt(dada)}” está errada:</b> ${mfmt(q.ow[q.o.indexOf(dada)])}</p>` : "";
  return `${marcada}
    <details class="outras"><summary>${marcada ? "Por que as outras alternativas também estão erradas" : "Por que as outras alternativas estão erradas"}</summary>
      <ul>${outras.map((x) => `<li><b>${mfmt(x.t)}</b>: ${mfmt(x.w)}</li>`).join("")}</ul>
    </details>`;
}
/* bloco completo de estudo: o que foi respondido, a resposta certa, a resolução e as alternativas */
function matEstudo(q, ok, given) {
  return `
    <p class="linha-resp">${q.o ? "Você marcou" : "Sua resposta"}: <b class="${ok ? "certo" : "errado"}">${matDada(q, given)}</b></p>
    ${ok ? "" : `<p class="linha-resp">Resposta certa: <b class="certo">${matCerta(q)}</b></p>`}
    ${q.o ? matAlternativas(q, given) : ""}
    ${matPassos(q)}`;
}

/* ---------- telas ---------- */
function vMatHome() {
  const rec = EV_REC;
  let acum = 0, koEm = 0;
  const linhas = [];
  for (let k = 1; k <= 30 && !koEm; k++) {
    const d = matGolpe(k);
    acum += d;
    if (acum >= MAT_HP) koEm = k;
    if ([1, 2, 5, 10, 15, 18, 19].includes(k) || koEm) {
      linhas.push(`<tr><td class="num">${k}º</td><td class="num">${matFormula(k)}</td><td class="num">${matNum(d)}</td><td class="num">${koEm ? `${matNum(acum)} <b>nocaute</b>` : matNum(acum)}</td></tr>`);
    }
  }
  return `
  <section class="title">
    <span class="eyebrow"><span class="dlc-tag">Evento da semana</span> ${evPrazo()}</span>
    <h1>${esc(EVENTO.ringue)}: <span>${esc(EVENTO.materia)}</span></h1>
    <p class="lead">${esc(EVENTO.desc)} Um boneco de palha com ${MAT_HP} de vida, pendurado como saco de pancadas: cada resposta certa é um soco. Não tem relógio, e toda pergunta, certa ou errada, mostra a resolução completa.</p>
  </section>
  <section class="mat-rules">
    <div class="panel">
      <h3>Sequência é tudo</h3>
      <p class="muted">Todo golpe começa em 1. O expoente começa em 1.001 e, a cada acerto seguido, soma 1/10 dele mesmo. A força do soco sobe 0.1 por golpe. Errar devolve você ao golpe 1.</p>
      <table class="golpes"><thead><tr><th>Golpe</th><th>Conta</th><th>Dano</th><th>Total</th></tr></thead><tbody>${linhas.join("")}</tbody></table>
      <p class="muted">Com ${koEm} acertos seguidos o boneco cai. Sequências menores também tiram vida, só que bem menos.</p>
    </div>
    <div class="panel">
      <h3>Como responder</h3>
      <p class="muted">${EVENTO.responder}</p>
      <ul class="exemplos">${EVENTO.exemplos.map((e) => `<li>${e}</li>`).join("")}</ul>
      <p class="muted">Pontos por acerto: 10 × golpe × nível, mais o dano causado. O nocaute dá bônus. Depois do nocaute você pode continuar estudando as perguntas que faltam.</p>
    </div>
  </section>
  <section style="display:flex;flex-direction:column;gap:12px">
    <h2 style="font-size:24px">Escolha o nível</h2>
    <div class="mat-levels">
      ${MAT_NIVEIS.map((n, i) => {
        const r = rec[i], qt = MQ.filter((q) => q.l === i).length;
        return `
        <button class="card mat-card" style="--dom:${n.cor}" data-act="mat-go" data-v="${i}">
          <span class="band"><span>${esc(n.fonte)}</span><span>${qt} perguntas</span></span>
          <span class="skill">${n.nome}</span>
          <span class="desc"><b>${esc(n.tema)}.</b> ${esc(n.txt)}</span>
          <span class="tags">${r ? `<span class="tag">${r.ko ? "Nocaute ✓" : "Sem nocaute"}</span><span class="tag">Recorde ${r.best}</span><span class="tag">Maior sequência ${r.combo}</span>` : `<span class="tag">Ainda não jogado</span>`}</span>
        </button>`;
      }).join("")}
    </div>
  </section>
  <section class="ev-rank">${vEvRanking()}</section>
  <div class="row"><button class="btn ghost" data-act="home">Voltar à masmorra</button></div>`;
}

function vMatIntro() {
  const i = S.lvl, n = MAT_NIVEIS[i], qt = MQ.filter((q) => q.l === i).length;
  return `
  <section class="title">
    <span class="eyebrow"><span class="dlc-tag">Evento</span> ${esc(EVENTO.ringue)} · ${esc(EVENTO.materia)}</span>
    <h1>${n.nome}: <span>${esc(n.tema)}</span></h1>
    <p class="lead">${esc(n.txt)} São ${qt} perguntas, da mais fácil para a mais difícil.</p>
  </section>
  <section class="panel resumo" style="--dom:${n.cor}">
    <h2>Resumo da matéria</h2>
    <ul>${n.resumo.map((t) => `<li>${mfmt(t)}</li>`).join("")}</ul>
  </section>
  <div class="row">
    <button class="btn" data-act="mat-start" data-v="${i}">Começar o ${n.nome}</button>
    <button class="btn ghost" data-act="mat-home">Voltar</button>
  </div>`;
}

function vMatCombo(m) {
  const prox = m.k + 1;
  if (m.ko) return `
  <div class="combo hot">
    <div><span class="eyebrow">Sequência</span><b class="num">×${m.k}</b></div>
    <div><span class="eyebrow">Boneco</span><b class="num">Nocaute</b><span class="muted">${m.continuar ? "Modo estudo: sem dano" : ""}</span></div>
  </div>`;
  return `
  <div class="combo${m.k ? " hot" : ""}">
    <div><span class="eyebrow">Sequência</span><b class="num">×${m.k}</b></div>
    <div><span class="eyebrow">Próximo golpe</span><b class="num">${matFormula(prox)}</b><span class="muted num">= ${matNum(matGolpe(prox))} de dano</span></div>
  </div>`;
}

function vMatRing() {
  const m = S.m, n = MAT_NIVEIS[m.lvl], c = m.cur, q = MQ[c.id];
  const letters = "ABCD";
  const hpVis = c.done && busy && c.hpAntes != null ? c.hpAntes : m.hp;
  const corpo = q.o
    ? `<div class="opts">${c.order.map((oi, k) => {
        let cls = "opt";
        if (c.done && oi === 0) cls += " right";
        if (c.done && k === c.chosen && oi !== 0) cls += " wrong";
        return `<button class="${cls}" data-act="mat-mc" data-v="${k}" ${c.done ? "disabled" : ""}><span class="l">${letters[k]}</span><span>${mfmt(q.o[oi])}</span></button>`;
      }).join("")}</div>`
    : `<form class="mat-form" id="matForm" autocomplete="off" novalidate>
        <div class="ans-grid">
          ${q.f.map((_, i) => {
            const rot = q.lab ? q.lab[i] : q.f.length > 1 ? `${i + 1}ª raiz` : "Resposta";
            return `<label class="ans${c.errAt === i && c.err ? " bad" : ""}"><span>${esc(rot)}</span>
              <input name="r${i}" inputmode="text" spellcheck="false" autocapitalize="none" enterkeyhint="${i === q.f.length - 1 ? "done" : "next"}" value="${esc(c.vals[i] || "")}" ${c.done ? "disabled" : ""} placeholder="${i === 0 ? (q.t ? "escreva o nome" : "ex.: 12 · 6√3 · 36π") : ""}"></label>`;
          }).join("")}
        </div>
        ${q.set ? `<p class="set-note">Em qualquer ordem.</p>` : ""}
        ${c.done ? "" : `
        <div class="keys" aria-label="Símbolos" ${q.t ? "hidden" : ""}>
          ${["π", "√", "/", "−", "."].map((s) => `<button type="button" class="key" data-act="mat-key" data-v="${s === "−" ? "-" : s}">${s}</button>`).join("")}
        </div>
        <p class="err" role="alert">${esc(c.err || "")}</p>
        <button class="btn punch" type="submit">Socar</button>`}
      </form>`;
  const ultimo = m.log[m.log.length - 1];
  const fim = !m.deck.length, acabouDeCair = m.ko && !m.continuar;
  const titulo = c.ok
    ? (c.dmg ? `Certo! Golpe ${c.k}: ${matNum(c.dmg)} de dano · +${c.pts} pontos` : `Certo! Sequência ×${c.k} · +${c.pts} pontos`)
    : c.lost ? `Errou · a sequência de ${c.lost} acabou` : "Errou";
  return `
  <header class="hud">
    <div class="lvl"><span class="eyebrow"><span class="dlc-tag">Evento</span> ${esc(EVENTO.ringue)} · ${esc(n.tema)}</span><h2>${n.nome}</h2></div>
    <div class="wallet"><span><b>${m.score}</b> pontos</span><span>Acertos ${m.hits}/${m.tries}</span><span>Maior sequência ${m.combo}</span></div>
  </header>
  <section class="ring" style="--dom:${n.cor}">
    <div class="panel ring-side">
      <div class="ringbox"><div class="bag${m.ko && !(busy && c.bonus) ? " down" : ""}">${MAT_SACO}</div></div>
      <div class="ring-info">
        <div class="row between"><span class="eyebrow">Boneco de palha</span><span class="mat-hpnum hpnum">${matNum(hpVis)} / ${MAT_HP}</span></div>
        <div class="bar mat-hp" role="progressbar" aria-label="Vida do boneco" aria-valuemin="0" aria-valuemax="${MAT_HP}" aria-valuenow="${Math.round(m.hp)}"><i style="width:${(hpVis / MAT_HP) * 100}%"></i></div>
        ${vMatCombo(m)}
      </div>
    </div>
    <div class="qbox mat-q${fx.modal ? " enter" : ""}" style="--dom:${n.cor}">
      <div class="band"><span>Pergunta ${c.n} de ${m.total}</span><span>${q.o ? "Marque" : q.t ? "Escreva o nome" : "Calcule e digite"}</span></div>
      <div class="qbody">
        <h2 id="mqt">${mfmt(q.q)}</h2>
        ${corpo}
        ${c.done ? `
        <div class="feedback ${c.ok ? "ok" : "bad"}">
          <strong>${titulo}</strong>
          ${c.ok && c.bonus ? `<p><b>Nocaute!</b> Bônus de ${c.bonus} pontos.</p>` : ""}
          ${matEstudo(q, c.ok, ultimo.given)}
        </div>
        <div class="row mat-acoes">
          ${acabouDeCair && !fim ? `<button class="btn ghost" data-act="mat-cont" ${busy ? "disabled" : ""}>Continuar estudando (${m.deck.length} restantes)</button>` : ""}
          <button class="btn" data-act="mat-next" id="matNext" ${busy ? "disabled" : ""}>${fim || acabouDeCair ? "Ver resultado" : "Próxima pergunta"}</button>
        </div>` : ""}
      </div>
    </div>
  </section>
  <div class="row"><button class="btn ghost small" data-act="mat-home">Sair do ringue</button></div>`;
}

function vMatEnd() {
  const m = S.m, n = MAT_NIVEIS[m.lvl], rec = EV_REC[m.lvl] || {};
  const pct = m.tries ? Math.round((m.hits / m.tries) * 100) : 0;
  const erros = m.log.filter((x) => !x.ok).length;
  return `
  <section class="title end">
    <span class="eyebrow"><span class="dlc-tag">Evento</span> ${n.nome} · ${esc(n.tema)}</span>
    <h1>${m.ko ? "Nocaute!" : "O boneco aguentou"}</h1>
    <p class="lead">${m.ko
      ? `O boneco de palha caiu. Você respondeu ${m.tries} de ${m.total} perguntas, com maior sequência de ${m.combo} acertos.`
      : `As perguntas do nível acabaram com o boneco em ${matNum(m.hp)} de vida. Sequências longas batem muito mais forte: tente de novo.`}</p>
    <p class="wallet"><span>Pontuação <b>${m.score}</b></span><span>${m.newBest ? "Novo recorde da semana neste nível!" : `Recorde da semana no nível: ${rec.best || m.score}`}</span></p>
    ${m.saveError ? `<p class="err" role="alert">${esc(m.saveError)}</p>` : ""}
    <div class="row">
      <button class="btn" data-act="mat-start" data-v="${m.lvl}">Tentar de novo</button>
      ${m.lvl < MAT_NIVEIS.length - 1 ? `<button class="btn ghost" data-act="mat-go" data-v="${m.lvl + 1}">Ir para o ${MAT_NIVEIS[m.lvl + 1].nome}</button>` : ""}
      <button class="btn ghost" data-act="mat-home">Outros níveis</button>
    </div>
  </section>
  <section class="stats">
    <div class="panel stat"><span class="eyebrow">Acertos</span><span class="big">${m.hits}/${m.tries}</span><div class="bar"><i style="width:${pct}%;background:var(--ok)"></i></div><span class="hpnum">${pct}% de acerto</span></div>
    <div class="panel stat"><span class="eyebrow">Maior sequência</span><span class="big">×${m.combo}</span><span class="hpnum">Golpe mais forte: ${matNum(m.combo ? matGolpe(m.combo) : 0)}</span></div>
    <div class="panel stat"><span class="eyebrow">Vida do boneco</span><span class="big">${matNum(m.hp)}</span><div class="bar"><i style="width:${(m.hp / MAT_HP) * 100}%"></i></div><span class="hpnum">de ${MAT_HP}</span></div>
  </section>
  <section class="review">
    <h2 style="font-size:24px">Revisão completa</h2>
    <p class="muted">Todas as ${m.tries} perguntas respondidas, na ordem do nível, com a resolução passo a passo. ${erros ? `${erros === 1 ? "O erro aparece aberto" : `Os ${erros} erros aparecem abertos`}; toque num acerto para revisar também.` : "Você não errou nenhuma: toque em qualquer pergunta para revisar a resolução."}</p>
    ${m.log.map((x, i) => {
      const q = MQ[x.id];
      return `<details class="panel rev ${x.ok ? "rev-ok" : "rev-bad"}" ${x.ok ? "" : "open"}>
        <summary><span class="marca">${x.ok ? "✓" : "✗"}</span><span><span class="eyebrow">Pergunta ${i + 1} · ${x.ok ? "acertou" : "errou"}</span>${mfmt(q.q)}</span></summary>
        <div class="rev-corpo">${matEstudo(q, x.ok, x.given)}</div>
      </details>`;
    }).join("")}
    ${m.deck.length ? `
    <h3 style="font-size:20px;margin-top:8px">Perguntas que ficaram sem resposta (${m.deck.length})</h3>
    <p class="muted">O nocaute encerrou o nível antes delas. A resolução também está aqui para você estudar.</p>
    ${m.deck.map((id, i) => {
      const q = MQ[id];
      return `<details class="panel rev">
        <summary><span class="marca">·</span><span><span class="eyebrow">Pergunta ${m.tries + i + 1} · não respondida</span>${mfmt(q.q)}</span></summary>
        <div class="rev-corpo"><p class="linha-resp">Resposta: <b class="certo">${matCerta(q)}</b></p>${q.o ? matAlternativas(q, null) : ""}${matPassos(q)}</div>
      </details>`;
    }).join("")}` : ""}
  </section>`;
}

function matTecla(sim) {
  const form = document.getElementById("matForm");
  if (!form) return;
  const alvo = (matUltimoCampo && form.contains(matUltimoCampo)) ? matUltimoCampo : form.querySelector("input");
  if (!alvo) return;
  const a = alvo.selectionStart ?? alvo.value.length, b = alvo.selectionEnd ?? alvo.value.length;
  alvo.value = alvo.value.slice(0, a) + sim + alvo.value.slice(b);
  alvo.focus();
  alvo.setSelectionRange(a + sim.length, a + sim.length);
}

let matUltimoCampo = null;
document.addEventListener("focusin", (e) => { if (e.target.matches && e.target.matches("#matForm input")) matUltimoCampo = e.target; });
