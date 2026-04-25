-- 1. `role_grantors` tablosunun güvenliği (RLS) aktif edilir
ALTER TABLE public.role_grantors ENABLE ROW LEVEL SECURITY;

-- 2. `role_grantors` genel yetkilendirme işlemlerini tutan bir yapı olduğu için, 
-- verinin sadece okunmasına (Read) izin veren 'FOR SELECT' politikası mühürlenir.
DROP POLICY IF EXISTS "Allow read access for role_grantors" ON public.role_grantors;
CREATE POLICY "Allow read access for role_grantors"
ON public.role_grantors
FOR SELECT
USING (true);

-- 3. AUDIT MÜDAHALESİ: RLS özelliği kapalı (false) unutulmuş olan  
-- public şemasındaki DİĞER TÜM TABLOLARI tarayıp, güvenliklerini otomatik aktif eden döngü:
DO $$
DECLARE
    row_record RECORD;
BEGIN
    FOR row_record IN 
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
          AND rowsecurity = false
    LOOP
        EXECUTE 'ALTER TABLE public.' || quote_ident(row_record.tablename) || ' ENABLE ROW LEVEL SECURITY';
    END LOOP;
END
$$;
