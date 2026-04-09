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
 * drop policy if exists "Profiller herkes tarafından görülebilir" on public.profiles;
 * drop policy if exists "Kullanıcılar kendi profilini güncelleyebilir" on public.profiles;
 * drop policy if exists "Kullanıcılar kendi profilini ekleyebilir" on public.profiles;
 * create policy "Profiller herkes tarafından görülebilir" on public.profiles for select using (true);
 * create policy "Kullanıcılar kendi profilini güncelleyebilir" on public.profiles for update using (auth.uid() = id);
 * create policy "Kullanıcılar kendi profilini ekleyebilir" on public.profiles for insert with check (auth.uid() = id);
 * 
 * -- 2. İlanlar Tablosu (swap_listings)
 * create table if not exists public.swap_listings (
 *   id uuid default gen_random_uuid() primary key,
 *   listing_id text unique,
 *   owner_id uuid references public.profiles(id) not null,
 *   title text not null,
 *   description text,
 *   required_balance numeric,
 *   photo_url text,
 *   category text,
 *   condition text,
 *   status text default 'pending',
 *   created_at timestamptz default now()
 * );
 * -- Otomatik listing_id (WRK-XXXX) oluşturmak için trigger gereklidir.
 * -- Detaylar için implementation_plan.md dosyasına bakın.
 * alter table public.swap_listings enable row level security;
 * create policy "Ilanlari Goruntuleme" on public.swap_listings for select using (true);
 * create policy "Ilan Ekleme" on public.swap_listings for insert with check (auth.uid() = owner_id);
 * create policy "Ilan Silme" on public.swap_listings for delete using (auth.uid() = owner_id);
 * create policy "Ilan Guncelleme" on public.swap_listings for update using (auth.uid() = owner_id);
 * 
 * -- 3. İŞLEMLER (TRANSACTIONS) TABLOSU
 * create table if not exists public.transactions (
 *   id uuid default gen_random_uuid() primary key,
 *   seeker_id uuid references public.profiles(id) not null,
 *   supporter_id uuid references public.profiles(id),
 *   amount numeric not null,
 *   listing_title text,
 *   status text default 'waiting-supporter',
 *   support_percentage numeric default 20,
 *   qr_url text,
 *   created_at timestamptz default now(),
 *   qr_uploaded_at timestamptz,
 *   completed_at timestamptz
 * );
 * alter table public.transactions enable row level security;
 * create policy "Islemleri Goruntuleme" on public.transactions for select using (auth.uid() = seeker_id or auth.uid() = supporter_id or status = 'waiting-supporter');
 * create policy "Talep Olusturma" on public.transactions for insert with check (auth.uid() = seeker_id);
 * create policy "Talep Guncelleme" on public.transactions for update using (auth.uid() = seeker_id or auth.uid() = supporter_id or (supporter_id is null and status = 'waiting-supporter')) with check (auth.uid() = seeker_id or auth.uid() = supporter_id);
 * 
 * -- 4. MESAJLAŞMA (THREADS & MESSAGES)
 * create table if not exists public.threads (
 *   id uuid default gen_random_uuid() primary key,
 *   listing_id uuid references public.swap_listings(id) on delete set null,
 *   buyer_id uuid references public.profiles(id) not null,
 *   seller_id uuid references public.profiles(id) not null,
 *   type text check (type in ('market', 'task', 'private')),
 *   last_message text,
 *   updated_at timestamptz default now(),
 *   created_at timestamptz default now()
 * );
 * alter table public.threads enable row level security;
 * create policy "Mesajlasmalari Goruntuleme" on public.threads for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
 * create policy "Mesajlasma Olusturma" on public.threads for insert with check (auth.uid() = buyer_id or auth.uid() = seller_id);
 * 
 * create table if not exists public.messages (
 *   id uuid default gen_random_uuid() primary key,
 *   thread_id uuid references public.threads(id) on delete cascade not null,
 *   sender_id uuid references public.profiles(id) not null,
 *   receiver_id uuid references public.profiles(id) not null,
 *   content text not null,
 *   read boolean default false,
 *   created_at timestamptz default now()
 * );
 * alter table public.messages enable row level security;
 * create policy "Mesajlari Goruntuleme" on public.messages for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
 * create policy "Mesaj Gonderme" on public.messages for insert with check (auth.uid() = sender_id);
 * 
 * -- 5. BİLDİRİMLER (NOTIFICATIONS)
 * create table if not exists public.notifications (
 *   id uuid default gen_random_uuid() primary key,
 *   user_id uuid references public.profiles(id) on delete cascade not null,
 *   type text not null,
 *   title text not null,
 *   content text,
 *   link text,
 *   read boolean default false,
 *   created_at timestamptz default now()
 * );
 * alter table public.notifications enable row level security;
 * create policy "Bildirimleri Goruntuleme" on public.notifications for select using (auth.uid() = user_id);
 * create policy "Bildirim Guncelleme" on public.notifications for update using (auth.uid() = user_id);
 * create policy "Bildirim Olusturma" on public.notifications for insert with check (true);
 * 
 * -- 6. Depolama (Storage) Ayarı
 * -- Supabase Dashboard -> Storage üzerinden 'images' ve 'qr-codes' bucketlarını public olarak oluşturmalısınız.
 */

// @ts-expect-error - Vite env types might not be fully loaded
const env = import.meta.env || {};

// @ts-expect-error - Vite env types might not be fully loaded
const supabaseUrl = env.VITE_SUPABASE_URL;
// @ts-expect-error - Vite env types might not be fully loaded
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
