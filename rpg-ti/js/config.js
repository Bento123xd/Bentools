/* =====================================================================
 * CONFIGURAÇÃO GERAL
 * ---------------------------------------------------------------------
 * Valores que mudam de uma versão para outra ou de um ambiente para outro.
 * Primeiro script carregado por index.html: todos os outros podem usar estas constantes.
 *
 * Ligações:
 *   VERSAO          → deve ser igual à "version" de package.json (npm test e npm run montar conferem);
 *                     usada em js/telas.js para montar os links de download da release.
 *   SUPABASE_*      → usados por js/nuvem.js. A chave é a pública (publishable): pode ficar no
 *                     navegador, porque as regras de acesso estão no banco (supabase/migrations).
 *   IS_DESKTOP      → verdadeiro no app instalado: desktop/preload.js cria window.masmorraDesktop.
 * ===================================================================== */
"use strict";

const VERSAO = "1.5.2";
const RELEASES = "https://github.com/Bento123xd/Bentools/releases";

const SUPABASE_URL = "https://nanswqmmxdnlxlbljqlv.supabase.co";
const SUPABASE_KEY = "sb_publishable_Y_ST_rVjRaguIN9BZgBC2w_1hUb1Hun";

const IS_DESKTOP = !!window.masmorraDesktop;
const ONDE = IS_DESKTOP ? "neste computador" : "neste navegador";
