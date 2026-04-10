-- ═══════════════════════════════════════════════════════════════
-- WORKIGOM — Admin RLS Politika Düzeltmesi
-- Tarih: 10 Nisan 2026
-- Sorun: Admin, 'pending' statüsündeki talepleri göremiyor/onaylayamıyor
-- ═══════════════════════════════════════════════════════════════

-- Adım 1: Eski SELECT politikasını kaldır
DROP POLICY IF EXISTS "Islemleri Goruntuleme" ON public.transactions;

-- Adım 2: Yeni SELECT politikası — Admin tüm talepleri görebilir
CREATE POLICY "Islemleri Goruntuleme" ON public.transactions
  FOR SELECT USING (
    auth.uid() = seeker_id
    OR auth.uid() = supporter_id
    OR status = 'waiting-supporter'
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Adım 3: Eski UPDATE politikasını kaldır
DROP POLICY IF EXISTS "Talep Guncelleme" ON public.transactions;

-- Adım 4: Yeni UPDATE politikası — Admin onay/red yapabilir
CREATE POLICY "Talep Guncelleme" ON public.transactions
  FOR UPDATE USING (
    auth.uid() = seeker_id
    OR auth.uid() = supporter_id
    OR (supporter_id IS NULL AND status = 'waiting-supporter')
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  ) WITH CHECK (
    auth.uid() = seeker_id
    OR auth.uid() = supporter_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ═══════════════════════════════════════════════════════════════
-- BU SQL'İ SUPABASE DASHBOARD → SQL EDITOR İÇİNDE ÇALIŞTIRIN
-- ═══════════════════════════════════════════════════════════════
