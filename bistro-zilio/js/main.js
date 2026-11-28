/* =========================================================
   Bistrô e Conveniência Zilio — scripts
   Sem bibliotecas externas.
   ========================================================= */

/* ---------------------------------------------------------
   CONFIGURAÇÃO — preencha aqui e todos os botões do site
   são atualizados de uma vez.
   --------------------------------------------------------- */
const CONFIG = {
  // [LINK DO IFOOD] Cole o link da loja no iFood, ex.: "https://www.ifood.com.br/delivery/porto-alegre-rs/..."
  ifoodUrl: "",

  // [ADICIONAR WHATSAPP] Só números, com 55 + DDD, ex.: "5551999999999"
  whatsappNumero: "",
  // Como o número aparece escrito no site, ex.: "(51) 99999-9999"
  whatsappTexto: "",
  // Mensagem que já abre escrita no WhatsApp
  whatsappMensagem: "Olá! Vim pelo site do Bistrô Zilio.",

  // Arquivo do logo. Se existir, substitui o logo provisório feito em CSS.
  logoArquivo: "assets/img/logo.png",

  // Fuso horário usado no aviso "Aberto agora"
  fuso: "America/Sao_Paulo",
};

/* ---------- Menu do celular ---------- */
(function nav() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("menu-principal");
  if (!toggle || !menu) return;

  const close = () => {
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
  };

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    menu.classList.toggle("is-open", !open);
  });

  menu.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();

/* ---------- Abas do cardápio ---------- */
(function tabs() {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return;

  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
  });
})();

/* ---------- Links do iFood e WhatsApp ---------- */
(function links() {
  const setup = (selector, url, label) => {
    document.querySelectorAll(selector).forEach((a) => {
      if (url) {
        a.href = url;
        a.classList.remove("is-placeholder", "is-missing-link");
        return;
      }
      // Link ainda não informado: mantém o marcador e evita ir para o topo da página.
      a.classList.add("is-missing-link");
      a.removeAttribute("target");
      a.title = `${label} ainda não adicionado`;
      a.addEventListener("click", (e) => e.preventDefault());
    });
  };

  setup("[data-ifood]", CONFIG.ifoodUrl, "Link do iFood");

  const wa = CONFIG.whatsappNumero.replace(/\D/g, "");
  const waUrl = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(CONFIG.whatsappMensagem)}` : "";
  setup("[data-whatsapp]", waUrl, "WhatsApp");

  if (CONFIG.ifoodUrl) {
    document.querySelectorAll(".contact[data-ifood] .contact__value").forEach((el) => { el.textContent = "Pedir agora"; });
  }
  if (wa && CONFIG.whatsappTexto) {
    document.querySelectorAll("[data-whatsapp] .contact__value").forEach((el) => { el.textContent = CONFIG.whatsappTexto; });
  }
})();

/* ---------- Logo: usa o arquivo real se existir ---------- */
(function logo() {
  const img = new Image();
  img.onload = () => {
    document.querySelectorAll("[data-logo]").forEach((el) => {
      const copy = img.cloneNode();
      copy.alt = "";
      el.appendChild(copy);
      el.classList.add("has-image");
    });
  };
  img.src = CONFIG.logoArquivo;
})();

/* ---------- Horários: destaca o dia e mostra "Aberto agora" ---------- */
(function hours() {
  const list = document.querySelector("[data-hours]");
  const status = document.querySelector("[data-open-status]");
  if (!list) return;

  const toMin = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + (m || 0);
  };
  const fmt = (hhmm) => {
    const [h, m] = hhmm.split(":");
    return m === "00" ? `${Number(h)}h` : `${Number(h)}h${m}`;
  };

  // Data e hora atuais em Porto Alegre, independente do fuso do visitante
  let day, minutes;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: CONFIG.fuso, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    minutes = Number(get("hour")) * 60 + Number(get("minute"));
  } catch (_) {
    const now = new Date();
    day = now.getDay();
    minutes = now.getHours() * 60 + now.getMinutes();
  }

  const rows = Array.from(list.querySelectorAll("li[data-day]"));
  const rowFor = (d) => rows.find((r) => Number(r.dataset.day) === d);
  const today = rowFor(day);
  if (today) today.classList.add("is-today");
  if (!status) return;

  const isOpenRow = (r) => r && !r.hasAttribute("data-closed") && r.dataset.open && r.dataset.close;

  if (isOpenRow(today) && minutes >= toMin(today.dataset.open) && minutes < toMin(today.dataset.close)) {
    status.textContent = `Aberto agora · fecha às ${fmt(today.dataset.close)}`;
    status.classList.add("is-open");
    return;
  }

  // Fechado: procura a próxima abertura
  let msg = "Fechado agora";
  if (isOpenRow(today) && minutes < toMin(today.dataset.open)) {
    msg += ` · abre hoje às ${fmt(today.dataset.open)}`;
  } else {
    const nomes = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      const r = rowFor(d);
      if (isOpenRow(r)) {
        msg += ` · abre ${i === 1 ? "amanhã" : nomes[d]} às ${fmt(r.dataset.open)}`;
        break;
      }
    }
  }
  status.textContent = msg;
  status.classList.add("is-closed");
})();

/* ---------- Ano no rodapé ---------- */
document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
