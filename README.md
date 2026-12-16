# LifeOS

Workspace pessoal para organizar tarefas, projetos, anotações, hábitos, treinos e finanças.

## Tecnologias

- React 19 + Vite 8
- Supabase (Auth, PostgreSQL e Row Level Security)
- GitHub Pages via GitHub Actions

## Estrutura

```text
src/
├── main.jsx              # ponto de entrada
├── App.jsx               # sessão, navegação e ações do workspace
├── components/           # login, layout, lista de tarefas, modal, UI comum
├── pages/                # visão geral, tarefas, projetos, anotações, hábitos, treinos, financeiro, configurações
├── hooks/                # useSession (auth) e useWorkspace (dados)
├── lib/                  # cliente Supabase e regras puras testáveis
└── styles.css
supabase/migrations/      # histórico versionado do banco
tests/                    # testes com node --test
```

## Executar localmente

Requer Node.js 20.19+ ou 22.12+.

1. `npm install`
2. Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. `npm run dev` e abra `http://localhost:5173/`.
4. Antes de abrir um PR: `npm test` e `npm run build`.

Nunca publique `.env.local`, senhas ou chaves secret/service_role. A chave publishable pode ir para o navegador porque o acesso é protegido por RLS.

## Publicação no GitHub Pages

O workflow `deploy-pages.yml` publica a cada push na `main` e confere, depois do deploy, se o HTML e os bundles respondem com HTTP 200.

1. **Settings → Pages → Source:** GitHub Actions.
2. O projeto Supabase de produção (URL e chave publishable) fica definido no próprio `deploy-pages.yml`.

Endereço esperado: `https://michelrts-dev.github.io/LifeOS/`

### URLs de autenticação no Supabase

Em **Authentication → URL Configuration**, use o endereço publicado como Site URL e adicione aos Redirect URLs:

```text
https://michelrts-dev.github.io/LifeOS/**
http://localhost:5173/**
```

## Funcionalidades

- Login e cadastro por e-mail e senha, com perfil criado automaticamente.
- Visão geral com indicadores e progresso das tarefas.
- Tarefas: criar (com prioridade e prazo), concluir, filtrar e excluir.
- Projetos, anotações e hábitos: criar, editar e excluir (status do projeto e pausa do hábito na edição).
- Hábitos: marcar o dia, sequência atual (em dias ou semanas, conforme a frequência) e histórico dos últimos 14 dias.
- Treinos: registrar treino (tipo, data, duração, observações), editar e excluir; séries por exercício com peso e repetições; resumo da semana.
- App instalável (PWA): no celular, "Adicionar à tela inicial"; no computador, o ícone de instalar na barra de endereço.
- Financeiro: lançar entradas e saídas (valor, data, categoria), editar e excluir; entradas, saídas e saldo do mês.

## Próximas entregas

Edição de tarefas, calendário, finanças, notificações.
