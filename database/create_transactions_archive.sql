-- ═══════════════════════════════════════════════════════════════
-- WORKIGOM — transactions_archive Tablosu ve Otomatik Arşivleme
-- Tarih: 10 Nisan 2026
-- ═══════════════════════════════════════════════════════════════

-- Adım 1: Archive tablosunu oluştur (transactions ile aynı yapıda)
CREATE TABLE IF NOT EXISTS public.transactions_archive (
  id uuid PRIMARY KEY,
  seeker_id uuid REFERENCES public.profiles(id) NOT NULL,
  supporter_id uuid REFERENCES public.profiles(id),
  amount numeric NOT NULL,
  listing_title text,
  status text,
  support_percentage numeric DEFAULT 12,
  qr_url text,
  created_at timestamptz DEFAULT now(),
  city text,
  district text,
  expiry_date timestamptz,
  listing_id text,
  archived_at timestamptz DEFAULT now()
);

-- Adım 2: RLS aktif et
ALTER TABLE public.transactions_archive ENABLE ROW LEVEL SECURITY;

-- Adım 3: Admin tüm arşivi görebilir
CREATE POLICY "Arsiv Goruntuleme" ON public.transactions_archive
  FOR SELECT USING (
    auth.uid() = seeker_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Adım 4: Otomatik arşivleme trigger fonksiyonu
-- Transaction status 'completed', 'cancelled' veya 'dismissed' olduğunda
-- otomatik olarak transactions_archive tablosuna kopyalar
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
      archived_at = now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Adım 5: Trigger'ı transactions tablosuna bağla
DROP TRIGGER IF EXISTS trg_archive_transaction ON public.transactions;
CREATE TRIGGER trg_archive_transaction
  AFTER UPDATE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.archive_completed_transaction();

-- ═══════════════════════════════════════════════════════════════
-- BU SQL'İ SUPABASE DASHBOARD → SQL EDITOR İÇİNDE ÇALIŞTIRIN
-- ═══════════════════════════════════════════════════════════════
