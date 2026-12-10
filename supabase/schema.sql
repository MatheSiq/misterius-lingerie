-- ==============================================================================
-- MISTERIUS LINGERIE — SCHEMA COMPLETO & ROW LEVEL SECURITY (SUPABASE)
-- Execute este script no SQL Editor do seu projeto Supabase.
-- ==============================================================================

-- 1. EXTENSÕES
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABELA DE PERFIS (PROFILES) + TRIGGER DE AUTH.USERS
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Função auxiliar segura para verificar se o usuário atual é administrador
-- SECURITY DEFINER evita recursão infinita nas políticas RLS da tabela profiles.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()),
    FALSE
  );
$$;

-- Trigger para criar perfil automaticamente quando um usuário se cadastra via Supabase Auth
-- IMPORTANTE: is_admin sempre inicia como FALSE. Promova o primeiro admin manualmente no SQL Editor:
-- UPDATE public.profiles SET is_admin = TRUE WHERE email = 'seu-email-admin@misterius.com.br';
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, is_admin)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    FALSE
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Trigger para impedir que usuários comuns alterem o próprio campo is_admin
CREATE OR REPLACE FUNCTION public.protect_is_admin_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_admin IS DISTINCT FROM OLD.is_admin THEN
    IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Apenas administradores podem alterar permissões de acesso.';
    END IF;
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profiles_is_admin ON public.profiles;
CREATE TRIGGER protect_profiles_is_admin
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_is_admin_column();

-- 3. TABELA DE PRODUTOS
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  promo_price NUMERIC(10, 2) CHECK (promo_price IS NULL OR promo_price >= 0),
  category TEXT NOT NULL CHECK (
    category IN ('Conjuntos', 'Lingeries', 'Acessórios', 'Cosméticos Sensuais')
  ),
  sizes TEXT[] NOT NULL DEFAULT ARRAY['P', 'M', 'G'],
  image_url TEXT,
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(featured);
CREATE INDEX IF NOT EXISTS idx_products_in_stock ON public.products(in_stock);

-- 4. TABELA DE CONFIGURAÇÕES DA LOJA E GATEWAY DE PAGAMENTO (SINGLETON)
CREATE TABLE IF NOT EXISTS public.store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  store_name TEXT NOT NULL DEFAULT 'Misterius Lingerie',
  active_gateway TEXT NOT NULL DEFAULT 'pix_whatsapp' CHECK (
    active_gateway IN ('mercadopago', 'asaas', 'pagbank', 'pix_whatsapp')
  ),
  public_key TEXT DEFAULT '',
  access_token TEXT DEFAULT '',
  pix_key TEXT DEFAULT '',
  whatsapp_number TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insere a configuração inicial padrão
INSERT INTO public.store_settings (id, store_name, active_gateway)
VALUES (1, 'Misterius Lingerie', 'pix_whatsapp')
ON CONFLICT (id) DO NOTHING;

-- 5. TABELA DE PEDIDOS (ORDERS)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_method TEXT NOT NULL DEFAULT 'retirada',
  shipping_cep TEXT,
  shipping_address TEXT,
  shipping_cost NUMERIC(10, 2) NOT NULL DEFAULT 0,
  subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
  total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  gateway_reference TEXT,
  items JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);

-- 6. PERMISSÕES DE SCHEMA/TABELA (GRANTS) + ROW LEVEL SECURITY (RLS)
-- Necessário conceder privilégios base aos papéis anon e authenticated;
-- o controle fino de acesso continua 100% protegido pelas políticas de RLS abaixo.
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;

GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.store_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- POLÍTICAS DE RLS
-- ==============================================================================

-- PROFILES
DROP POLICY IF EXISTS "Usuário visualiza o próprio perfil ou admin visualiza todos" ON public.profiles;
CREATE POLICY "Usuário visualiza o próprio perfil ou admin visualiza todos"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Usuário atualiza o próprio perfil" ON public.profiles;
CREATE POLICY "Usuário atualiza o próprio perfil"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- PRODUCTS
DROP POLICY IF EXISTS "Vitrine pública pode visualizar produtos" ON public.products;
CREATE POLICY "Vitrine pública pode visualizar produtos"
  ON public.products FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Apenas admin pode inserir produtos" ON public.products;
CREATE POLICY "Apenas admin pode inserir produtos"
  ON public.products FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Apenas admin pode atualizar produtos" ON public.products;
CREATE POLICY "Apenas admin pode atualizar produtos"
  ON public.products FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Apenas admin pode excluir produtos" ON public.products;
CREATE POLICY "Apenas admin pode excluir produtos"
  ON public.products FOR DELETE
  USING (public.is_admin());

-- STORE_SETTINGS (Acesso estritamente restrito ao Admin; nunca exposto publicamente)
DROP POLICY IF EXISTS "Apenas admin visualiza configurações e credenciais" ON public.store_settings;
CREATE POLICY "Apenas admin visualiza configurações e credenciais"
  ON public.store_settings FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Apenas admin atualiza configurações e credenciais" ON public.store_settings;
CREATE POLICY "Apenas admin atualiza configurações e credenciais"
  ON public.store_settings FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Apenas admin insere configurações" ON public.store_settings;
CREATE POLICY "Apenas admin insere configurações"
  ON public.store_settings FOR INSERT
  WITH CHECK (public.is_admin());

-- ORDERS
DROP POLICY IF EXISTS "Cliente vê seus próprios pedidos ou admin vê todos" ON public.orders;
CREATE POLICY "Cliente vê seus próprios pedidos ou admin vê todos"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Apenas admin atualiza status de pedidos" ON public.orders;
CREATE POLICY "Apenas admin atualiza status de pedidos"
  ON public.orders FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ==============================================================================
-- 7. STORAGE BUCKET 'produtos' E POLÍTICAS DE ACESSO
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('produtos', 'produtos', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Imagens de produtos são públicas para leitura" ON storage.objects;
CREATE POLICY "Imagens de produtos são públicas para leitura"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'produtos');

DROP POLICY IF EXISTS "Apenas admin pode fazer upload de imagens" ON storage.objects;
CREATE POLICY "Apenas admin pode fazer upload de imagens"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'produtos' AND public.is_admin());

DROP POLICY IF EXISTS "Apenas admin pode atualizar imagens" ON storage.objects;
CREATE POLICY "Apenas admin pode atualizar imagens"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'produtos' AND public.is_admin());

DROP POLICY IF EXISTS "Apenas admin pode excluir imagens" ON storage.objects;
CREATE POLICY "Apenas admin pode excluir imagens"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'produtos' AND public.is_admin());

-- ==============================================================================
-- 8. DADOS INICIAIS DE VITRINE (OPCIONAL - REMOVA SE PREFERIR BASE LIMPA)
-- ==============================================================================
INSERT INTO public.products (sku, name, slug, description, price, promo_price, category, sizes, image_url, in_stock, featured)
VALUES
  (
    'MIS-CONJ-001',
    'Conjunto Véu de Lavanda',
    'conjunto-veu-de-lavanda',
    'Renda delicada com transparência sutil e toque macio. Um segredinho pra usar por baixo.',
    149.90,
    129.90,
    'Conjuntos',
    ARRAY['P', 'M', 'G', 'GG'],
    NULL,
    TRUE,
    TRUE
  ),
  (
    'MIS-LING-002',
    'Body Noite Estrelada',
    'body-noite-estrelada',
    'Tule leve com recortes românticos que abraçam sem apertar. Hoje é dia de se sentir bem.',
    179.90,
    NULL,
    'Lingeries',
    ARRAY['P', 'M', 'G'],
    NULL,
    TRUE,
    TRUE
  ),
  (
    'MIS-CONJ-003',
    'Conjunto Faísca Orquídea',
    'conjunto-faisca-orquidea',
    'Sem bojo, com aro suave e alças reguláveis. Feito para guardar entre você e você.',
    134.90,
    NULL,
    'Conjuntos',
    ARRAY['P', 'M', 'G', 'GG'],
    NULL,
    TRUE,
    TRUE
  ),
  (
    'MIS-ACESS-004',
    'Liga de Renda Lunar',
    'liga-de-renda-lunar',
    'Detalhe sutil em renda acetinada com brilho discreto para completar o seu ritual.',
    59.90,
    49.90,
    'Acessórios',
    ARRAY['Único'],
    NULL,
    TRUE,
    FALSE
  ),
  (
    'MIS-COSM-005',
    'Óleo Corporal Brilho de Estrela',
    'oleo-corporal-brilho-de-estrela',
    'Toque sedoso com notas suaves de baunilha e lavanda. Perfume leve que fica na pele.',
    79.90,
    NULL,
    'Cosméticos Sensuais',
    ARRAY['Único'],
    NULL,
    TRUE,
    TRUE
  )
ON CONFLICT (sku) DO NOTHING;
