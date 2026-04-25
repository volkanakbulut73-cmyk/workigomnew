-- "Resim Goruntuleme" adlı gereksiz ve geniş kapsamlı yetkiyi tamamen siliyoruz.
-- Bucket zaten "Public" (Herkese Açık) olduğu için URL ile resimler her türlü gösterilir.
-- Ancak bu policy açık kaldığı için hacker'lar Supabase API'si üzerinden 
-- klasördeki tüm resimlerin listesini topluca çekebiliyordu (directory listing).
-- Bu policy'yi kaldırmak listeleme zafiyetini kapatırken, sitendeki resimlerin görünmesini BOZMAZ.

DROP POLICY IF EXISTS "Resim Goruntuleme" ON storage.objects;
