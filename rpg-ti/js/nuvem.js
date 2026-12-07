/* =====================================================================
 * CONTAS NA NUVEM (Supabase)
 * ---------------------------------------------------------------------
 * Login, perfil, histórico, ranking e recordes do evento semanal ficam no
 * Supabase, então a mesma conta funciona em qualquer navegador ou computador.
 * O jogo fala direto com a API REST do Supabase (Auth + RPCs do Postgres);
 * as regras de gravação ficam em funções do banco (supabase/migrations).
 * O nome de usuário vira um e-mail interno derivado do nome (hash), que
 * nunca recebe mensagens: o jogador só vê usuário e senha.
 *
 * Ligações: usa SUPABASE_URL e SUPABASE_KEY de js/config.js. Quem chama Auth:
 * js/conta.js (entrar, sair, salvar partida, ranking) e js/ringue-regras.js (recordes do evento).
 * ===================================================================== */
"use strict";

const NOME_RE = /^[\p{L}\p{N}._-]{3,20}$/u, SENHA_MIN = 6;
function validarConta(nome, senha) {
  if (typeof nome !== "string" || !NOME_RE.test(nome.trim())) return "O nome de usuário precisa ter de 3 a 20 caracteres: letras, números, ponto, hífen ou sublinhado.";
  if (typeof senha !== "string" || senha.length < SENHA_MIN) return `A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`;
  if (senha.length > 72) return "A senha pode ter no máximo 72 caracteres.";
  return null;
}
const Auth = (() => {
  const SES = "masmorra-sessao-nuvem";
  const SEM_REDE = "Não foi possível falar com o servidor. Confira a sua internet e tente de novo.";
  let ses = null, lembrar = true;

  function guardar(s) {
    ses = s;
    try {
      localStorage.removeItem(SES); sessionStorage.removeItem(SES);
      if (s) (lembrar ? localStorage : sessionStorage).setItem(SES, JSON.stringify(s));
    } catch (e) { /* sem armazenamento: a sessão vale só enquanto a página estiver aberta */ }
  }
  function recuperar() {
    try {
      const l = localStorage.getItem(SES), t = l || sessionStorage.getItem(SES);
      if (t) { ses = JSON.parse(t); lembrar = !!l; }
    } catch (e) { ses = null; }
  }
  const sessaoDe = (d) => ({ access_token: d.access_token, refresh_token: d.refresh_token,
    expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600) });

  async function emailDe(nome) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nome.trim().toLowerCase()));
    return "j" + [...new Uint8Array(b)].slice(0, 20).map((x) => x.toString(16).padStart(2, "0")).join("") + "@jogadores.masmorra-do-deploy.vercel.app";
  }
  async function chamar(caminho, { method = "POST", corpo, token } = {}) {
    const h = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
    if (token) h.Authorization = `Bearer ${token}`;
    let r;
    try { r = await fetch(SUPABASE_URL + caminho, { method, headers: h, body: corpo == null ? undefined : JSON.stringify(corpo) }); }
    catch (e) { return { ok: false, status: 0, d: null }; }
    let d = null;
    try { const t = await r.text(); d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
    return { ok: r.ok, status: r.status, d };
  }
  async function tokenValido() {
    if (!ses) return null;
    if (Date.now() / 1000 < ses.expires_at - 60) return ses.access_token;
    const r = await chamar("/auth/v1/token?grant_type=refresh_token", { corpo: { refresh_token: ses.refresh_token } });
    if (r.status === 0) return null;          /* sem rede: mantém a sessão para tentar depois */
    if (!r.ok) { guardar(null); return null; } /* sessão revogada ou expirada */
    guardar(sessaoDe(r.d));
    return ses.access_token;
  }
  async function rpc(fn, args) {
    const token = await tokenValido();
    if (!token) return { ok: false, error: ses ? SEM_REDE : "Sua sessão expirou. Entre de novo." };
    const r = await chamar(`/rest/v1/rpc/${fn}`, { corpo: args || {}, token });
    if (r.ok) return { ok: true, d: r.d };
    if (r.status === 0) return { ok: false, error: SEM_REDE };
    return { ok: false, error: (r.d && r.d.message) || "O servidor recusou a operação." };
  }
  const motivo = (d) => String((d && (d.error_code || d.code || d.error)) || "");
  async function entrarCom(d) {
    if (!d || !d.access_token) return { ok: false, error: "O servidor não abriu a sessão. Tente entrar de novo." };
    guardar(sessaoDe(d));
    const p = await rpc("meu_perfil");
    return p.ok ? { ok: true, user: p.d } : p;
  }

  return {
    kind: "nuvem",
    async register({ name, password, remember }) {
      const erro = validarConta(name, password);
      if (erro) return { ok: false, error: erro };
      lembrar = !!remember;
      const r = await chamar("/auth/v1/signup", { corpo: { email: await emailDe(name), password, data: { name: name.trim() } } });
      if (r.status === 0) return { ok: false, error: SEM_REDE };
      if (!r.ok) {
        const m = motivo(r.d);
        if (m.includes("already") || m === "user_already_exists" || m === "email_exists") return { ok: false, error: "Já existe uma conta com esse nome." };
        if (r.status === 429 || m.includes("rate")) return { ok: false, error: "Muitas tentativas seguidas. Espere um minuto e tente de novo." };
        if (m.includes("weak_password")) return { ok: false, error: "Essa senha é fraca demais. Use uma senha mais longa." };
        return { ok: false, error: "Não foi possível criar a conta agora. Tente de novo em instantes." };
      }
      /* sem sessão = o projeto ainda pede confirmação de e-mail */
      if (!r.d || !r.d.access_token) return { ok: false, error: "A conta foi criada, mas o servidor ainda exige confirmação de e-mail. Avise o administrador do jogo." };
      return entrarCom(r.d);
    },
    async login({ name, password, remember }) {
      lembrar = !!remember;
      const r = await chamar("/auth/v1/token?grant_type=password", { corpo: { email: await emailDe(String(name || "")), password: String(password || "") } });
      if (r.status === 0) return { ok: false, error: SEM_REDE };
      if (!r.ok) {
        if (r.status === 429) return { ok: false, error: "Muitas tentativas seguidas. Espere um minuto e tente de novo." };
        return { ok: false, error: "Usuário ou senha incorretos." };
      }
      return entrarCom(r.d);
    },
    async logout() {
      const token = ses && Date.now() / 1000 < ses.expires_at ? ses.access_token : null;
      if (token) await chamar("/auth/v1/logout", { token });
      guardar(null);
      return { ok: true };
    },
    async current() {
      if (!ses) recuperar();
      if (!ses) return { ok: true, user: null };
      const p = await rpc("meu_perfil");
      if (p.ok && p.d) return { ok: true, user: p.d };
      if (!ses) return { ok: true, user: null };
      return { ok: false, user: null, error: p.error };
    },
    async saveResult(r) {
      const p = await rpc("salvar_partida", { p_score: Math.max(0, Math.floor(r.score || 0)), p_cleared: r.cleared, p_win: !!r.win, p_cls: String(r.cls || "") });
      return p.ok ? { ok: true, user: p.d.user, newBest: !!p.d.new_best } : p;
    },
    async ranking() {
      const p = await rpc("ranking_geral");
      return p.ok ? { ok: true, ranking: p.d || [] } : p;
    },
    async recordesEvento(semana) {
      const p = await rpc("meus_recordes_evento", { p_semana: semana });
      return p.ok ? { ok: true, recordes: p.d || [] } : p;
    },
    async salvarEvento(x) {
      const p = await rpc("salvar_evento", { p_semana: x.semana, p_evento: x.evento, p_nivel: x.nivel, p_pontos: Math.max(0, Math.floor(x.score || 0)), p_ko: !!x.ko, p_combo: Math.max(0, Math.floor(x.combo || 0)) });
      return p.ok ? { ok: true, newBest: !!p.d } : p;
    },
    async rankingEvento(semana) {
      const p = await rpc("ranking_evento", { p_semana: semana });
      return p.ok ? { ok: true, ranking: p.d || [] } : p;
    }
  };
})();
