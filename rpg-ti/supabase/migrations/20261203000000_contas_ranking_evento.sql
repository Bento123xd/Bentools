-- Masmorra do Deploy: contas, histórico, ranking e evento semanal.
--
-- O login usa o Supabase Auth. O jogo cria cada conta com um e-mail interno
-- derivado do nome de usuário e manda o nome em raw_user_meta_data.name.
-- Nenhuma tabela é acessível direto pela API: tudo passa pelas funções abaixo
-- (security definer), que validam os dados e só agem sobre auth.uid().

create table public.perfis (
  id          uuid primary key references auth.users (id) on delete cascade,
  nome        text not null check (char_length(nome) between 3 and 20 and nome !~ '[[:space:][:cntrl:]<>&"'']'),
  nome_chave  text not null unique,
  recorde     integer not null default 0 check (recorde >= 0),
  partidas    integer not null default 0 check (partidas >= 0),
  vitorias    integer not null default 0 check (vitorias >= 0),
  criado_em   timestamptz not null default now()
);

create table public.partidas (
  id          bigint generated always as identity primary key,
  usuario     uuid not null references public.perfis (id) on delete cascade,
  pontos      integer not null check (pontos between 0 and 100000),
  nivel       smallint not null check (nivel between -1 and 3),
  vitoria     boolean not null,
  classe      text not null check (classe in ('infra', 'dev', 'redes')),
  criado_em   timestamptz not null default now()
);
create index partidas_usuario_data on public.partidas (usuario, criado_em desc);

create table public.evento_recordes (
  usuario     uuid not null references public.perfis (id) on delete cascade,
  semana      date not null,
  evento      text not null check (evento ~ '^[a-z-]{3,40}$'),
  nivel       smallint not null check (nivel between 0 and 3),
  pontos      integer not null check (pontos between 0 and 100000),
  ko          boolean not null default false,
  combo       integer not null default 0 check (combo between 0 and 500),
  atualizado  timestamptz not null default now(),
  primary key (usuario, semana, nivel)
);
create index evento_recordes_semana on public.evento_recordes (semana);
create index profiles_recorde on public.perfis (recorde desc) where partidas > 0;

alter table public.perfis enable row level security;
alter table public.partidas enable row level security;
alter table public.evento_recordes enable row level security;
revoke all on public.perfis, public.partidas, public.evento_recordes from anon, authenticated;

-- Cria o perfil junto com a conta. Nome repetido (sem diferenciar maiúsculas)
-- já é barrado pelo e-mail interno; o unique de nome_chave é a segunda trava.
create function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_nome text := btrim(coalesce(new.raw_user_meta_data ->> 'name', ''));
begin
  insert into public.perfis (id, nome, nome_chave) values (new.id, v_nome, lower(v_nome));
  return new;
end $$;
revoke execute on function public.criar_perfil() from public, anon, authenticated;

create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.criar_perfil();

-- Semana do evento: começa na segunda-feira, 00:00 de Brasília.
create function public.semana_atual() returns date
language sql stable set search_path = '' as $$
  select date_trunc('week', now() at time zone 'America/Sao_Paulo')::date
$$;

create function public.meu_perfil() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'name', p.nome, 'best', p.recorde, 'games', p.partidas, 'wins', p.vitorias,
    'history', coalesce((
      select json_agg(json_build_object('score', h.pontos, 'cleared', h.nivel, 'win', h.vitoria, 'cls', h.classe, 'date', h.criado_em) order by h.criado_em desc)
      from (select * from public.partidas where usuario = p.id order by criado_em desc limit 20) h
    ), '[]'::json))
  from public.perfis p
  where p.id = auth.uid()
$$;

create function public.salvar_partida(p_score integer, p_cleared integer, p_win boolean, p_cls text) returns json
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_ant integer;
begin
  if v_uid is null then raise exception 'Entre na sua conta para salvar o resultado.'; end if;
  select recorde into v_ant from public.perfis where id = v_uid for update;
  if not found then raise exception 'Conta não encontrada.'; end if;
  insert into public.partidas (usuario, pontos, nivel, vitoria, classe)
    values (v_uid, least(greatest(coalesce(p_score, 0), 0), 100000), least(greatest(coalesce(p_cleared, -1), -1), 3), coalesce(p_win, false), p_cls);
  update public.perfis
     set partidas = partidas + 1,
         vitorias = vitorias + (case when p_win then 1 else 0 end),
         recorde  = greatest(recorde, least(greatest(coalesce(p_score, 0), 0), 100000))
   where id = v_uid;
  return json_build_object('user', public.meu_perfil(), 'new_best', coalesce(p_score, 0) > v_ant);
end $$;

create function public.ranking_geral() returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('name', r.nome, 'best', r.recorde, 'wins', r.vitorias)), '[]'::json)
  from (select nome, recorde, vitorias from public.perfis where partidas > 0 order by recorde desc, criado_em limit 5) r
$$;

-- Aceita a semana atual e, nas 2 primeiras horas de uma semana nova, a anterior
-- (para não perder uma partida que terminou depois da virada).
create function public.salvar_evento(p_semana date, p_evento text, p_nivel integer, p_pontos integer, p_ko boolean, p_combo integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_atual date := public.semana_atual();
  v_ant integer;
begin
  if v_uid is null then raise exception 'Entre na sua conta para salvar o recorde.'; end if;
  if p_semana is distinct from v_atual
     and not (p_semana = v_atual - 7 and now() at time zone 'America/Sao_Paulo' < v_atual + interval '2 hours') then
    raise exception 'Esse evento já terminou.';
  end if;
  select pontos into v_ant from public.evento_recordes where usuario = v_uid and semana = p_semana and nivel = p_nivel;
  insert into public.evento_recordes as e (usuario, semana, evento, nivel, pontos, ko, combo)
    values (v_uid, p_semana, p_evento, p_nivel, least(greatest(coalesce(p_pontos, 0), 0), 100000), coalesce(p_ko, false), least(greatest(coalesce(p_combo, 0), 0), 500))
  on conflict (usuario, semana, nivel) do update
    set pontos = greatest(e.pontos, excluded.pontos),
        ko = e.ko or excluded.ko,
        combo = greatest(e.combo, excluded.combo),
        atualizado = now();
  return v_ant is null or coalesce(p_pontos, 0) > v_ant;
end $$;

create function public.meus_recordes_evento(p_semana date) returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('nivel', nivel, 'pontos', pontos, 'ko', ko, 'combo', combo) order by nivel), '[]'::json)
  from public.evento_recordes
  where usuario = auth.uid() and semana = p_semana
$$;

create function public.ranking_evento(p_semana date) returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('name', r.nome, 'pontos', r.total, 'kos', r.kos) order by r.total desc), '[]'::json)
  from (
    select p.nome, sum(e.pontos)::integer as total, count(*) filter (where e.ko)::integer as kos
    from public.evento_recordes e join public.perfis p on p.id = e.usuario
    where e.semana = p_semana
    group by p.id, p.nome
    order by total desc, min(e.atualizado)
    limit 5
  ) r
$$;

revoke execute on function public.semana_atual(), public.meu_perfil(), public.salvar_partida(integer, integer, boolean, text),
  public.ranking_geral(), public.salvar_evento(date, text, integer, integer, boolean, integer),
  public.meus_recordes_evento(date), public.ranking_evento(date) from public, anon;
grant execute on function public.meu_perfil(), public.salvar_partida(integer, integer, boolean, text),
  public.ranking_geral(), public.salvar_evento(date, text, integer, integer, boolean, integer),
  public.meus_recordes_evento(date), public.ranking_evento(date) to authenticated;
grant execute on function public.semana_atual() to authenticated;
