-- Add missing columns to swap_listings table
ALTER TABLE public.swap_listings
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS listing_id text,
  ADD COLUMN IF NOT EXISTS expiry_date timestamptz,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS district text;

-- Add check constraint for status to match TypeScript SwapListingStatus
-- 'pending' | 'active' | 'completed' | 'rejected' | 'expired'
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'valid_listing_status'
  ) THEN
    ALTER TABLE public.swap_listings
    ADD CONSTRAINT valid_listing_status 
    CHECK (status IN ('pending', 'active', 'completed', 'rejected', 'expired'));
  END IF;
END $$;
