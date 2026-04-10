-- ═══════════════════════════════════════════════════════════════
-- WORKIGOM — Notifications DELETE RLS Politikası
-- Tarih: 11 Nisan 2026
-- Sorun: Kullanıcılar kendi sistem bildirimlerini silemiyorlar
-- ═══════════════════════════════════════════════════════════════

-- Kullanici kendi bildirimlerini silebilsin
DROP POLICY IF EXISTS "Bildirim Silme" ON public.notifications;

CREATE POLICY "Bildirim Silme"
  ON public.notifications
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id
  );

-- ═══════════════════════════════════════════════════════════════
-- BU SQL'İ SUPABASE DASHBOARD → SQL EDITOR İÇİNDE ÇALIŞTIRIN
-- ═══════════════════════════════════════════════════════════════
