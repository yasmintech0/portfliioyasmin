-- =====================================================================
-- Portfólio Digital SESI/SENAI: banco de dados (Supabase / PostgreSQL)
-- Rode este arquivo inteiro no SQL Editor do Supabase, uma única vez.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Quem pode editar o site (só a dona do portfólio)
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------
-- Perfil (linha única): dados do "Quem Sou Eu" e do topo do site
-- ---------------------------------------------------------------------
create table if not exists public.perfil (
  id            int primary key default 1 check (id = 1),
  nome          text not null default 'Seu nome completo',
  apelido       text default '',
  serie         text default '3º ano',
  turma         text default '',
  curso         text default 'Técnico em Informática',
  itinerario    text default 'Itinerário Integrado SESI/SENAI',
  ano_letivo    text default '2026',
  escola        text default 'SESI/SENAI Alagoas',
  apresentacao  text default '',
  foto_url      text default '',
  email         text default '',
  github_url    text default '',
  linkedin_url  text default '',
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Seções (os 7 assuntos do roteiro)
-- ---------------------------------------------------------------------
create table if not exists public.secoes (
  id             text primary key,               -- slug usado na URL
  ordem          int  not null,
  titulo         text not null,
  periodicidade  text not null check (periodicidade in ('Anual', 'Bimestral')),
  descricao      text default '',
  oculta         boolean not null default false,   -- true = a parte some do site, o conteúdo fica guardado
  updated_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Subtítulos de cada seção
-- ---------------------------------------------------------------------
create table if not exists public.subtitulos (
  id          uuid primary key default gen_random_uuid(),
  secao_id    text not null references public.secoes (id) on delete cascade,
  ordem       int  not null default 0,
  titulo      text not null,
  dica        text default '',
  created_at  timestamptz not null default now()
);
create index if not exists subtitulos_secao_idx on public.subtitulos (secao_id, ordem);

-- ---------------------------------------------------------------------
-- Registros: o conteúdo que a aluna escreve dentro de cada subtítulo
-- ---------------------------------------------------------------------
create table if not exists public.registros (
  id            uuid primary key default gen_random_uuid(),
  subtitulo_id  uuid not null references public.subtitulos (id) on delete cascade,
  titulo        text not null default '',
  bimestre      int  check (bimestre between 1 and 4),
  disciplina    text default '',
  data_registro date,
  texto         text default '',
  imagens       jsonb not null default '[]'::jsonb,   -- [{ "url": "...", "legenda": "..." }]
  video_url     text default '',
  link_url      text default '',
  link_rotulo   text default '',
  codigo        text default '',
  linguagem     text default '',
  tecnologias   text[] not null default '{}',
  ordem         int  not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists registros_subtitulo_idx on public.registros (subtitulo_id, ordem, created_at);

-- updated_at automático
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists perfil_touch on public.perfil;
create trigger perfil_touch before update on public.perfil
  for each row execute function public.touch_updated_at();

drop trigger if exists secoes_touch on public.secoes;
create trigger secoes_touch before update on public.secoes
  for each row execute function public.touch_updated_at();

drop trigger if exists registros_touch on public.registros;
create trigger registros_touch before update on public.registros
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- RLS: qualquer pessoa lê; só a admin escreve
-- ---------------------------------------------------------------------
alter table public.admins     enable row level security;
alter table public.perfil     enable row level security;
alter table public.secoes     enable row level security;
alter table public.subtitulos enable row level security;
alter table public.registros  enable row level security;

drop policy if exists "admin ve a si mesma" on public.admins;
create policy "admin ve a si mesma" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

do $$
declare t text;
begin
  foreach t in array array['perfil', 'secoes', 'subtitulos', 'registros'] loop
    execute format('drop policy if exists "leitura publica" on public.%I', t);
    execute format('create policy "leitura publica" on public.%I for select to anon, authenticated using (true)', t);

    execute format('drop policy if exists "admin insere" on public.%I', t);
    execute format('create policy "admin insere" on public.%I for insert to authenticated with check (public.is_admin())', t);

    execute format('drop policy if exists "admin atualiza" on public.%I', t);
    execute format('create policy "admin atualiza" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);

    execute format('drop policy if exists "admin apaga" on public.%I', t);
    execute format('create policy "admin apaga" on public.%I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Storage: bucket público para as imagens
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do update set public = true;

-- Bucket público: as imagens abrem pela URL pública sem política de SELECT,
-- e assim ninguém consegue listar os arquivos do bucket.
drop policy if exists "portfolio leitura" on storage.objects;

drop policy if exists "portfolio admin envia" on storage.objects;
create policy "portfolio admin envia" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "portfolio admin atualiza" on storage.objects;
create policy "portfolio admin atualiza" on storage.objects
  for update to authenticated using (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "portfolio admin apaga" on storage.objects;
create policy "portfolio admin apaga" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio' and public.is_admin());

-- ---------------------------------------------------------------------
-- Conteúdo inicial: perfil, 7 seções e subtítulos do roteiro
-- ---------------------------------------------------------------------
insert into public.perfil (id, nome, serie, turma, curso)
values (1, 'Yasmin Alves do Rego Silva', '3º ano', 'D', 'Técnico em Informática')
on conflict (id) do nothing;

insert into public.secoes (id, ordem, titulo, periodicidade, descricao) values
  ('quem-sou-eu', 1, 'Quem Sou Eu', 'Anual',
   'Quem eu sou, em que turma estou e o que espero deste ano.'),
  ('fundamentos-teoricos', 2, 'Fundamentos Teóricos', 'Bimestral',
   'As teorias, conceitos e métodos que estudei em cada bimestre.'),
  ('participacao-nas-aulas', 3, 'Participação nas Aulas', 'Bimestral',
   'O que aconteceu em sala: discussões, atividades e como eu participei.'),
  ('projetos-e-trabalhos', 4, 'Projetos e Trabalhos', 'Bimestral',
   'Projetos, códigos, relatórios e as fotos e vídeos de cada entrega.'),
  ('reflexao-critica', 5, 'Reflexão Crítica', 'Anual',
   'O que aprendi no ano, onde uso isso e no que ainda preciso melhorar.'),
  ('conexoes-interdisciplinares', 6, 'Conexões Interdisciplinares', 'Anual',
   'Como os conteúdos do SESI e do SENAI se cruzam.'),
  ('aprendizados-para-a-vida', 7, 'Aprendizados para a Vida', 'Anual',
   'Como a escola mudou meu jeito de pensar e de lidar com as pessoas.')
on conflict (id) do nothing;

insert into public.subtitulos (secao_id, ordem, titulo, dica)
select v.secao_id, v.ordem, v.titulo, v.dica
from (values
  ('quem-sou-eu', 1, 'Reflexão pessoal',
   'O que você espera deste ano e quais objetivos quer alcançar, na escola e fora dela.'),

  ('fundamentos-teoricos', 1, 'Resumo teórico',
   'Resuma as principais teorias, conceitos e metodologias que você estudou no bimestre.'),

  ('participacao-nas-aulas', 1, 'Registro de atividades',
   'Quais temas foram discutidos em sala? Cite uma atividade, discussão ou exemplo do professor ou de colegas que ajudou você a aprender.'),
  ('participacao-nas-aulas', 2, 'Reflexão prática',
   'Escolha um conceito que aprendeu e explique como ele aparece no seu dia a dia.'),
  ('participacao-nas-aulas', 3, 'Autoavaliação',
   'Como foi seu engajamento nas aulas? O que mais chamou sua atenção?'),

  ('projetos-e-trabalhos', 1, 'Projetos desenvolvidos',
   'Descreva as atividades práticas, trabalhos e pesquisas: objetivo, o que você fez e o resultado.'),
  ('projetos-e-trabalhos', 2, 'Códigos produzidos',
   'Cole trechos de código importantes e o link do repositório no GitHub.'),
  ('projetos-e-trabalhos', 3, 'Registros fotográficos e vídeos',
   'Fotos, prints e vídeos que mostram o trabalho sendo feito ou funcionando.'),
  ('projetos-e-trabalhos', 4, 'Relatórios técnicos',
   'Documentação, especificações de API, modelagem de dados e outros relatórios.'),

  ('reflexao-critica', 1, 'Aprendizado acadêmico',
   'O que você aprendeu com as experiências acadêmicas deste ano?'),
  ('reflexao-critica', 2, 'Aplicação prática',
   'Como esse conhecimento pode ser usado na vida real?'),
  ('reflexao-critica', 3, 'Melhorias necessárias',
   'Em quais pontos você ainda precisa melhorar?'),
  ('reflexao-critica', 4, 'Momentos desafiadores',
   'Lembre de momentos difíceis na escola e de como eles fortaleceram sua paciência, sua resiliência e seu jeito de resolver problemas.'),

  ('conexoes-interdisciplinares', 1, 'Relações entre disciplinas',
   'Como os conteúdos vistos em sala se relacionam com outras disciplinas ou áreas do conhecimento?'),

  ('aprendizados-para-a-vida', 1, 'Reflexão sobre experiências',
   'Como as experiências vividas na escola vão contribuir para sua vida em sociedade?'),
  ('aprendizados-para-a-vida', 2, 'Aplicação dos conhecimentos',
   'Como a escola influenciou seu jeito de pensar e agir? Como os desafios superados preparam você para as próximas etapas?'),
  ('aprendizados-para-a-vida', 3, 'Competências desenvolvidas',
   'Que habilidades técnicas e pessoais você desenvolveu e que vão servir no seu futuro profissional?')
) as v(secao_id, ordem, titulo, dica)
where not exists (select 1 from public.subtitulos);

-- ---------------------------------------------------------------------
-- DEPOIS de criar a conta da aluna em Authentication > Users,
-- rode a linha abaixo trocando o e-mail para liberar a edição:
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'email-da-aluna@exemplo.com';
-- ---------------------------------------------------------------------

-- 28/11/2026: Projetos e Trabalhos, Reflexão Crítica e Conexões Interdisciplinares saíram do site.
-- Estavam vazias; ficam ocultas, não apagadas. Para trazer uma de volta: update public.secoes set oculta = false where id = '...';
update public.secoes set oculta = true where id in ('projetos-e-trabalhos', 'reflexao-critica', 'conexoes-interdisciplinares');
