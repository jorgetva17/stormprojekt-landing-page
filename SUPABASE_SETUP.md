# 🔐 Guia de Configuração do Módulo Administrativo (Supabase + Vercel)

O módulo administrativo da **Storm Projekt** fica protegido na rota privada **`/admin`** (ex.: `https://stormprojekt-landing-page.vercel.app/admin`).

**Segurança garantida:**
- Não existe nenhum link ou botão para `/admin` na página pública.
- A rota `/admin` injeta `noindex, nofollow` para não aparecer no Google.
- Não existe botão de cadastro público no login.
- Todas as tabelas e o Storage de vídeos usam **Row Level Security (RLS)** no Supabase, exigindo que o usuário autenticado esteja explicitamente autorizado na tabela `public.admin_users`.

---

## Passo 1: Criar o Projeto Gratuito no Supabase

1. Acesse [https://supabase.com](https://supabase.com) e crie uma conta ou faça login.
2. Clique em **"New Project"**, escolha um nome (ex.: `stormprojekt-admin`), defina uma senha para o banco e escolha a região mais próxima (`South America (São Paulo)`).
3. Aguarde ~1 minuto até o projeto ficar pronto.

---

## Passo 2: Criar as Tabelas, Políticas de Segurança (RLS) e Storage de Vídeos

1. No menu lateral esquerdo do Supabase, clique em **SQL Editor** → **New query**.
2. Abra o arquivo [`supabase/setup.sql`](./supabase/setup.sql) deste projeto, copie todo o conteúdo, cole no SQL Editor e clique em **Run**.
3. Isso criará automaticamente:
   - Tabela `admin_users` (controle de quem é administrador)
   - Tabela `shows` (Agenda de Shows)
   - Tabela `rhythms` (Ritmos & Estilos)
   - Tabela `repertoire` (Repertório / Setlist)
   - Tabela `media_items` (Vídeos dos Shows & Mídia)
   - Bucket `show-videos` no Storage (para upload direto de vídeos MP4/WebM até 50 MB)
   - Os dados iniciais já populados para você começar editando.

---

## Passo 3: Criar Seu Usuário Administrador Exclusivo

1. No painel do Supabase, vá em **Authentication** → **Providers** → **Email** e **desative** a opção *"Enable sign ups"* (ou em **Authentication** → **Sign In / Providers** desabilite novos cadastros públicos), para que nenhum internauta jamais consiga criar conta.
2. Vá em **Authentication** → **Users** → clique em **Add user** → **Create new user**.
3. Digite o seu **e-mail** e uma **senha forte**, marque **Auto Confirm User** e salve.
4. Agora volte ao **SQL Editor** e rode este comando (trocando pelo e-mail que você acabou de criar):

```sql
INSERT INTO public.admin_users (user_id, email)
SELECT id, email FROM auth.users WHERE email = 'seu-email@exemplo.com'
ON CONFLICT (user_id) DO NOTHING;
```

---

## Passo 4: Conectar o Supabase na Vercel

1. No Supabase, vá em **Project Settings** → **API** (ou **API Keys**).
2. Copie:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **Anon / Publishable Key** *(NUNCA use a chave `service_role` / secret no frontend!)*
3. Acesse o painel do seu projeto na **Vercel** → **Settings** → **Environment Variables** e adicione as 2 variáveis:
   - `VITE_SUPABASE_URL` = *(cole sua Project URL)*
   - `VITE_SUPABASE_ANON_KEY` = *(cole sua Anon / Publishable Key)*
4. Clique em **Save** e faça um **Redeploy** (em **Deployments** → menu `...` → **Redeploy**).

---

## Passo 5: Acessar o Painel Administrativo

Acesse diretamente no navegador:
👉 **`https://stormprojekt-landing-page.vercel.app/admin`**

Faça login com o e-mail e senha criados no Passo 3. A partir daí, você poderá:
- 📅 **Agenda de Shows:** cadastrar novas datas, marcar shows como *Confirmado*, *Ingressos Abertos*, *Data Fechada* ou *Realizado*.
- 🎸 **Ritmos & Estilos:** incluir novos ritmos, artistas de referência e ocasiões ideais.
- 🎵 **Repertório:** adicionar/remover músicas e destacar hits.
- 🎬 **Vídeos de Shows Realizados:** subir vídeos MP4/WebM diretamente (com player HD integrado na landing page) ou colar links do YouTube (com player embutido) e Instagram Reels.
