# Portfólio Integrado Digital (SESI/SENAI)

Site-portfólio da Yasmin Alves do Rego Silva, do 3º ano D de Informática, no Itinerário Integrado SESI/SENAI.

O site segue as 7 seções do roteiro do SESI, e cada seção tem os seus subtítulos. Quem visita só consegue ler. A Yasmin entra com e-mail e senha e edita tudo pelo próprio site, sem mexer no código: textos, fotos, vídeos, links, trechos de código e os próprios subtítulos.

**Tecnologias:** React 18, Vite, React Router e Supabase (PostgreSQL com RLS, Auth e Storage).

## Seções

| # | Seção | Período | Subtítulos |
|---|-------|---------|------------|
| 1 | Quem Sou Eu | Anual | Identificação, Reflexão pessoal |
| 2 | Fundamentos Teóricos | Bimestral | Resumo teórico |
| 3 | Participação nas Aulas | Bimestral | Registro de atividades, Reflexão prática, Autoavaliação |
| 4 | Projetos e Trabalhos | Bimestral | Projetos desenvolvidos, Códigos produzidos, Registros fotográficos e vídeos, Relatórios técnicos |
| 5 | Reflexão Crítica | Anual | Aprendizado acadêmico, Aplicação prática, Melhorias necessárias, Momentos desafiadores |
| 6 | Conexões Interdisciplinares | Anual | Relações entre disciplinas |
| 7 | Aprendizados para a Vida | Anual | Reflexão sobre experiências, Aplicação dos conhecimentos, Competências desenvolvidas |

Nas seções bimestrais, cada registro pode ser marcado com o bimestre, e a página ganha abas para filtrar do 1º ao 4º.

## Rodar no computador

```bash
npm install
npm run dev
```

Se o arquivo `.env` não existir, o site abre em **modo demonstração**: tudo fica salvo só no navegador. Para testar a edição nesse modo, clique em "Área de edição" no rodapé.

## Ligar o banco de dados (Supabase)

1. Crie um projeto gratuito em https://supabase.com.
2. Abra o **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**. Isso cria as tabelas, as regras de segurança (RLS), o bucket `portfolio` para as imagens e as 7 seções com os subtítulos.
3. Em **Authentication > Sign In / Providers**, desative "Allow new users to sign up". Assim ninguém consegue criar conta pelo site.
4. Em **Authentication > Users**, clique em **Add user > Create new user**, coloque o e-mail e a senha da Yasmin e marque **Auto Confirm User**.
5. Volte ao SQL Editor e libere a edição para essa conta (troque o e-mail):

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'email-da-yasmin@exemplo.com';
   ```

6. Em **Project Settings > API**, copie a *Project URL* e a chave *anon public*. Crie um arquivo `.env` na raiz do projeto, seguindo o `.env.example`:

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

A chave *anon* pode ficar no front-end. Quem protege os dados são as políticas de RLS: a leitura é pública e qualquer escrita exige que o usuário esteja na tabela `admins`.

## Publicar (GitHub + Vercel)

1. Suba o projeto para um repositório no GitHub. O `.gitignore` já deixa de fora o `.env` e a pasta `node_modules`.
2. Na Vercel, clique em **Add New > Project** e importe o repositório. O preset Vite é detectado sozinho.
3. Em **Environment Variables**, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os mesmos valores do `.env` e clique em Deploy.

O arquivo `vercel.json` já faz o redirecionamento das rotas. Sem ele, recarregar a página de uma seção daria erro 404.

## Como a Yasmin edita

1. No rodapé do site, clique em **Área de edição** e entre com o e-mail e a senha dela.
2. Uma barra escura aparece no topo, e cada página passa a mostrar os botões de edição.
   - **Página inicial e Quem Sou Eu:** "Editar perfil" altera o nome, a turma, a apresentação, a foto e os links de contato.
   - **Em cada subtítulo:** "+ Adicionar registro" abre um formulário com título, bimestre, disciplina/UC, data, texto, fotos com legenda, vídeo (YouTube, Google Drive ou Vimeo), link, tecnologias e trecho de código.
   - **Subtítulos:** dá para renomear, mudar a ordem, apagar e criar novos. A orientação de cada subtítulo só aparece no modo edição.
   - **Seção:** dá para mudar o título e a descrição curta.
3. Para sair, use o botão **Sair** na barra do topo.

As fotos são reduzidas no próprio navegador antes do envio (no máximo 1800 px, em JPEG), para não estourar o armazenamento gratuito do Supabase.

## Estrutura do código

```
src/
  lib/api.js          acesso a dados (Supabase ou modo demonstração)
  lib/contexto.jsx    estado global: perfil, seções e sessão
  pages/              Início, Seção, Entrar, 404
  components/         cabeçalho, rodapé, formulários, galeria, vídeo, código
  data/seed.js        conteúdo inicial do modo demonstração
  styles/global.css   visual (rosa claro, rosa escuro e branco) e responsividade
supabase/schema.sql   tabelas, RLS, storage e conteúdo inicial
```
