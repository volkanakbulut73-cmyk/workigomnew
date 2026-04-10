-- ═══════════════════════════════════════════════════════════════════
-- Supabase Database Linter Fix — search_path & RLS Hardening
-- Tarih: 11 Nisan 2026
-- ═══════════════════════════════════════════════════════════════════
-- 
-- Bu dosya 3 kategori sorunu giderir:
--
-- 1. function_search_path_mutable (12 fonksiyon)
--    -> Her fonksiyona SET search_path = '' eklenir.
--    -> Bu, search_path injection saldirilarina karsi koruma saglar.
--
-- 2. rls_policy_always_true (notifications tablosu)
--    -> "Bildirim Olusturma" INSERT politikasi WITH CHECK (true) yerine
--       sadece authenticated kullanicilara izin verilir.
--
-- 3. auth_leaked_password_protection (Dashboard'dan yapilir)
--    -> Supabase Dashboard > Authentication > Settings > 
--       "Enable Leaked Password Protection" aktif edilmelidir.
--
-- KULLANIM: Supabase Dashboard > SQL Editor > bu dosyayi yapistirup calistirin.
-- ═══════════════════════════════════════════════════════════════════


-- ═══════════════════════════════════════════════════════════
-- 1) FUNCTION SEARCH PATH FIX (12 fonksiyon)
-- ═══════════════════════════════════════════════════════════

-- 1.1) messages_broadcast_trigger
ALTER FUNCTION public.messages_broadcast_trigger()
  SET search_path = '';

-- 1.2) transactions_archive_on_delete
ALTER FUNCTION public.transactions_archive_on_delete()
  SET search_path = '';

-- 1.3) cancel_transaction
-- Not: Bu fonksiyonun parametre imzasini bilmiyorsak, 
-- asagidaki alternatif yontemle de yapilabilir.
DO $$
DECLARE
  func_oid oid;
BEGIN
  FOR func_oid IN
    SELECT p.oid FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' AND p.proname = 'cancel_transaction'
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = %L', func_oid::regprocedure, '');
  END LOOP;
END;
$$;

-- 1.4) before_update_delete_on_cancel_check_owner
ALTER FUNCTION public.before_update_delete_on_cancel_check_owner()
  SET search_path = '';

-- 1.5) verify_transaction_supporter
DO $$
DECLARE
  func_oid oid;
BEGIN
  FOR func_oid IN
    SELECT p.oid FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' AND p.proname = 'verify_transaction_supporter'
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = %L', func_oid::regprocedure, '');
  END LOOP;
END;
$$;

-- 1.6) before_update_archive_on_cancel
ALTER FUNCTION public.before_update_archive_on_cancel()
  SET search_path = '';

-- 1.7) can_view_transaction
DO $$
DECLARE
  func_oid oid;
BEGIN
  FOR func_oid IN
    SELECT p.oid FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' AND p.proname = 'can_view_transaction'
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = %L', func_oid::regprocedure, '');
  END LOOP;
END;
$$;

-- 1.8) withdraw_support
DO $$
DECLARE
  func_oid oid;
BEGIN
  FOR func_oid IN
    SELECT p.oid FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' AND p.proname = 'withdraw_support'
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = %L', func_oid::regprocedure, '');
  END LOOP;
END;
$$;

-- 1.9) archive_completed_transaction
ALTER FUNCTION public.archive_completed_transaction()
  SET search_path = '';

-- 1.10) is_admin
DO $$
DECLARE
  func_oid oid;
BEGIN
  FOR func_oid IN
    SELECT p.oid FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public' AND p.proname = 'is_admin'
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = %L', func_oid::regprocedure, '');
  END LOOP;
END;
$$;

-- 1.11) user_roles_audit
ALTER FUNCTION public.user_roles_audit()
  SET search_path = '';

-- 1.12) transactions_broadcast_trigger
ALTER FUNCTION public.transactions_broadcast_trigger()
  SET search_path = '';


-- ═══════════════════════════════════════════════════════════
-- 2) RLS POLICY FIX — notifications tablosu
-- ═══════════════════════════════════════════════════════════
-- Mevcut politika: WITH CHECK (true) -> herkese acik INSERT
-- Yeni politika: Sadece authenticated kullanicilar kendi user_id'leri ile
--                VEYA admin rolu olanlar baskalarinin adina INSERT yapabilir.

-- Eski politikayi kaldir
DROP POLICY IF EXISTS "Bildirim Olusturma" ON public.notifications;

-- Yeni kısıtlı politika: 
-- * Normal kullanici: sadece kendi user_id'si ile bildirim olusturabilir
-- * Admin: herhangi bir user_id ile bildirim olusturabilir (toplu duyuru icin)
CREATE POLICY "Bildirim Olusturma"
  ON public.notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );


-- ═══════════════════════════════════════════════════════════
-- 3) AUTH LEAKED PASSWORD PROTECTION
-- ═══════════════════════════════════════════════════════════
-- Bu ayar SQL ile yapilamaz. Manual olarak:
--
-- Supabase Dashboard > Authentication > Attack Protection >
-- "Enable Leaked Password Protection" kutusunu isaretleyin.
--
-- Bu, HaveIBeenPwned.org veritabanina karsi kontrol yapar
-- ve ele gecirilmis sifrelerin kullanilmasini engeller.
-- ═══════════════════════════════════════════════════════════


-- Dogrulama: Lint sonrasinda bu sorgu 0 satir donmelidir
-- SELECT p.proname, n.nspname
-- FROM pg_proc p
-- JOIN pg_namespace n ON p.pronamespace = n.oid
-- WHERE n.nspname = 'public'
--   AND NOT (p.proconfig @> ARRAY['search_path=']);
