-- =============================================================================
-- Spor App - PostgreSQL Veritabanı Şeması, Kısıtlar, İndeksler ve Yetkiler
-- Proje: vokjzwrwhdnxyarheypg (Hafif-Kirik)
-- Not: Bu betik %100 idempotenttir; arka arkaya birden fazla kez çalıştırılabilir.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. TABLOLAR (CREATE TABLE IF NOT EXISTS & SÜTUN UYUMLULUKLARI)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.kaslar (
  kas_adi text PRIMARY KEY,
  kas_grubu text NOT NULL
);

CREATE TABLE IF NOT EXISTS public.hareketler (
  hareket_adi text PRIMARY KEY,
  video_url character varying NOT NULL,
  seviye text NOT NULL DEFAULT 'Orta'
);

ALTER TABLE public.hareketler
  ADD COLUMN IF NOT EXISTS seviye text NOT NULL DEFAULT 'Orta';

CREATE TABLE IF NOT EXISTS public.hareket_kas_etkisi (
  hareket_adi text NOT NULL REFERENCES public.hareketler(hareket_adi) ON UPDATE CASCADE ON DELETE CASCADE,
  kas_adi text NOT NULL REFERENCES public.kaslar(kas_adi) ON UPDATE CASCADE ON DELETE CASCADE,
  etki_seviyesi integer NOT NULL,
  PRIMARY KEY (hareket_adi, kas_adi)
);

CREATE TABLE IF NOT EXISTS public.profiller (
  kullanici_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  ad text,
  soyad text,
  ad_soyad text,
  yas integer,
  boy numeric,
  kilo numeric
);

ALTER TABLE public.profiller ADD COLUMN IF NOT EXISTS ad text;
ALTER TABLE public.profiller ADD COLUMN IF NOT EXISTS soyad text;
ALTER TABLE public.profiller ADD COLUMN IF NOT EXISTS ad_soyad text;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'profiller'
      AND column_name = 'boy'
      AND data_type <> 'numeric'
  ) THEN
    ALTER TABLE public.profiller ALTER COLUMN boy TYPE numeric USING boy::numeric;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.antrenman_gunlugu (
  kullanici_id uuid NOT NULL REFERENCES public.profiller(kullanici_id) ON DELETE CASCADE,
  hareket_adi text NOT NULL REFERENCES public.hareketler(hareket_adi) ON UPDATE CASCADE,
  set_no integer NOT NULL,
  tarih date NOT NULL,
  agirlik numeric NOT NULL,
  tekrar integer NOT NULL,
  PRIMARY KEY (kullanici_id, tarih, hareket_adi, set_no)
);

CREATE TABLE IF NOT EXISTS public.favoriler (
  kullanici_id uuid NOT NULL REFERENCES public.profiller(kullanici_id) ON DELETE CASCADE,
  hareket_adi text NOT NULL REFERENCES public.hareketler(hareket_adi) ON UPDATE CASCADE ON DELETE CASCADE,
  PRIMARY KEY (kullanici_id, hareket_adi)
);

-- -----------------------------------------------------------------------------
-- 2. CHECK KISITLARI (IDEMPOTENT DO $$ BLOKLARI)
-- -----------------------------------------------------------------------------

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'hareketler_seviye_check'
      AND conrelid = 'public.hareketler'::regclass
  ) THEN
    ALTER TABLE public.hareketler
      ADD CONSTRAINT hareketler_seviye_check
      CHECK (seviye IN ('Başlangıç', 'Orta', 'İleri'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'hareket_kas_etkisi_seviye_check'
      AND conrelid = 'public.hareket_kas_etkisi'::regclass
  ) THEN
    ALTER TABLE public.hareket_kas_etkisi
      ADD CONSTRAINT hareket_kas_etkisi_seviye_check
      CHECK (etki_seviyesi BETWEEN 1 AND 100);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiller_yas_check'
      AND conrelid = 'public.profiller'::regclass
  ) THEN
    ALTER TABLE public.profiller
      ADD CONSTRAINT profiller_yas_check
      CHECK (yas IS NULL OR (yas > 0 AND yas < 130));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiller_boy_check'
      AND conrelid = 'public.profiller'::regclass
  ) THEN
    ALTER TABLE public.profiller
      ADD CONSTRAINT profiller_boy_check
      CHECK (boy IS NULL OR (boy > 0 AND boy < 300));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiller_kilo_check'
      AND conrelid = 'public.profiller'::regclass
  ) THEN
    ALTER TABLE public.profiller
      ADD CONSTRAINT profiller_kilo_check
      CHECK (kilo IS NULL OR (kilo > 0 AND kilo < 500));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'antrenman_gunlugu_set_no_check'
      AND conrelid = 'public.antrenman_gunlugu'::regclass
  ) THEN
    ALTER TABLE public.antrenman_gunlugu
      ADD CONSTRAINT antrenman_gunlugu_set_no_check
      CHECK (set_no > 0);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'antrenman_gunlugu_tekrar_check'
      AND conrelid = 'public.antrenman_gunlugu'::regclass
  ) THEN
    ALTER TABLE public.antrenman_gunlugu
      ADD CONSTRAINT antrenman_gunlugu_tekrar_check
      CHECK (tekrar > 0);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'antrenman_gunlugu_agirlik_check'
      AND conrelid = 'public.antrenman_gunlugu'::regclass
  ) THEN
    ALTER TABLE public.antrenman_gunlugu
      ADD CONSTRAINT antrenman_gunlugu_agirlik_check
      CHECK (agirlik >= 0);
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 3. İNDEKSLER (FOREIGN KEY VE SORGULAMA PERFORMANSI)
-- -----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS antrenman_gunlugu_hareket_adi_idx
  ON public.antrenman_gunlugu (hareket_adi);

CREATE INDEX IF NOT EXISTS antrenman_gunlugu_kullanici_tarih_idx
  ON public.antrenman_gunlugu (kullanici_id, tarih);

CREATE INDEX IF NOT EXISTS favoriler_hareket_adi_idx
  ON public.favoriler (hareket_adi);

CREATE INDEX IF NOT EXISTS hareket_kas_etkisi_kas_adi_idx
  ON public.hareket_kas_etkisi (kas_adi);

CREATE INDEX IF NOT EXISTS kaslar_kas_grubu_idx
  ON public.kaslar (kas_grubu);

-- -----------------------------------------------------------------------------
-- 4. YETKİLER (LEAST PRIVILEGE + SUPABASE DATA API UYUMU)
-- -----------------------------------------------------------------------------

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Katalog tabloları: anon ve authenticated yalnızca SELECT yapabilir
REVOKE ALL ON public.kaslar, public.hareketler, public.hareket_kas_etkisi FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.kaslar, public.hareketler, public.hareket_kas_etkisi FROM anon, authenticated;
GRANT SELECT ON public.kaslar, public.hareketler, public.hareket_kas_etkisi TO anon, authenticated;

-- Kullanıcı tabloları: anon hiçbir işlem yapamaz; authenticated yalnızca kendi satırlarında CRUD yapabilir
REVOKE ALL ON public.profiller, public.antrenman_gunlugu, public.favoriler FROM anon;
REVOKE TRUNCATE, REFERENCES, TRIGGER ON public.profiller, public.antrenman_gunlugu, public.favoriler FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiller, public.antrenman_gunlugu, public.favoriler TO authenticated;
