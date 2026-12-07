/* =====================================================================
 * ANIMAÇÕES DA BATALHA E SPRITES DOS CHEFES
 * ---------------------------------------------------------------------
 * Golpe na carta, raio até o chefe, faíscas, dano flutuante e o arranhão quando
 * o jogador erra. Todas respeitam "reduzir movimento" do sistema (reduceMotion).
 *
 * Ligações: chamadas por animateAndResolve (js/regras.js) antes de aplicar o dano;
 * spawnIn também é usada pelas animações do ringue (js/ringue-telas.js).
 * Os desenhos dos chefes (px/cores) ficam em NIVEIS, em js/dados-jogo.js.
 * ===================================================================== */
"use strict";

/* ================= animações ================= */
function center(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; }
function spawnIn(parent, cls, x, y, html = "") {
  const pr = parent.getBoundingClientRect();
  const el = document.createElement("div");
  el.className = cls;
  el.style.left = (x - pr.left) + "px";
  el.style.top = (y - pr.top) + "px";
  el.innerHTML = html;
  parent.appendChild(el);
  return el;
}
async function animHit(p) {
  if (reduceMotion()) { await wait(150); return; }
  const target = $app.querySelector(".boss canvas");
  const bossPanel = $app.querySelector(".boss");
  const origin = p.slot != null ? $app.querySelector(`.hand .card[data-v="${p.slot}"]`) : $app.querySelector('[data-act="hotfix"]');
  if (!target || !origin) return;
  const domCls = p.hotfix ? "k-atk" : `d-${p.dom}`;
  if (p.slot != null) origin.animate([{ transform: "none" }, { transform: "translateY(-34px) scale(1.07) rotate(-2deg)" }], { duration: 200, easing: "ease-out", fill: "forwards" });
  await wait(180);
  const a = center(origin), b = center(target);
  const bolt = document.createElement("div");
  bolt.className = `bolt ${domCls}${p.crit || p.hotfix ? " big" : ""}`;
  bolt.style.left = a.x + "px"; bolt.style.top = a.y + "px";
  document.body.appendChild(bolt);
  const mx = (a.x + b.x) / 2 - a.x, my = Math.min(a.y, b.y) - 90 - a.y;
  await bolt.animate([
    { transform: "translate(-50%,-50%) scale(.5)" },
    { transform: `translate(calc(-50% + ${mx}px), calc(-50% + ${my}px)) scale(1)` },
    { transform: `translate(calc(-50% + ${b.x - a.x}px), calc(-50% + ${b.y - a.y}px)) scale(1.4)` }
  ], { duration: 460, easing: "cubic-bezier(.45,0,.55,1)" }).finished;
  bolt.remove();
  /* impacto */
  if (p.slot != null) origin.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-50px) scale(.85)" }], { duration: 260, fill: "forwards" });
  target.classList.add("hitflash");
  target.animate([{ transform: "none" }, { transform: "translateX(-10px) rotate(-4deg)" }, { transform: "translateX(9px) rotate(3deg)" }, { transform: "translateX(-5px)" }, { transform: "none" }], { duration: 420 });
  const ring = spawnIn(bossPanel, `burst ${domCls}`, b.x, b.y);
  ring.animate([{ width: "20px", height: "20px", opacity: 1 }, { width: p.crit ? "220px" : "150px", height: p.crit ? "220px" : "150px", opacity: 0 }], { duration: 520, easing: "ease-out" }).finished.then(() => ring.remove());
  for (let i = 0; i < (p.crit ? 14 : 9); i++) {
    const s = spawnIn(bossPanel, `spark ${domCls}`, b.x, b.y);
    const ang = Math.random() * Math.PI * 2, dist = 50 + Math.random() * 60;
    s.animate([{ transform: "translate(-50%,-50%)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) rotate(180deg)`, opacity: 0 }], { duration: 560, easing: "ease-out" }).finished.then(() => s.remove());
  }
  const fl = spawnIn(bossPanel, `float${p.crit ? " crit" : ""}`, b.x, b.y - 10, `−${p.dmg}${p.crit ? "<small>CRÍTICO</small>" : p.hotfix ? "<small>HOTFIX</small>" : ""}`);
  fl.animate([{ transform: "translate(-50%,-30%) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-80%) scale(1.15)", opacity: 1, offset: .25 }, { transform: "translate(-50%,-170%) scale(1)", opacity: 0 }], { duration: 1000, easing: "ease-out", fill: "forwards" }).finished.then(() => fl.remove());
  const bar = $app.querySelector(".boss .bar i");
  if (bar) bar.style.width = (Math.max(0, S.bossHp - p.dmg) / (S.bossMax || boss().hp)) * 100 + "%";
  await wait(170);
  target.classList.remove("hitflash");
  await wait(600);
}
async function animMiss(p) {
  if (reduceMotion()) { await wait(150); return; }
  const target = $app.querySelector(".boss canvas");
  const pl = $app.querySelector(".player");
  const card = p.slot != null ? $app.querySelector(`.hand .card[data-v="${p.slot}"]`) : null;
  if (!target || !pl) return;
  if (card) card.animate([{ filter: "none", opacity: 1 }, { filter: "grayscale(1) brightness(.6)", opacity: 0, transform: "translateY(20px) rotate(6deg) scale(.9)" }], { duration: 420, fill: "forwards" });
  const a = center(target), b = center(pl);
  const dx = (b.x - a.x) * 0.35, dy = (b.y - a.y) * 0.35;
  await target.animate([
    { transform: "none" },
    { transform: "translate(-8px, 4px) scale(.95)", offset: .25 },
    { transform: `translate(${dx}px, ${dy}px) scale(1.25)`, offset: .55 },
    { transform: "none" }
  ], { duration: 520, easing: "ease-in-out" }).finished.catch(() => {});
  if (p.shield) {
    const fl = spawnIn(pl, "float block", b.x, b.y, "ROLLBACK!");
    fl.animate([{ transform: "translate(-50%,-50%) scale(.5)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1.1)", opacity: 1, offset: .3 }, { transform: "translate(-50%,-120%)", opacity: 0 }], { duration: 900, fill: "forwards" }).finished.then(() => fl.remove());
    pl.animate([{ boxShadow: "0 0 0 0 var(--shield)" }, { boxShadow: "0 0 0 6px var(--shield)" }, { boxShadow: "0 0 0 0 var(--shield)" }], { duration: 600 });
    await wait(700);
    return;
  }
  const claw = document.createElement("div");
  claw.className = "claw";
  claw.innerHTML = [18, 40, 62].map((t) => `<i style="top:${t}%;transform:rotate(-14deg) scaleX(0)"></i>`).join("");
  pl.appendChild(claw);
  claw.querySelectorAll("i").forEach((line, i) => line.animate([{ transform: "rotate(-14deg) scaleX(0)", opacity: 1 }, { transform: "rotate(-14deg) scaleX(1)", opacity: 1, offset: .5 }, { transform: "rotate(-14deg) scaleX(1)", opacity: 0 }], { duration: 520, delay: i * 70, fill: "forwards" }));
  pl.classList.add("hurtflash");
  $app.animate([{ transform: "none" }, { transform: "translate(-6px, 2px)" }, { transform: "translate(6px, -2px)" }, { transform: "translate(-3px, 1px)" }, { transform: "none" }], { duration: 360 });
  const dano = lvl().dano;
  const leds = [...pl.querySelectorAll(".led.on")].slice(-dano);
  leds.forEach((l) => { l.classList.add("dying"); });
  const fl = spawnIn(pl, "float hurt", b.x, b.y, `−${dano}<small>UPTIME</small>`);
  fl.animate([{ transform: "translate(-50%,-30%) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-70%) scale(1.1)", opacity: 1, offset: .25 }, { transform: "translate(-50%,-150%)", opacity: 0 }], { duration: 950, fill: "forwards" });
  await wait(250);
  pl.classList.remove("hurtflash");
  await wait(700);
  leds.forEach((l) => l.classList.remove("on"));
}

/* ================= sprites ================= */
function drawSprites(root) {
  root.querySelectorAll("canvas[data-boss]").forEach((cv) => {
    const b = NIVEIS[+cv.dataset.boss].boss;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 12, 12);
    b.px.forEach((row, y) => {
      for (let x = 0; x < 12; x++) {
        const ch = row[x] || ".";
        if (ch === ".") continue;
        ctx.fillStyle = ch === "k" ? "#0b0f15" : (b.cores[ch] || b.cores.a);
        ctx.fillRect(x, y, 1, 1);
      }
    });
  });
}
const sprite = (i, cls = "") => `<canvas class="${cls}" width="12" height="12" data-boss="${i}" role="img" aria-label="${esc(NIVEIS[i].boss.nome)}"></canvas>`;
