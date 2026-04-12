-- ═══════════════════════════════════════════════════════════════
-- WORKIGOM — transactions_archive Eksik Sütun Düzeltmesi
-- Tarih: 13 Nisan 2026
-- Sorun: 42703 — column "city" of relation "transactions_archive" does not exist
-- Neden: transactions_archive tablosu, transactions tablosuna city ve district
--        sütunları eklenmeden ÖNCE oluşturulmuştu. Trigger bu sütunlara yazmaya
--        çalışınca 400 Bad Request hatası veriyor.
-- ═══════════════════════════════════════════════════════════════

-- Adım 1: Eksik sütunları ekle (IF NOT EXISTS ile güvenli)
ALTER TABLE public.transactions_archive 
  ADD COLUMN IF NOT EXISTS city text;

ALTER TABLE public.transactions_archive 
  ADD COLUMN IF NOT EXISTS district text;

ALTER TABLE public.transactions_archive 
  ADD COLUMN IF NOT EXISTS expiry_date timestamptz;

ALTER TABLE public.transactions_archive 
  ADD COLUMN IF NOT EXISTS listing_id text;

ALTER TABLE public.transactions_archive 
  ADD COLUMN IF NOT EXISTS archived_at timestamptz DEFAULT now();

-- Adım 2: Trigger fonksiyonunu yeniden oluştur (en güncel şema ile)
CREATE OR REPLACE FUNCTION public.archive_completed_transaction()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('completed', 'cancelled', 'dismissed') AND 
     (OLD.status IS NULL OR OLD.status NOT IN ('completed', 'cancelled', 'dismissed')) THEN
    INSERT INTO public.transactions_archive (
      id, seeker_id, supporter_id, amount, listing_title, status,
      support_percentage, qr_url, created_at, city, district, expiry_date, listing_id
    ) VALUES (
      NEW.id, NEW.seeker_id, NEW.supporter_id, NEW.amount, NEW.listing_title, NEW.status,
      NEW.support_percentage, NEW.qr_url, NEW.created_at, NEW.city, NEW.district, NEW.expiry_date, NEW.listing_id
    )
    ON CONFLICT (id) DO UPDATE SET
      status = EXCLUDED.status,
      supporter_id = EXCLUDED.supporter_id,
      city = EXCLUDED.city,
      district = EXCLUDED.district,
      archived_at = now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Adım 3: Trigger'ı yeniden bağla
DROP TRIGGER IF EXISTS trg_archive_transaction ON public.transactions;
CREATE TRIGGER trg_archive_transaction
  AFTER UPDATE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.archive_completed_transaction();

-- ═══════════════════════════════════════════════════════════════
-- BU SQL'İ SUPABASE DASHBOARD → SQL EDITOR İÇİNDE ÇALIŞTIRIN
-- ═══════════════════════════════════════════════════════════════
