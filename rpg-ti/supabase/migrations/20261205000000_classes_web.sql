-- Novas classes do jogo principal: Front-end, JavaScript e Back-end.
-- As classes antigas continuam aceitas para preservar o histórico das partidas.
alter table public.partidas drop constraint partidas_classe_check;
alter table public.partidas add constraint partidas_classe_check
  check (classe in ('front', 'js', 'back', 'infra', 'dev', 'redes'));
