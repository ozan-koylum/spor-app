/**
 * =============================================================================
 * Spor App - Servis Katmanı Veri Sözleşmeleri (Service Contracts)
 * =============================================================================
 * Bu modül, `backend-agent` ile `frontend-agent` arasındaki tekil tip ve fonksiyon
 * sözleşmesidir (`PLAN.md` Bölüm 3). Ekran bileşenleri SQL veya tablo içi join
 * detaylarını bilmek zorunda kalmadan bu modüldeki JSDoc tiplerini ve fonksiyonları
 * doğrudan kullanabilir.
 */

/**
 * Hareket zorluk seviyesi.
 * @typedef {'Başlangıç' | 'Orta' | 'İleri'} HareketSeviyesi
 */

/**
 * Anatomi haritasından veya arama çubuğundan seçilen kas/grup parametresi.
 * @typedef {Object} SecilenKasBilgisi
 * @property {string} [muscleId] - Tıklanan alt kasın DB kimliği (ör. 'Calves', 'Pectoralis Clavicular')
 * @property {string} [muscleName] - Alt kasın görünen/DB adı
 * @property {string} muscleGroup - Kullanıcıya gösterilen Türkçe ana kas grubu (ör. 'Göğüs', 'Bacak', 'Baldır')
 * @property {string} [dbGroup] - Supabase `kaslar.kas_grubu` değeri ('Baldır' için 'Bacak', diğerlerinde `muscleGroup`)
 */

/**
 * React Navigation `MuscleReels` ekranına gönderilecek standart `route.params` sözleşmesi.
 * @typedef {Object} MuscleReelsRouteParams
 * @property {string} [muscleId] - Tıklanan alt kasın DB kimliği (ör. 'Calves', 'Pectoralis Clavicular')
 * @property {string} [muscleName] - Alt kasın görünen/DB adı
 * @property {string} muscleGroup - Kullanıcıya gösterilen Türkçe ana kas grubu (ör. 'Göğüs', 'Bacak', 'Baldır')
 * @property {string} [dbGroup] - Supabase `kaslar.kas_grubu` değeri ('Baldır' için 'Bacak', diğerlerinde `muscleGroup`)
 */

/**
 * Bir hareketin seçilen kas grubu içindeki belirli bir alt kasa etkisi.
 * @typedef {Object} AltKasEtkisi
 * @property {string} kas_adi - Supabase `kaslar.kas_adi` (ör. 'Triceps Lateral')
 * @property {number} etki_seviyesi - 1..100 arası etki yüzdesi
 */

/**
 * Reels akışında tek bir tam ekran video sayfasını temsil eden normalize edilmiş veri modeli.
 * Liste her zaman `etki_seviyesi` değerine göre AZALAN (DESC, 100 -> 1) sırada döner.
 * @typedef {Object} ReelsHareketKaydi
 * @property {string} hareket_adi - Tekil hareket adı (Primary Key, FlatList keyExtractor anahtarı)
 * @property {string} video_url - `storageVideoUrlGetir` ile çözümlenmiş tam oynatılabilir HTTPS .mp4 URL'si
 * @property {HareketSeviyesi} seviye - 'Başlangıç' | 'Orta' | 'İleri'
 * @property {number} etki_seviyesi - Seçilen kas grubundaki en yüksek etki yüzdesi (1..100)
 * @property {boolean} birincil_mi - `etki_seviyesi >= 51` ise `true`, ikincil/yardımcı etkiyse (`< 51`) `false`
 * @property {string} kas_grubu - Kullanıcıya gösterilen Türkçe kas grubu adı (ör. 'Göğüs', 'Baldır')
 * @property {string} birincil_alt_kas - Grup içinde bu hareketten en yüksek etkiyi alan alt kasın adı
 * @property {AltKasEtkisi[]} etkilenen_kaslar - Grup içinde etkilenen alt kasların etki sırasına göre listesi
 */

/**
 * Okuma servisleri için standart seçenekler.
 * @typedef {Object} ServisOkumaSecenekleri
 * @property {boolean} [hataFirlat=false] - `true` ise hata durumunda Türkçe mesajlı `Error` fırlatır
 */

/**
 * Supabase `public.kaslar` tablosundaki tek bir kas kaydı.
 * @typedef {Object} KasKaydi
 * @property {string} kas_adi - Alt kas adı (Primary Key, ör. 'Pectoralis Clavicular', 'Calves')
 * @property {string} kas_grubu - Türkçe ana kas grubu (ör. 'Göğüs', 'Bacak')
 */

export {
  hareketDetayGetir,
  kasGruplariniGetir,
  kasReelsHareketleriniGetir,
  servisHatasiniTemizle,
  sonServisHatasiGetir,
  storageVideoUrlGetir,
  tumKaslariGetir,
  turkceHataMesaji,
} from './fonksiyonlar.js';
