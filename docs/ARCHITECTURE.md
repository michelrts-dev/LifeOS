# Arquitetura

## Aplicação

SPA em React, compilada pelo Vite. Não há roteador: a seção ativa fica no estado do `App`.

- `useSession` acompanha a sessão do Supabase Auth.
- `useWorkspace(userId)` carrega as tabelas do usuário (inclusive `habit_logs`) e expõe `create`, `update` e `remove`. O componente `Workspace` recebe `key={user.id}`, então trocar de conta descarta todo o estado da conta anterior.
- `RecordModal` cria ou edita qualquer registro a partir da lista de campos de cada tabela.
- Registros de hábito gravam `completed_on` com a data local do navegador, não a do servidor.
- `lib/domain.js` concentra as regras puras (filtros, indicadores, payloads, sequência e histórico de hábitos, resumo semanal de treinos, saldo do mês, URL de retorno do e-mail) e é a parte coberta por `node --test`.
- Erros de renderização caem no `ErrorBoundary`; erros de operações aparecem como aviso no topo da página.

## Banco de dados

Tabelas: profiles, projects, tasks, notes, habits e habit_logs, todas com RLS limitando cada registro ao próprio usuário. Toda mudança de schema entra como migration em `supabase/migrations/`.

## Ambientes

- Local: `http://localhost:5173/`, base `/`.
- GitHub Pages: `/LifeOS/`. O Vite usa esse base quando `GITHUB_ACTIONS` está definido.
