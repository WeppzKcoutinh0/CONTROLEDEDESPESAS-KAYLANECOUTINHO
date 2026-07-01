# Controle de Despesas — 2026 e além

> **Nota:** esta versão está temporariamente **sem tela de login**, para facilitar
> os primeiros testes. Qualquer pessoa com o link do site e a chave do Supabase
> consegue ver/editar os lançamentos. Quando quiser, recolocamos o login (o
> componente `src/components/Auth.jsx` já existe no projeto, só não está sendo usado).

App web para cadastrar e acompanhar suas contas mês a mês, com banco de dados
no Supabase, calendário (visão de mês e visão do ano inteiro) e distribuição
de gastos do mês em gráfico.


Feito com **React + Vite**, **Supabase** (banco de dados + autenticação) e
pronto para publicar na **Vercel**.

---

## 1. Criar o banco no Supabase (5 min)

1. Crie uma conta grátis em [supabase.com](https://supabase.com) e clique em **New project**.
2. Escolha um nome, uma senha para o banco (guarde-a) e a região mais próxima (ex.: São Paulo).
3. Depois que o projeto for criado, vá em **SQL Editor** → **New query**.
4. Abra o arquivo `supabase/schema.sql` deste projeto, copie **todo o conteúdo** e cole no editor.
5. Clique em **Run**. Isso cria a tabela `despesas` já protegida: cada pessoa só vê os próprios lançamentos (Row Level Security).
6. Vá em **Project Settings → API**. Copie:
   - **Project URL**
   - **anon public key**

   Você vai usar os dois no passo 3.


## 2. Rodar localmente (opcional, para testar antes de publicar)

```bash
npm install
cp .env.example .env
# edite o .env com a URL e a anon key do seu projeto Supabase
npm run dev
```

Abra o endereço mostrado no terminal, crie sua conta (e-mail + senha) e comece a lançar as contas.

## 3. Publicar na Vercel (5 min)

**Opção A — pelo site (mais simples):**

1. Suba esta pasta para um repositório no GitHub (crie um repo novo e faça `git push`).
2. Acesse [vercel.com](https://vercel.com), crie conta com seu GitHub e clique em **Add New → Project**.
3. Selecione o repositório. A Vercel detecta automaticamente que é um projeto Vite.
4. Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL` → a Project URL do Supabase
   - `VITE_SUPABASE_ANON_KEY` → a anon public key do Supabase
5. Clique em **Deploy**. Em cerca de 1 minuto seu app estará no ar em um link `https://seu-projeto.vercel.app`.

**Opção B — pelo terminal:**

```bash
npm install -g vercel
vercel login
vercel --prod
# quando perguntado, informe as env vars VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
```

Depois de publicado, qualquer atualização que você (ou eu) fizer no código e enviar ao GitHub
é publicada automaticamente pela Vercel.

## Como o app pensa em 2027 em diante

- A tabela guarda `ano` e `mes` separadamente, então trocar de ano é só navegar — não precisa criar nada novo em janeiro.
- Botão **"Repetir contas do mês anterior"**: como muitas das suas contas se repetem
  (faculdade, VT, casa, investimentos...), ele duplica os lançamentos do mês anterior
  para o mês atual, só desmarcando "pago" — você ajusta o que mudar e marca como pago.
- Aba **Calendário**: visão de mês (clique numa data para lançar ou ver as contas
  daquele dia) e visão do ano inteiro (estilo calendário, com todos os meses de
  uma vez — clicar numa data leva direto para o mês correspondente).

## Estrutura do projeto

```
src/
  components/   Auth, MonthBoard (tabela + gráfico do mês), CalendarBoard (calendário
                 do mês), YearCalendar (calendário do ano inteiro), ExpenseModal
  lib/helpers.js  categorias, formatação de moeda/data, cálculo de status
  supabaseClient.js
supabase/schema.sql   cole no SQL Editor do Supabase
```
