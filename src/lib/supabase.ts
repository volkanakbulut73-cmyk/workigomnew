import { createClient } from '@supabase/supabase-js';

/**
 * --- SQL KURULUMU VE POLİTİKALAR (RLS) ---
 * Uygulamanın veritabanına yazabilmesi için aşağıdaki SQL komutlarını 
 * Supabase SQL Editöründe çalıştırmanız gerekir.
 * 
 * -- 1. PROFILES TABLOSU (Kullanıcı Bilgileri)
 * create table if not exists public.profiles (
 *   id uuid references auth.users on delete cascade primary key,
 *   full_name text,
 *   avatar_url text,
 *   rating numeric default 5.0,
 *   location text default 'İstanbul',
 *   golden_hearts integer default 0,
 *   silver_hearts integer default 0,
 *   referral_code text unique,
 *   wallet_balance numeric default 0,
 *   total_earnings numeric default 0,
 *   iban text,
 *   created_at timestamptz default now()
 * );
 * 
 * alter table public.profiles enable row level security;
 * create policy "Profiller herkes tarafından görülebilir" on public.profiles for select using (true);
 * create policy "Kullanıcılar kendi profilini güncelleyebilir" on public.profiles for update using (auth.uid() = id);
 * create policy "Kullanıcılar kendi profilini ekleyebilir" on public.profiles for insert with check (auth.uid() = id);
 * 
 * -- 2. Depolama (Storage) Ayarı
 * insert into storage.buckets (id, name, public) values ('images', 'images', true);
 * insert into storage.buckets (id, name, public) values ('qr-codes', 'qr-codes', true);
 * create policy "Resim Yukleme" on storage.objects for insert with check (bucket_id = 'images' OR bucket_id = 'qr-codes');
 * create policy "Resim Goruntuleme" on storage.objects for select using (bucket_id = 'images' OR bucket_id = 'qr-codes');
 * 
 * -- 2. İlanlar Tablosu Politikaları
 * alter table public.swap_listings enable row level security;
 * create policy "Ilanlari Goruntuleme" on public.swap_listings for select using (true);
 * create policy "Ilan Ekleme" on public.swap_listings for insert with check (auth.uid() = owner_id);
 * create policy "Ilan Silme" on public.swap_listings for delete using (auth.uid() = owner_id);
 * 
 * -- 3. İŞLEMLER (TRANSACTIONS) TABLOSU POLİTİKALARI
 * alter table public.transactions enable row level security;
 * 
 * -- Görüntüleme: İlgili taraflar veya işlem beklemedeyse herkes
 * create policy "Islemleri Goruntuleme" on public.transactions for select using (
 *   auth.uid() = seeker_id or auth.uid() = supporter_id or status = 'waiting-supporter'
 * );
 * 
 * -- Oluşturma: Sadece talep sahibi
 * create policy "Talep Olusturma" on public.transactions for insert with check (
 *   auth.uid() = seeker_id
 * );
 * 
 * -- Güncelleme: İlgili taraflar veya destekçi katılımı
 * create policy "Talep Guncelleme" on public.transactions for update using (
 *   auth.uid() = seeker_id or 
 *   auth.uid() = supporter_id or 
 *   (supporter_id is null and status = 'waiting-supporter')
 * ) with check (
 *   auth.uid() = seeker_id or 
 *   auth.uid() = supporter_id
 * );
 * 
 * -- 4. YARDIMCI FONKSİYONLAR (HELPER FUNCTIONS)
 * -- İşlem görünürlüğünü kontrol eden güvenli fonksiyon
 * CREATE OR REPLACE FUNCTION public.can_view_transaction(tx_id uuid, user_id uuid)
 * RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
 *   SELECT EXISTS (
 *     SELECT 1 FROM public.transactions
 *     WHERE id = tx_id
 *     AND (
 *       status = 'waiting-supporter'
 *       OR seeker_id = user_id
 *       OR supporter_id = user_id
 *     )
 *   );
 * $$;
 * 
 * REVOKE EXECUTE ON FUNCTION public.can_view_transaction(uuid, uuid) FROM PUBLIC;
 * GRANT EXECUTE ON FUNCTION public.can_view_transaction(uuid, uuid) TO authenticated;
 */

// @ts-ignore
const env = import.meta.env || {};

// @ts-ignore
const supabaseUrl = env.VITE_SUPABASE_URL;
// @ts-ignore
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

const isConfigured = 
  !!supabaseUrl && 
  !!supabaseAnonKey && 
  !supabaseUrl.includes('placeholder') && 
  (supabaseUrl.startsWith('http://') || supabaseUrl.startsWith('https://'));

export const supabase = createClient(
  isConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
  isConfigured ? supabaseAnonKey : 'placeholder',
  {
    auth: {
      persistSession: isConfigured,
      autoRefreshToken: isConfigured,
      detectSessionInUrl: isConfigured,
    }
  }
);

export const isSupabaseConfigured = () => isConfigured;
