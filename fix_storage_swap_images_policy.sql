-- "swap-images" klasörü için açık kalmış ve dışarıdan 
-- tüm dosya listesinin indirilmesine olanak tanıyan 2 tehlikeli kuralı siliyoruz.
-- Swap-images bucket'ı zaten Public olduğundan URL üzerinden resimler direkt görüntülenebilir.
-- Bu kuralların kaldırılması sadece tüm dosyaların listelenmesini engeller, sitendeki görselleri bozmaz.

DROP POLICY IF EXISTS "Resimler herkese açık" ON storage.objects;
DROP POLICY IF EXISTS "Resimlere erişim" ON storage.objects;
