-- ============================================================
-- CONTROLE DE DESPESAS — schema para Supabase (versão SEM login)
-- Cole este arquivo inteiro no SQL Editor do seu projeto Supabase
-- (Supabase Dashboard > SQL Editor > New query > Run)
--
-- Atenção: nesta versão, qualquer pessoa com a URL do site e a
-- chave anon consegue ler/editar os dados (não há usuário dono
-- do lançamento). Ideal para testar rápido. Quando quisermos
-- recolocar o login, trocamos este schema pela versão com RLS
-- por usuário.
-- ============================================================

create extension if not exists "pgcrypto";

create table if not exists public.despesas (
  id          uuid primary key default gen_random_uuid(),
  ano         int  not null,
  mes         int  not null check (mes between 1 and 12),
  descricao   text not null,
  categoria   text not null default 'Outros',
  vencimento  date,
  valor       numeric(10,2) not null default 0,
  pago        boolean not null default false,
  criado_em   timestamptz not null default now()
);

create index if not exists despesas_ano_mes_idx
  on public.despesas (ano, mes);

-- RLS habilitado, mas com política aberta (qualquer um com a anon key acessa)
alter table public.despesas enable row level security;

create policy "acesso livre (modo sem login)"
  on public.despesas for all
  using (true)
  with check (true);

-- ============================================================
-- Pronto. A tabela "despesas" está criada e acessível livremente
-- por enquanto (modo de teste, sem login).
-- ============================================================
