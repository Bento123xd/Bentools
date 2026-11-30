"use strict";

const { app, BrowserWindow, ipcMain, shell, Menu, Notification, net } = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");
const crypto = require("crypto");
const { spawn } = require("child_process");

/* ================= contas locais =================
 * As contas ficam em <userData>/contas.json, só neste computador.
 * Senhas nunca são gravadas: guardamos sal + hash scrypt.
 */
const NOME_RE = /^[\p{L}\p{N}._-]{3,20}$/u;
const SENHA_MIN = 6;
const HIST_MAX = 20;

const dataFile = () => path.join(app.getPath("userData"), "contas.json");

function load() {
  try {
    const d = JSON.parse(fs.readFileSync(dataFile(), "utf8"));
    if (d && typeof d === "object" && d.users) return d;
  } catch (e) { /* primeiro uso ou arquivo ilegível */ }
  return { version: 1, users: {}, session: null };
}

function save(d) {
  const file = dataFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(d, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file);
}

const hashSenha = (senha, salt) =>
  crypto.scryptSync(senha, Buffer.from(salt, "hex"), 64, { N: 16384, r: 8, p: 1 }).toString("hex");

function confere(senha, u) {
  const a = Buffer.from(hashSenha(senha, u.salt), "hex");
  const b = Buffer.from(u.hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const publico = (u) => u && ({ name: u.name, best: u.best, games: u.games, wins: u.wins, history: u.history, createdAt: u.createdAt });
const chave = (nome) => String(nome || "").trim().toLowerCase();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

let atual = null; // chave do usuário logado

function validar(nome, senha) {
  if (typeof nome !== "string" || !NOME_RE.test(nome.trim()))
    return "O nome de usuário precisa ter de 3 a 20 caracteres: letras, números, ponto, hífen ou sublinhado.";
  if (typeof senha !== "string" || senha.length < SENHA_MIN)
    return `A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`;
  if (senha.length > 200) return "A senha é longa demais.";
  return null;
}

const api = {
  async register({ name, password, remember }) {
    const erro = validar(name, password);
    if (erro) return { ok: false, error: erro };
    const d = load();
    const k = chave(name);
    if (d.users[k]) return { ok: false, error: "Já existe uma conta com esse nome neste computador." };
    const salt = crypto.randomBytes(16).toString("hex");
    d.users[k] = { name: name.trim(), salt, hash: hashSenha(password, salt), createdAt: new Date().toISOString(), best: 0, games: 0, wins: 0, history: [] };
    d.session = remember ? k : null;
    save(d);
    atual = k;
    return { ok: true, user: publico(d.users[k]) };
  },

  async login({ name, password, remember }) {
    const d = load();
    const u = d.users[chave(name)];
    if (!u || typeof password !== "string" || !confere(password, u)) {
      await espera(600); // atrasa tentativas em sequência
      return { ok: false, error: "Usuário ou senha incorretos." };
    }
    atual = chave(name);
    d.session = remember ? atual : null;
    save(d);
    return { ok: true, user: publico(u) };
  },

  async logout() {
    const d = load();
    d.session = null;
    save(d);
    atual = null;
    return { ok: true };
  },

  async current() {
    if (!atual) {
      const d = load();
      if (d.session && d.users[d.session]) atual = d.session;
    }
    const d = load();
    return { ok: true, user: atual ? publico(d.users[atual]) : null };
  },

  async saveResult(r) {
    if (!atual) return { ok: false, error: "Entre na sua conta para salvar o resultado." };
    const d = load();
    const u = d.users[atual];
    if (!u) return { ok: false, error: "Conta não encontrada." };
    const score = Math.max(0, Math.floor(Number(r && r.score) || 0));
    const nivel = Math.max(-1, Math.min(3, Math.floor(Number(r && r.cleared))));
    const vitoria = !!(r && r.win);
    const novoRecorde = score > u.best;
    u.games += 1;
    if (vitoria) u.wins += 1;
    if (novoRecorde) u.best = score;
    u.history.unshift({ score, cleared: Number.isFinite(nivel) ? nivel : -1, win: vitoria, cls: String((r && r.cls) || "").slice(0, 10), date: new Date().toISOString() });
    u.history = u.history.slice(0, HIST_MAX);
    save(d);
    return { ok: true, user: publico(u), newBest: novoRecorde };
  },

  async ranking() {
    const d = load();
    const lista = Object.values(d.users)
      .filter((u) => u.games > 0)
      .sort((a, b) => b.best - a.best)
      .slice(0, 5)
      .map((u) => ({ name: u.name, best: u.best, wins: u.wins }));
    return { ok: true, ranking: lista };
  }
};

for (const [nome, fn] of Object.entries(api)) {
  ipcMain.handle(`auth:${nome}`, async (_e, arg) => {
    try { return await fn(arg || {}); }
    catch (err) { return { ok: false, error: "Não foi possível acessar os dados das contas neste computador." }; }
  });
}

/* ================= atualização automática =================
 * Consulta as releases rpg-ti-vX.Y.Z do GitHub. Se houver versão nova, o jogo
 * mostra um aviso; ao clicar em "Atualizar agora" o instalador é baixado,
 * conferido (tamanho e SHA-256) e executado:
 *   Windows: o instalador roda em modo silencioso e reabre o jogo (/ABRIR).
 *   Linux (.deb): pkexec pede a senha do usuário e o apt instala o pacote;
 *                 depois o jogo reabre sozinho.
 */
const REPO = "Bento123xd/Bentools";
const API_RELEASES = process.env.MASMORRA_RELEASES_API || `https://api.github.com/repos/${REPO}/releases?per_page=30`;
const PAGINA_RELEASES = `https://github.com/${REPO}/releases`;
const INTERVALO_CHECAGEM = 6 * 60 * 60 * 1000;

let upd = { fase: "nada" }; // nada | disponivel | baixando | instalando | erro
let novaRelease = null;
let janela = null;
let avisouVersao = null;

const numeros = (v) => String(v).replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0);
function maisNova(a, b) {
  const x = numeros(a), y = numeros(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

// Onde o jogo foi instalado define qual arquivo baixar. Rodando com "npm start"
// (sem instalar) não há atualização.
function alvoDaPlataforma() {
  if (!app.isPackaged) return null;
  if (process.platform === "win32") return { re: /^Masmorra-do-Deploy-Setup-[\d.]+\.exe$/, ext: ".exe" };
  if (process.platform === "linux" && process.execPath.startsWith("/opt/") && process.arch === "x64")
    return { re: /^masmorra-do-deploy_[\d.]+_amd64\.deb$/, ext: ".deb" };
  return null;
}

function mudar(novo) {
  upd = { ...novo, atual: app.getVersion(), pagina: novaRelease ? novaRelease.pagina : PAGINA_RELEASES };
  if (janela && !janela.isDestroyed()) janela.webContents.send("upd:estado", upd);
}

async function procurarAtualizacao() {
  const alvo = alvoDaPlataforma();
  if (!alvo || ["baixando", "instalando"].includes(upd.fase)) return upd;
  try {
    const r = await net.fetch(API_RELEASES, { headers: { Accept: "application/vnd.github+json", "User-Agent": "masmorra-do-deploy" } });
    if (!r.ok) throw new Error(`GitHub respondeu ${r.status}`);
    const lista = await r.json();
    let melhor = null;
    for (const rel of Array.isArray(lista) ? lista : []) {
      const m = /^rpg-ti-v(\d+\.\d+\.\d+)$/.exec(rel.tag_name || "");
      if (!m || rel.draft || rel.prerelease) continue;
      const arq = (rel.assets || []).find((a) => alvo.re.test(a.name));
      if (!arq) continue; // release ainda sem instalador (o CI anexa depois dos testes)
      if (!melhor || maisNova(m[1], melhor.versao))
        melhor = { versao: m[1], pagina: rel.html_url, nome: arq.name, url: arq.browser_download_url, tamanho: arq.size, digest: arq.digest || null };
    }
    if (melhor && maisNova(melhor.versao, app.getVersion())) {
      novaRelease = melhor;
      if (!(["adiada", "erro"].includes(upd.fase) && upd.versao === melhor.versao)) mudar({ fase: "disponivel", versao: melhor.versao });
      if (avisouVersao !== melhor.versao && Notification.isSupported()) {
        avisouVersao = melhor.versao;
        const n = new Notification({ title: "Masmorra do Deploy", body: `A versão ${melhor.versao} está disponível. Clique para abrir o jogo e atualizar.`, icon: path.join(__dirname, "icon.png") });
        n.on("click", () => { if (janela && !janela.isDestroyed()) { if (janela.isMinimized()) janela.restore(); janela.show(); janela.focus(); } });
        n.show();
      }
    }
  } catch (e) { /* sem internet ou GitHub fora do ar: tenta de novo mais tarde */ }
  return upd;
}

async function baixar(rel, destino) {
  const r = await net.fetch(rel.url, { headers: { "User-Agent": "masmorra-do-deploy" } });
  if (!r.ok || !r.body) throw new Error(`o download falhou (código ${r.status})`);
  const total = rel.tamanho || Number(r.headers.get("content-length")) || 0;
  const hash = crypto.createHash("sha256");
  const out = fs.createWriteStream(destino, { mode: 0o644 });
  const leitor = r.body.getReader();
  let feito = 0, ultimo = -1;
  try {
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      const pedaco = Buffer.from(value);
      hash.update(pedaco);
      feito += pedaco.length;
      if (!out.write(pedaco)) await new Promise((ok) => out.once("drain", ok));
      const pct = total ? Math.floor((feito / total) * 100) : 0;
      if (pct !== ultimo) { ultimo = pct; mudar({ fase: "baixando", versao: rel.versao, pct }); }
    }
  } finally {
    await new Promise((ok) => out.end(ok));
  }
  if (rel.tamanho && feito !== rel.tamanho) throw new Error("o arquivo baixado está incompleto");
  if (rel.digest && rel.digest.startsWith("sha256:") && rel.digest.slice(7) !== hash.digest("hex"))
    throw new Error("o arquivo baixado não confere com o publicado");
}

function executar(cmd, args) {
  return new Promise((ok) => {
    let saida = "";
    const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    p.stdout.on("data", (d) => { saida += d; });
    p.stderr.on("data", (d) => { saida += d; });
    p.on("error", (e) => ok({ codigo: -1, saida: String(e) }));
    p.on("close", (codigo) => ok({ codigo, saida }));
  });
}

async function instalarAtualizacao() {
  const rel = novaRelease;
  if (!rel || !["disponivel", "erro"].includes(upd.fase)) return upd;
  const alvo = alvoDaPlataforma();
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "masmorra-atualizacao-"));
  fs.chmodSync(pasta, 0o755);
  const arquivo = path.join(pasta, rel.nome);
  try {
    mudar({ fase: "baixando", versao: rel.versao, pct: 0 });
    await baixar(rel, arquivo);
    if (alvo.ext === ".exe") {
      mudar({ fase: "instalando", versao: rel.versao });
      // O instalador fecha o jogo, instala por cima e reabre (/ABRIR).
      spawn(arquivo, ["/S", "/ABRIR"], { detached: true, stdio: "ignore" }).unref();
      setTimeout(() => app.exit(0), 1500);
      return upd;
    }
    mudar({ fase: "instalando", versao: rel.versao, senha: true });
    const r = await executar("pkexec", ["apt-get", "install", "-y", "--allow-downgrades", arquivo]);
    fs.rmSync(pasta, { recursive: true, force: true });
    if (r.codigo === 0) {
      app.relaunch();
      app.exit(0);
      return upd;
    }
    const naoAutorizou = r.codigo === 126 || r.codigo === 127;
    throw new Error(r.codigo === -1 ? "o pkexec não foi encontrado neste sistema"
      : naoAutorizou ? "a instalação não foi autorizada (a janela de senha foi fechada ou não abriu)"
      : "o apt não conseguiu instalar o pacote");
  } catch (e) {
    fs.rmSync(pasta, { recursive: true, force: true });
    mudar({ fase: "erro", versao: rel.versao, erro: e.message || String(e) });
  }
  return upd;
}

ipcMain.handle("upd:estado", () => ({ ...upd, atual: app.getVersion() }));
ipcMain.handle("upd:procurar", () => procurarAtualizacao());
ipcMain.handle("upd:instalar", () => instalarAtualizacao());
ipcMain.handle("upd:adiar", () => { if (upd.fase === "disponivel" || upd.fase === "erro") mudar({ fase: "adiada", versao: upd.versao }); return upd; });

/* ================= janela ================= */
const RAIZ = path.join(__dirname, "..");

function criarJanela() {
  const win = new BrowserWindow({
    width: 1200,
    height: 880,
    minWidth: 420,
    minHeight: 600,
    backgroundColor: "#0e131b",
    title: "Masmorra do Deploy",
    icon: path.join(__dirname, "icon.png"),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });

  const fontes = fs.readFileSync(path.join(__dirname, "fonts", "fonts.css"), "utf8");
  win.webContents.on("dom-ready", () => { win.webContents.insertCSS(fontes); });

  // links externos abrem no navegador; a janela do jogo nunca navega para fora
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("file://")) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); }
  });

  win.once("ready-to-show", () => win.show());
  win.loadFile(path.join(RAIZ, "index.html"));
  janela = win;
  if (process.env.MASMORRA_SMOKE) autoTeste(win, process.env.MASMORRA_SMOKE);
  else win.webContents.once("did-finish-load", () => {
    setTimeout(procurarAtualizacao, 3000);
    setInterval(procurarAtualizacao, INTERVALO_CHECAGEM);
  });
  return win;
}

/* Autoteste usado no CI: abre o jogo, espera a tela de login aparecer (ou não),
 * grava o resultado no arquivo indicado por MASMORRA_SMOKE e fecha o app. */
function autoTeste(win, arquivo) {
  const fim = (ok, msg) => {
    try { fs.writeFileSync(arquivo, `${ok ? "SMOKE OK" : "SMOKE FALHOU"} ${msg}\n`); } catch (e) { /* sem arquivo, vale o código de saída */ }
    app.exit(ok ? 0 : 1);
  };
  const limite = Date.now() + 30000;
  win.webContents.once("did-finish-load", function verifica() {
    win.webContents.executeJavaScript(
      `(() => ({ login: !!document.querySelector("#authForm"), dlc: typeof document.title === "string" && document.documentElement.innerHTML.includes("Ringue"), fontes: document.fonts ? document.fonts.size : 0 }))()`
    ).then((r) => {
      if (r.login) return fim(true, JSON.stringify({ ...r, versao: app.getVersion() }));
      if (Date.now() > limite) return fim(false, JSON.stringify(r));
      setTimeout(verifica, 500);
    }).catch((e) => fim(false, String(e)));
  });
  setTimeout(() => fim(false, "tempo esgotado"), 45000);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    const [w] = BrowserWindow.getAllWindows();
    if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    criarJanela();
    app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) criarJanela(); });
  });
  app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
}
