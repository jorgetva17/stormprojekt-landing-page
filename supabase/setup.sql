-- =============================================================================
-- STORM PROJEKT — SCHEMA DO BANCO, SEGURANÇA (RLS) E STORAGE (SUPABASE)
-- =============================================================================
-- Como executar:
-- 1. Acesse o painel do seu projeto no Supabase -> SQL Editor -> New Query
-- 2. Cole TODO este script e clique em RUN
-- 3. Depois, crie seu usuário admin em Authentication -> Users -> Add user
-- 4. Por fim, rode o comando do PASSO FINAL (no fim deste arquivo) para
--    autorizar esse usuário como administrador exclusivo do painel /admin.
-- =============================================================================

-- Extensão para UUID (já habilitada por padrão no Supabase)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. TABELA DE ADMINISTRADORES AUTORIZADOS
-- Apenas usuários listados aqui podem gravar, editar, excluir ou subir vídeos.
-- Internautas (anon) e quaisquer outros usuários NÃO têm permissão de escrita.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Permissões explícitas na Data API
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.admin_users TO authenticated;

DROP POLICY IF EXISTS "Admin verifica proprio status" ON public.admin_users;
CREATE POLICY "Admin verifica proprio status"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- 2. TABELA: AGENDA DE SHOWS (shows)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_date DATE NOT NULL,
  title TEXT NOT NULL,
  venue TEXT NOT NULL,
  city TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'Público' CHECK (type IN ('Público', 'Privado (Fechado)')),
  status TEXT NOT NULL DEFAULT 'Confirmado' CHECK (status IN ('Confirmado', 'Ingressos Abertos', 'Data Fechada', 'Realizado')),
  ticket_or_info_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.shows ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.shows TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.shows TO authenticated;

DROP POLICY IF EXISTS "Leitura publica de shows" ON public.shows;
CREATE POLICY "Leitura publica de shows"
  ON public.shows
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin insere shows" ON public.shows;
CREATE POLICY "Admin insere shows"
  ON public.shows
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin atualiza shows" ON public.shows;
CREATE POLICY "Admin atualiza shows"
  ON public.shows
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin exclui shows" ON public.shows;
CREATE POLICY "Admin exclui shows"
  ON public.shows
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

-- -----------------------------------------------------------------------------
-- 3. TABELA: RITMOS & ESTILOS (rhythms)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rhythms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  badge TEXT NOT NULL DEFAULT 'Estilo Musical',
  icon TEXT NOT NULL DEFAULT '🎸',
  gradient TEXT NOT NULL DEFAULT 'from-cyan-500/20 via-blue-600/20 to-transparent border-cyan-500/40',
  description TEXT NOT NULL,
  artists_influences TEXT[] NOT NULL DEFAULT '{}',
  ideal_for TEXT[] NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.rhythms ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.rhythms TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.rhythms TO authenticated;

DROP POLICY IF EXISTS "Leitura publica de ritmos" ON public.rhythms;
CREATE POLICY "Leitura publica de ritmos"
  ON public.rhythms
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin insere ritmos" ON public.rhythms;
CREATE POLICY "Admin insere ritmos"
  ON public.rhythms
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin atualiza ritmos" ON public.rhythms;
CREATE POLICY "Admin atualiza ritmos"
  ON public.rhythms
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin exclui ritmos" ON public.rhythms;
CREATE POLICY "Admin exclui ritmos"
  ON public.rhythms
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

-- -----------------------------------------------------------------------------
-- 4. TABELA: REPERTÓRIO / SETLIST (repertoire)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.repertoire (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  genre TEXT NOT NULL,
  highlight BOOLEAN NOT NULL DEFAULT false,
  spotify_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Garante a coluna spotify_url em instalações já existentes
ALTER TABLE public.repertoire
  ADD COLUMN IF NOT EXISTS spotify_url TEXT;

ALTER TABLE public.repertoire ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.repertoire TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.repertoire TO authenticated;

DROP POLICY IF EXISTS "Leitura publica de repertorio" ON public.repertoire;
CREATE POLICY "Leitura publica de repertorio"
  ON public.repertoire
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin insere repertorio" ON public.repertoire;
CREATE POLICY "Admin insere repertorio"
  ON public.repertoire
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin atualiza repertorio" ON public.repertoire;
CREATE POLICY "Admin atualiza repertorio"
  ON public.repertoire
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin exclui repertorio" ON public.repertoire;
CREATE POLICY "Admin exclui repertorio"
  ON public.repertoire
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

-- -----------------------------------------------------------------------------
-- 5. TABELA: VÍDEOS DOS SHOWS & MÍDIA (media_items)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL DEFAULT 'video' CHECK (type IN ('video', 'photo')),
  source_type TEXT NOT NULL DEFAULT 'upload' CHECK (source_type IN ('upload', 'youtube', 'instagram', 'external')),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Show Realizado',
  caption TEXT NOT NULL DEFAULT '',
  media_url TEXT NOT NULL,
  thumbnail_url TEXT,
  storage_path TEXT,
  event_date DATE,
  tag TEXT NOT NULL DEFAULT '#StormProjekt #ShowAoVivo',
  image_bg TEXT NOT NULL DEFAULT 'from-blue-900 via-indigo-950 to-slate-950',
  likes TEXT NOT NULL DEFAULT '0',
  comments TEXT NOT NULL DEFAULT '0',
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.media_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.media_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.media_items TO authenticated;

DROP POLICY IF EXISTS "Leitura publica de midias" ON public.media_items;
CREATE POLICY "Leitura publica de midias"
  ON public.media_items
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin insere midias" ON public.media_items;
CREATE POLICY "Admin insere midias"
  ON public.media_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin atualiza midias" ON public.media_items;
CREATE POLICY "Admin atualiza midias"
  ON public.media_items
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin exclui midias" ON public.media_items;
CREATE POLICY "Admin exclui midias"
  ON public.media_items
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

-- -----------------------------------------------------------------------------
-- 6. ÍNDICES DE PERFORMANCE (Supabase Postgres Best Practices)
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS shows_event_date_idx
  ON public.shows (event_date ASC);

CREATE INDEX IF NOT EXISTS rhythms_sort_order_idx
  ON public.rhythms (sort_order ASC);

CREATE INDEX IF NOT EXISTS repertoire_created_at_idx
  ON public.repertoire (created_at DESC);

CREATE INDEX IF NOT EXISTS repertoire_genre_created_at_idx
  ON public.repertoire (genre, created_at DESC);

CREATE INDEX IF NOT EXISTS media_items_sort_created_idx
  ON public.media_items (sort_order ASC, created_at DESC);

-- -----------------------------------------------------------------------------
-- 7. STORAGE BUCKET PARA UPLOAD DE VÍDEOS E CAPAS DOS SHOWS
-- Limite de 50 MB por arquivo (compatível com plano Free do Supabase)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'show-videos',
  'show-videos',
  true,
  52428800,
  ARRAY['video/mp4', 'video/webm', 'video/quicktime', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Leitura publica de videos de shows" ON storage.objects;
CREATE POLICY "Leitura publica de videos de shows"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'show-videos');

DROP POLICY IF EXISTS "Admin faz upload de videos de shows" ON storage.objects;
CREATE POLICY "Admin faz upload de videos de shows"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'show-videos'
    AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin atualiza videos de shows" ON storage.objects;
CREATE POLICY "Admin atualiza videos de shows"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'show-videos'
    AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    bucket_id = 'show-videos'
    AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admin exclui videos de shows" ON storage.objects;
CREATE POLICY "Admin exclui videos de shows"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'show-videos'
    AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

-- -----------------------------------------------------------------------------
-- 7. DADOS INICIAIS (SEED) — Só insere se as tabelas estiverem vazias
-- -----------------------------------------------------------------------------
INSERT INTO public.shows (event_date, title, venue, city, type, status, ticket_or_info_url)
SELECT * FROM (VALUES
  ('2026-12-12'::date, 'Festival Storm Rock & Blues Experience', 'Palco Arena Boulevard', 'São Paulo - SP', 'Público', 'Ingressos Abertos', 'https://www.instagram.com/stormprojekt'),
  ('2026-12-19'::date, 'Noite de Gala & Confraternização Corporativa', 'Espaço de Eventos Grand Hyatt', 'Campinas - SP', 'Privado (Fechado)', 'Data Fechada', NULL),
  ('2026-12-31'::date, 'Réveillon das Estrelas • Show da Virada', 'Resort & Beach Lounge', 'Litoral Norte - SP', 'Público', 'Ingressos Abertos', 'https://www.instagram.com/stormprojekt'),
  ('2027-01-16'::date, 'Casamento Exclusivo: Jazz & Rock Session', 'Fazenda Vila Rica', 'Itatiba - SP', 'Privado (Fechado)', 'Data Fechada', NULL),
  ('2027-02-06'::date, 'Storm Pub Rock Sessions ao Vivo', 'The Clock Rock Bar', 'São Paulo - SP', 'Público', 'Confirmado', 'https://www.instagram.com/stormprojekt')
) AS v(event_date, title, venue, city, type, status, ticket_or_info_url)
WHERE NOT EXISTS (SELECT 1 FROM public.shows);

INSERT INTO public.rhythms (slug, name, badge, icon, gradient, description, artists_influences, ideal_for, sort_order)
SELECT * FROM (VALUES
  ('rock', 'Rock Clássico & Contemporâneo', 'Energia Pura', '🎸', 'from-cyan-500/20 via-blue-600/20 to-transparent border-cyan-500/40', 'Do peso nostálgico dos anos 70 e 80 às guitarras pulsantes dos anos 90 e 2000. Uma pegada vigorosa que tira todo mundo da cadeira e transforma o palco em arena.', ARRAY['Led Zeppelin', 'Queen', 'Foo Fighters', 'The Rolling Stones', 'Barão Vermelho', 'Arctic Monkeys', 'Pink Floyd'], ARRAY['Pista de Casamento', 'Festivais', 'Festas de Aniversário', 'Casas Noturnas & Bares'], 1),
  ('jazz', 'Jazz Lounge & Bossa / Soul', 'Sofisticação & Elegância', '🎷', 'from-amber-500/20 via-yellow-600/20 to-transparent border-amber-500/40', 'Harmonias complexas, improvisações fluidas e melodias suaves. Perfeito para momentos onde a música é protagonista do bom gosto sem sobrepor as conversas.', ARRAY['Miles Davis', 'George Benson', 'Frank Sinatra', 'Tom Jobim', 'Jamie Cullum', 'John Coltrane'], ARRAY['Coquetéis de Boas-Vindas', 'Jantares Corporativos de Gala', 'Recepção de Noivos', 'Vernissages'], 2),
  ('blues', 'Electric Blues & Chicago Shuffle', 'Alma & Expressividade', '⚡', 'from-purple-500/20 via-pink-600/20 to-transparent border-purple-500/40', 'Bends emotivos, dinâmicas que vão do sussurro ao ápice explosivo e grooves contagiantes que tocam a alma de quem ama a boa música ao vivo.', ARRAY['Stevie Ray Vaughan', 'B.B. King', 'Gary Moore', 'Eric Clapton', 'Buddy Guy', 'Jimi Hendrix'], ARRAY['Encontros de Colecionadores & Motoclubes', 'Festivais de Blues & Jazz', 'Eventos Culturais'], 3),
  ('fusion', 'Multi-Ritmos, Funk & Pop Grooves', 'Pista Fervendo', '🥁', 'from-emerald-500/20 via-teal-600/20 to-transparent border-emerald-500/40', 'O balanço do funk anos 70, o groove do pop moderno e o swing brasileiro. Linhas de baixo marcantes e bateria que convida todos para dançar.', ARRAY['Tim Maia', 'Stevie Wonder', 'Michael Jackson', 'Bruno Mars', 'Jorge Ben Jor', 'Daft Punk'], ARRAY['Festas de Formatura', 'Confraternizações de Fim de Ano', 'After-Parties'], 4)
) AS v(slug, name, badge, icon, gradient, description, artists_influences, ideal_for, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.rhythms);

INSERT INTO public.repertoire (title, artist, genre, highlight)
SELECT * FROM (VALUES
  ('Whole Lotta Love', 'Led Zeppelin', 'Rock Internacional', true),
  ('Bohemian Rhapsody', 'Queen', 'Rock Internacional', true),
  ('Sultans of Swing', 'Dire Straits', 'Rock Internacional', true),
  ('Comfortably Numb', 'Pink Floyd', 'Rock Internacional', true),
  ('Sweet Child O'' Mine', 'Guns N'' Roses', 'Rock Internacional', false),
  ('Everlong', 'Foo Fighters', 'Rock Internacional', false),
  ('Proibida Pra Mim', 'Charlie Brown Jr.', 'Rock Nacional', true),
  ('Tempo Perdido', 'Legião Urbana', 'Rock Nacional', true),
  ('Bete Balanço', 'Barão Vermelho', 'Rock Nacional', true),
  ('Exagerado', 'Cazuza', 'Rock Nacional', true),
  ('Fly Me to the Moon', 'Frank Sinatra', 'Jazz & Bossa', true),
  ('Take Five', 'Dave Brubeck', 'Jazz & Bossa', true),
  ('Breezin''', 'George Benson', 'Jazz & Bossa', true),
  ('Pride and Joy', 'Stevie Ray Vaughan', 'Blues & Soul', true),
  ('The Thrill Is Gone', 'B.B. King', 'Blues & Soul', true),
  ('Still Got the Blues', 'Gary Moore', 'Blues & Soul', true),
  ('Descobridor dos Sete Mares', 'Tim Maia', 'Pop & Grooves', true),
  ('Superstition', 'Stevie Wonder', 'Pop & Grooves', true),
  ('Uptown Funk', 'Bruno Mars / Mark Ronson', 'Pop & Grooves', true),
  ('Não Quero Dinheiro', 'Tim Maia', 'Pop & Grooves', true)
) AS v(title, artist, genre, highlight)
WHERE NOT EXISTS (SELECT 1 FROM public.repertoire);

INSERT INTO public.media_items (type, source_type, title, category, caption, media_url, tag, image_bg, likes, comments, sort_order)
SELECT * FROM (VALUES
  ('video', 'instagram', 'Solo de Guitarra Eletrizante', 'Show ao Vivo', 'Matheus Storm entregando tudo no palco! A energia do rock e o sentimento do blues em cada nota ao vivo.', 'https://www.instagram.com/stormprojekt/reels/', '#MatheusStorm #GuitarSolo #RockVibes', 'from-blue-900 via-indigo-950 to-slate-950', '1.420', '87', 1),
  ('video', 'instagram', 'Casamento dos Sonhos: Jazz & Soul', 'Casamentos', 'Aquele momento mágico em que os convidados são acolhidos por harmonias sofisticadas de jazz e blues suave.', 'https://www.instagram.com/stormprojekt/reels/', '#CasamentoInesquecivel #JazzLounge', 'from-amber-950 via-stone-900 to-black', '980', '64', 2),
  ('photo', 'instagram', 'Backstage & Passagem de Som', 'Bastidores', 'Alinhando cada detalhe acústico e timbres valvulados antes do show começar. O som precisa ser perfeito.', 'https://www.instagram.com/stormprojekt/', '#Stormprojekt #BackstagePass #AudioPro', 'from-purple-950 via-slate-900 to-black', '754', '42', 3),
  ('video', 'instagram', 'Pista em Chamas com Grooves 70s', 'Pista de Dança', 'Quando a banda engata o funk groove e o pop rock nacional, não tem quem fique parado! Pista lotada.', 'https://www.instagram.com/stormprojekt/reels/', '#PistaFervendo #GrooveAoVivo #MusicaBoa', 'from-emerald-950 via-teal-900 to-black', '1.890', '112', 4)
) AS v(type, source_type, title, category, caption, media_url, tag, image_bg, likes, comments, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.media_items);

-- =============================================================================
-- PASSO FINAL (EXECUTE DEPOIS DE CRIAR O USUÁRIO EM Authentication -> Users):
-- Substitua 'seu-email@exemplo.com' pelo e-mail que você criou no Supabase Auth:
-- =============================================================================
-- INSERT INTO public.admin_users (user_id, email)
-- SELECT id, email FROM auth.users WHERE email = 'seu-email@exemplo.com'
-- ON CONFLICT (user_id) DO NOTHING;
