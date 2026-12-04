-- =============================================================================
-- Spor App - Row Level Security (RLS), Auth Trigger ve Storage Politikaları
-- Proje: vokjzwrwhdnxyarheypg (Hafif-Kirik)
-- Not: Bu betik %100 idempotenttir; arka arkaya birden fazla kez çalıştırılabilir.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. TÜM PUBLIC TABLOLARDA RLS ETKİNLEŞTİRME
-- -----------------------------------------------------------------------------

ALTER TABLE public.profiller ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.antrenman_gunlugu ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favoriler ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kaslar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hareketler ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hareket_kas_etkisi ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. KULLANICI VERİ TABLOLARI RLS POLİTİKALARI (auth_rls_initplan UYUMLU)
-- -----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Kullanici kendi profilini yonetir" ON public.profiller;
CREATE POLICY "Kullanici kendi profilini yonetir" ON public.profiller
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = kullanici_id)
  WITH CHECK ((select auth.uid()) = kullanici_id);

DROP POLICY IF EXISTS "Kullanici kendi antrenmanini yonetir" ON public.antrenman_gunlugu;
CREATE POLICY "Kullanici kendi antrenmanini yonetir" ON public.antrenman_gunlugu
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = kullanici_id)
  WITH CHECK ((select auth.uid()) = kullanici_id);

DROP POLICY IF EXISTS "Kullanici kendi favorilerini yonetir" ON public.favoriler;
CREATE POLICY "Kullanici kendi favorilerini yonetir" ON public.favoriler
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = kullanici_id)
  WITH CHECK ((select auth.uid()) = kullanici_id);

-- -----------------------------------------------------------------------------
-- 3. HERKESE AÇIK KATALOG TABLOLARI RLS POLİTİKALARI (GİRİŞSİZ MOD UYUMLU)
-- -----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Kaslar herkese acik" ON public.kaslar;
CREATE POLICY "Kaslar herkese acik" ON public.kaslar
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Hareketler herkese acik" ON public.hareketler;
CREATE POLICY "Hareketler herkese acik" ON public.hareketler
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Hareket kas etkisi herkese acik" ON public.hareket_kas_etkisi;
CREATE POLICY "Hareket kas etkisi herkese acik" ON public.hareket_kas_etkisi
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- -----------------------------------------------------------------------------
-- 4. AUTH KAYIT SONRASI OTOMATİK PROFİL OLUŞTURMA TRIGGER VE GÜVENLİĞİ
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.yeni_kullanici_profili_olustur()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiller (kullanici_id)
  VALUES (new.id)
  ON CONFLICT (kullanici_id) DO NOTHING;
  RETURN new;
END;
$$;

REVOKE ALL ON FUNCTION public.yeni_kullanici_profili_olustur() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.yeni_kullanici_profili_olustur();

-- -----------------------------------------------------------------------------
-- 5. SUPABASE STORAGE 'videos' BUCKET VE OKUMA POLİTİKASI
-- -----------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('videos', 'videos', true, 52428800, ARRAY['video/mp4'])
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 52428800,
    allowed_mime_types = ARRAY['video/mp4'];

DROP POLICY IF EXISTS "Videolar herkese acik" ON storage.objects;
CREATE POLICY "Videolar herkese acik" ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'videos');
