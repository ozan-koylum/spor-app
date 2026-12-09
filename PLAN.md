# PLAN.md — Spor App Özellik Geliştirme ve Handoff Planı

> **Tek Doğruluk Kaynağı (Single Source of Truth):** Bu dosya `architect-agent` tarafından oluşturulmuş olup `backend-agent` -> `frontend-agent` -> `qa-agent` iş akışı boyunca tüm mimari kararların, veri sözleşmelerinin ve devir (handoff) kayıtlarının merkezi referansıdır.

---

## 1. Aktif Özellik Özeti & Kabul Kriterleri

### Aktif Özellik
**Feature 1: Kas Egzersiz Videoları (`.mp4`) & Kasa Tıklayınca Doğrudan Etki Sıralı Reels Akışı**

### Hedef
1. Veritabanında (`public.hareketler`) ve `supabase/seed.sql` içerisinde bulunan `Big_Buck_Bunny`, `Jellyfish`, `Sintel` gibi sporla ilgisiz test videolarını gerçek, hızlı yüklenen, doğrudan oynatılabilir **H.264 `.mp4`** kas/egzersiz videolarıyla (Supabase Storage `videos` bucket'ına yükleyerek ve/veya HTTP `200 OK` + `video/mp4` doğrulanmış kalıcı public `.mp4` URL'leri kullanarak) değiştirmek.
2. `AntrenmanScreen` üzerindeki `"Egzersizleri Gör"` ara butonunu ve eski metin listeli `Modal` yapısını tamamen kaldırarak; kullanıcı anatomi haritasında (`BodyMap`) bir kasa dokunduğunda **veya** üst arama çubuğundan bir kas grubu seçtiğinde **hiçbir ara butona basmadan doğrudan** tam ekran dikey kaydırmalı (Reels / TikTok tarzı) video akış ekranına (`MuscleReelsScreen`) yönlendirmek.
3. Videoları seçilen kas grubu (veya `Baldır` / `Calves`) için **`etki_seviyesi` en yüksekten en düşüğe (`DESC`, `100 -> 1`)** sıralı, hem birincil (`>= 51`) hem ikincil (`< 51`) hareketleri kapsayacak ve grup içi mükerrer hareketleri en yüksek etki puanıyla tekilleştirecek şekilde sunmak.

### Kabul Kriterleri (Acceptance Criteria)
- [x] **AC-1 (Gerçek Spor Videoları):** Canlı Supabase `public.hareketler` tablosundaki 87 hareketin tamamında ve `supabase/seed.sql` dosyasında `test-videos.co.uk`, `commondatastorage.googleapis.com`, `Big_Buck_Bunny`, `Jellyfish`, `Sintel` veya `'yakında'` içeren **0 kayıt** kalmalıdır. Tüm `video_url` değerleri gerçek spor/egzersiz içeriğine sahip, H.264 `.mp4` formatında ve `anon` rolüyle doğrudan erişilebilir (`HTTP 200` / `206`, `Content-Type: video/mp4`) olmalıdır.
- [x] **AC-2 (Geriye Dönük Uyumluluk):** `TakvimScreen.js` tarafından kullanılan `grubaGoreHareketleriGetir(grupAdi, secenekler)` fonksiyonunun imzası, dönüş şeması ve `etki_seviyesi >= 51` filtresi **kesinlikle değiştirilmemelidir**.
- [x] **AC-3 (Etki Sıralı & Tekilleştirilmiş Reels Verisi):** Yeni `kasReelsHareketleriniGetir(secilenKasBilgisi, secenekler)` fonksiyonu:
  - `Baldır` (`muscleId === 'Calves'` veya `muscleGroup === 'Baldır'`) seçildiğinde yalnızca `kas_adi = 'Calves'` hareketlerini getirmelidir.
  - `Bacak` (`muscleGroup === 'Bacak'`) seçildiğinde `kas_grubu = 'Bacak'` içinden `Calves` **hariç** alt kasların (`Quads`, `Glutes`, `Hams`, `Hip Flexors`, `Adductors`) hareketlerini getirmelidir.
  - Diğer tüm Türkçe ana kas gruplarında ilgili `dbGroup` altındaki tüm alt kasların hem birincil (`>= 51`) hem ikincil (`< 51`) hareketlerini getirmelidir.
  - Aynı hareket grup içinde birden fazla alt kası etkiliyorsa (örn. `EZ Bar Skull Crusher` -> `Triceps Lateral: 98`, `Triceps Long: 96`) `hareket_adi` bazında tekilleştirmeli ve **en yüksek `etki_seviyesi` (`98`)** değerini esas almalıdır.
  - Sonuç listesini `etki_seviyesi DESC` (`100 -> 1`), eşitlik halinde `hareket_adi ASC` (`tr-TR`) sırasıyla ve `storageVideoUrlGetir` ile çözümlenmiş tam `.mp4` URL'leriyle döndürmelidir.
- [x] **AC-4 (Ara Butonsuz Doğrudan Geçiş):** `AntrenmanScreen.js` içindeki `"Egzersizleri Gör"` butonu ve eski egzersiz listesi `Modal`'ı tamamen kaldırılmalıdır. `BodyMap` üzerinde bir kasa dokunulduğunda veya arama sonuçlarından bir kas grubu seçildiğinde doğrudan `MuscleReels` ekranına geçiş yapılmalıdır (aynı kasa geri dönülüp tekrar tıklandığında da geçiş sorunsuz çalışmalıdır).
- [x] **AC-5 (Tam Ekran Dikey Reels Deneyimi & SDK 58 `expo-video` Uyumu):**
  - `MuscleReelsScreen` alt sekme çubuğunun (`MainTabs`) üzerinde tam ekran (`Stack.Screen`) açılmalı ve hem **misafir (`session === null`)** hem **giriş yapmış (`session !== null`)** kullanıcılara açık olmalıdır.
  - Dikey tam ekran sayfalama (`FlatList` + `pagingEnabled` + `onLayout` ile ölçülen dinamik sayfa yüksekliği) ile her sayfada tek bir video gösterilmelidir.
  - `<VideoView />` üzerinde Android SDK 58 `SurfaceView` örtüşme hatasını önlemek için `surfaceType="textureView"` ve `nativeControls={false}` kullanılmalıdır.
  - **Hotfix 1 (Android JSI Thread Güvenliği):** `expo-video@58.0.14` Android `VideoPlayer.constructor` içinde `IllegalStateException: Player is accessed on the wrong thread ('mqt_v_js' vs 'main')` çökmesini önlemek için `useVideoPlayer(source, setup)` **yalnızca 2 argümanla** çağrılmalı; `playerBuilderOptions` / `videoChangeFrameRateStrategy` kesinlikle geçilmemelidir.
  - Bellek ve donanım decoder (`MediaCodec`) sızıntısını önlemek için `FlatList`'teki tüm öğeler için aynı anda `useVideoPlayer` mount edilmemeli; yalnızca aktif (veya `aktif ± 1`, aktif olmayan kesinlikle `pause` durumunda) öğede player mount edilmelidir.
  - Ekran odağını kaybettiğinde (`useIsFocused() === false`), uygulama arka plana geçtiğinde (`AppState`) veya ekran kapatıldığında video oynatımı derhal durdurulmalıdır.
- [x] **AC-6 (Kalite Kapısı & Hotfix 1 Regresyon Testi):** `npx tsc --noEmit` sıfır hata ile geçmeli, `__tests__/muscleReels.contract.test.mjs` içindeki `videoChangeFrameRateStrategy` regresyon testi dahil tüm `qa-agent` testleri başarılı olmalıdır.

---

## 2. Mimari Kararlar & Dosya Yapısı

### 2.1. Video Depolama ve Sunum Mimarisi
- Supabase projesinde `videos` adında herkese açık (`public = true`, `allowed_mime_types = ['video/mp4']`, `50 MB` limitli) Storage bucket ve `anon, authenticated` için `SELECT` RLS politikası (`supabase/rls_ve_trigger.sql` satır 93-104) halihazırda mevcuttur.
- **Tercih Edilen Yöntem:** `backend-agent`, 11 kas grubunun egzersiz kategorilerine uygun gerçek, telifsiz/açık lisanslı, hızlı başlayan (H.264 `.mp4`, mobil uyumlu boyut/çözünürlük) spor/egzersiz videolarını temin edip doğrulayarak **Supabase Storage `videos` bucket'ına yüklemeli** (veya Storage yüklemesiyle birlikte %100 doğrulanmış doğrudan `.mp4` bağlantılarını kullanmalı) ve `public.hareketler.video_url` sütununu bu gerçek videolarla güncellemelidir.
- Supabase Storage `videos` bucket'ındaki dosyalar için `hareketler.video_url` sütununa tam public URL (`https://<project>.supabase.co/storage/v1/object/public/videos/<dosya>.mp4`) veya `storageVideoUrlGetir` ile tam URL'ye çevrilen dosya yolu yazılabilir; `kasReelsHareketleriniGetir` her zaman `storageVideoUrlGetir()` çağırarak UI katmanına doğrudan oynatılabilir `https://...` `.mp4` URL'si teslim eder.
- `supabase/seed.sql` içindeki 87 hareketin tamamı aynı gerçek video URL'leriyle güncellenmeli ve `ON CONFLICT (hareket_adi) DO UPDATE` bloğu eski `test-videos.co.uk` / `commondatastorage` kayıtlarını yeni URL'lerle güncelleyecek şekilde korunmalıdır.

### 2.2. Navigasyon Mimarisi (`App.js`)
- `MuscleReels` rotası `App.js` içindeki kök `Stack.Navigator` altına **koşulsuz** (`!session` veya `session` bloğunun dışında, `MainTabs`'in hemen yanına) eklenir:
  - Rota adı: `'MuscleReels'`
  - Seçenekler: `{ headerShown: false, animation: 'slide_from_right' }`
- Böylece:
  1. Alt sekme çubuğu (`Takvim / Antrenman / Profil`) Reels izlenirken gizlenir, tam ekran dikey deneyim sağlanır.
  2. Misafir kullanıcılar (`session === null`) giriş yapmaya zorlanmadan kas videolarını izleyebilir.
  3. Android donanım geri tuşu, iOS kenardan kaydırma (swipe-back) ve sol üstteki geri butonu tek adımda `AntrenmanScreen`'e geri döner.
- **SafeArea Notu:** `App.js` kökünde `<SafeAreaView edges={['top', 'left', 'right']}>` zaten aktif olduğu için `MuscleReelsScreen` üst güvenli alanı ikinci kez eklememeli; yalnızca alt bilgi katmanında `useSafeAreaInsets().bottom` (`Math.max(insets.bottom, 16)`) kadar alt boşluk bırakmalıdır. Sayfa yüksekliği kesinlikle `Dimensions.get('window').height` ile değil, `MuscleReelsScreen` ana kapsayıcısının `onLayout` (`event.nativeEvent.layout.height`) değeriyle ölçülmelidir (kaydırma kaymasını / snap drift'i sıfırlamak için zorunlu).

### 2.3. Doğrudan Geçiş Akışı (`AntrenmanScreen.js`)
- Kaldırılacaklar:
  - Alt bardaki `"Egzersizleri Gör"` (`Pressable`), `handleOpenExercises`, `egzersizleriYukle`, `seviyeRozetStili` (Reels bileşenine taşınacak).
  - `exercisesModalVisible`, `exercises`, `exercisesLoading`, `exercisesError` state'leri ve `<Modal>` JSX ağacı ile ilgili tüm modal stilleri.
- Yeni Akış (`openMuscleReels(muscle)`):
  - `BodyMap` `onSelect` tetiklendiğinde (`handleSelectMuscle(muscle)`):
    1. `setSelectedMuscle(muscle)` (harita üzerindeki dış anahat vurgusu güncellenir).
    2. Hızlı çift dokunmayı (double-push) önleyen kısa kilit (`isNavigatingRef`) kontrol edilerek `navigation.getParent()?.navigate('MuscleReels', params)` (fallback: `navigation.navigate('MuscleReels', params)`) çağrılır.
  - Üst arama çubuğundan bir kas grubu seçildiğinde (`handleSelectSearchResult(item)`):
    1. `Keyboard.dismiss()`, `setSearchText('')`, `setSelectedMuscle(item.sampleMuscle)`.
    2. Görünüm yönü (`front` / `back`) eşleşmiyorsa `setBodyView(item.preferredView)`.
    3. Doğrudan `openMuscleReels(item.sampleMuscle)` çağrılır.
  - Alt Bar (`bottomBar`): `"Egzersizleri Gör"` butonu olmadan sade bir durum/ipucu çubuğuna dönüştürülür (ör. `"Videoları izlemek için haritadan bir kasa dokunun"` / son seçilen kas grubu göstergesi + seçimi temizle `X` ikonu).
  - **Önemli:** Navigasyon `useEffect([selectedMuscle])` içinde **değil**, doğrudan kullanıcı etkileşim callback'i içinde tetiklenmelidir; böylece kullanıcı Reels'ten geri dönüp aynı kasa tekrar dokunduğunda da anında Reels ekranı açılır.

### 2.4. `expo-video` (Expo SDK 58) Yaşam Döngüsü ve Performans Kuralları
- **Doğrulanmış SDK 58 İmportları:**
  ```js
  import { useEvent } from 'expo';
  import { useVideoPlayer, VideoView } from 'expo-video';
  ```
- **Android Z-Order / Paging Düzeltmesi:**
  - `<VideoView />` üzerinde mutlaka `surfaceType="textureView"` ve `nativeControls={false}` verilmelidir (`SurfaceView` sayfalı `FlatList` içinde üst üste binme ve kırpılma hatasına yol açar).
- **Video Kadrajlama (`contentFit`):**
  - Egzersiz videolarında hareket formunun (baş/ayak/ekipman açılarının) kırpılmaması için siyah (`#000000`) tuval üzerinde `contentFit="contain"` (veya dikey/yatay orana uyumlu güvenli yerleşim) kullanılmalıdır.
- **Bellek ve Decoder (`MediaCodec`) Koruması:**
  - `FlatList` içerisindeki tüm satırlarda `useVideoPlayer` çağrılması **kesinlikle yasaktır**.
  - `ReelVideoItem` bileşeni yalnızca `shouldMountPlayer` (`index === activeIndex` veya `Math.abs(index - activeIndex) <= 1`) doğru olduğunda iç `<ActiveReelPlayer />` bileşenini mount etmelidir.
  - Yalnızca `isActive && isScreenFocused && appState === 'active' && !isManuallyPaused` koşulu sağlandığında `player.play()` çalışmalı; aksi tüm durumlarda `player.pause()` çağrılmalıdır.
- **Önbellekleme (Caching):**
  - `Platform.OS !== 'web'` (iOS ve Android) için kaynak `{ uri: item.video_url, useCaching: true }` olarak, Web için doğrudan `item.video_url` string değeri olarak `useVideoPlayer`'a verilmelidir.
- **Hotfix 1 — Android `VideoPlayer.constructor` Wrong Thread (`mqt_v_js` vs `main`) Kuralı (KRİTİK):**
  - **Çalışma Zamanı Hatası (Android):**
    `Call to function 'VideoPlayer.constructor' has been rejected. -> Caused by: java.lang.IllegalStateException: Player is accessed on the wrong thread. Current thread: 'mqt_v_js' Expected thread: 'main'`
  - **Doğrulanmış Kök Neden (`expo-video@58.0.14`):**
    `node_modules/expo-video/android/src/main/java/expo/modules/video/player/VideoPlayer.kt` (satır 77–93) içerisinde `ExoPlayer.Builder(context, renderersFactory)` `setLooper(context.mainLooper)` ile yapılandırılıp `.build()` çağrıldıktan hemen sonra, JSI kurucu çağrısının çalıştığı JS thread'i (`mqt_v_js`) üzerinde senkron olarak:
    ```kotlin
    .apply {
      playerBuilderOptions?.videoChangeFrameRateStrategy?.let {
        videoChangeFrameRateStrategy = it.toMedia3Strategy()
      }
    }
    ```
    çalıştırılmaktadır. `playerBuilderOptions.videoChangeFrameRateStrategy` null olmadığında (`PLAYER_BUILDER_OPTIONS = { videoChangeFrameRateStrategy: 'off' }`), Media3 `ExoPlayerImpl.verifyApplicationThread()` kontrolü `mqt_v_js !== main` nedeniyle anında `IllegalStateException` fırlatmaktadır.
  - **Zorunlu Kural:** `ReelVideoItem.js` içinde `PLAYER_BUILDER_OPTIONS` / `{ videoChangeFrameRateStrategy: ... }` **tamamen kaldırılmalı** ve `useVideoPlayer(source, setup)` **yalnızca 2 argümanla** (`source` ve `setup` callback) çağrılmalıdır (`createVideoPlayer` veya `useVideoPlayer` çağrılarına 3. `playerBuilderOptions` argümanı kesinlikle geçilmemelidir).

### 2.5. Hedef Dosya Yapısı

```text
spor-app/
├── PLAN.md                                      # [architect-agent / qa-agent] Mimari plan ve handoff kaydı
├── App.js                                       # [frontend-agent] Kök Stack.Navigator'a 'MuscleReels' rotası eklenmesi
├── supabase/
│   └── seed.sql                                 # [backend-agent] 87 hareket için gerçek H.264 .mp4 video URL'leri
├── src/
│   ├── services/
│   │   ├── contracts.js                         # [backend-agent] YENİ: JSDoc @typedef veri sözleşmeleri ve servis kontratları
│   │   └── fonksiyonlar.js                      # [backend-agent] kasReelsHareketleriniGetir() eklenmesi (grubaGoreHareketleriGetir korunur)
│   ├── screens/
│   │   ├── AntrenmanScreen.js                   # [frontend-agent] Modal & butonun kaldırılması, kasa tıklayınca doğrudan MuscleReels geçişi
│   │   └── MuscleReelsScreen.js                 # [frontend-agent] YENİ: Tam ekran dikey kaydırmalı etki sıralı Reels video ekranı
│   └── components/
│       └── reels/
│           └── ReelVideoItem.js                 # [frontend-agent] YENİ: expo-video tabanlı tekil Reels sayfası ve bilgi katmanı
└── __tests__/
    └── muscleReels.contract.test.mjs            # [qa-agent] YENİ: Sıralama, tekilleştirme, Calves ayrımı ve video URL doğrulama testleri
```

---

## 3. Veri Sözleşmesi (`src/services/contracts.js` Spesifikasyonu)

`backend-agent` tarafından `src/services/contracts.js` dosyası oluşturulacak ve `frontend-agent` yalnızca bu sözleşmeye bağlı kalarak ekranları geliştirecektir.

### 3.1. JSDoc Tip Tanımları (`src/services/contracts.js`)

```javascript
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
 * React Navigation `MuscleReels` ekranına gönderilecek standart route.params sözleşmesi.
 * @typedef {Object} MuscleReelsRouteParams
 * @property {string} [muscleId]
 * @property {string} [muscleName]
 * @property {string} muscleGroup
 * @property {string} [dbGroup]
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
```

### 3.2. Servis Fonksiyonu Sözleşmesi

```javascript
/**
 * Seçilen kas veya Türkçe ana kas grubu için Reels video akışı hareketlerini getirir.
 *
 * Kurallar:
 * 1. `muscleId === 'Calves'` veya `muscleGroup === 'Baldır'` ise yalnızca `kas_adi = 'Calves'` kayıtlarını getirir.
 * 2. `muscleGroup === 'Bacak'` (ve `muscleId !== 'Calves'`) ise `kas_grubu = 'Bacak'` içinden `Calves` HARİÇ tüm alt kasları getirir.
 * 3. Diğer tüm gruplarda `kas_grubu = (dbGroup || muscleGroup)` altındaki tüm alt kasları getirir.
 * 4. Hem birincil (`>= 51`) hem ikincil (`< 51`) hareketler dahildir.
 * 5. Aynı `hareket_adi` birden fazla alt kasta geçiyorsa tekilleştirilir ve `MAX(etki_seviyesi)` alınır.
 * 6. Sonuç `etki_seviyesi DESC`, eşitlikte `hareket_adi ASC ('tr-TR')` sıralıdır.
 * 7. Misafir modunda (`anon`) tam çalışır; hata oluşursa `okumaHatasiYonet` üzerinden Türkçe hata kaydeder.
 *
 * @param {SecilenKasBilgisi | string} secilenKasBilgisi
 * @param {ServisOkumaSecenekleri} [secenekler]
 * @returns {Promise<ReelsHareketKaydi[]>}
 */
export async function kasReelsHareketleriniGetir(secilenKasBilgisi, secenekler = {})
```

- `src/services/contracts.js` dosyası yukarıdaki JSDoc tiplerini tanımlayacak ve `fonksiyonlar.js` içerisindeki `kasReelsHareketleriniGetir`, `tumKaslariGetir`, `storageVideoUrlGetir`, `sonServisHatasiGetir`, `servisHatasiniTemizle` fonksiyonlarını tipleriyle birlikte yeniden dışa aktaracaktır (`re-export`).

---

## 4. Ajan Görev Dağılımı (Task Checklist)

### Aşama 1 — `backend-agent` (`supabase/**`, `src/services/**`, Canlı Supabase)
- [x] **B-1 (Gerçek Kas/Egzersiz MP4 Videolarının Hazırlanması & Storage/DB Güncellemesi):**
  - 11 kas grubuna (`Boyun`, `Göğüs`, `Karın`, `Omuz`, `Biceps`, `Triceps`, `Ön Kol`, `Bacak`, `Baldır`, `Trapez`, `Sırt`) uygun, hızlı açılan, doğrudan stream edilebilir **H.264 `.mp4`** gerçek spor/egzersiz videolarını bul veya indirip Supabase Storage `videos` bucket'ına yükle.
  - Her bir video URL'sinin `HTTP 200` / `206` ve `video/mp4` döndürdüğünü doğrula.
  - Canlı Supabase `public.hareketler` tablosundaki 87 hareketin tamamını gerçek egzersiz `.mp4` URL'leriyle güncelle (`Big_Buck_Bunny`, `Jellyfish`, `Sintel`, `test-videos.co.uk` tamamen temizlensin).
  - `supabase/seed.sql` dosyasını canlı veritabanıyla %100 senkronize olacak şekilde aynı gerçek `.mp4` URL'leriyle güncelle.
- [x] **B-2 (`kasReelsHareketleriniGetir` Servis Fonksiyonu):**
  - `src/services/fonksiyonlar.js` içerisine (Bölüm B'ye) `kasReelsHareketleriniGetir(secilenKasBilgisi, secenekler = {})` fonksiyonunu ekle.
  - `grubaGoreHareketleriGetir` fonksiyonuna **dokunma** (`TakvimScreen.js` uyumluluğu korunacak).
  - `Baldır` (`Calves`) ayrımını, `Bacak` grubunda `Calves` dışlamasını, `hareket_adi` bazında `MAX(etki_seviyesi)` tekilleştirmesini, `storageVideoUrlGetir` çözümlemesini ve `etki_seviyesi DESC` + `hareket_adi ASC ('tr-TR')` sıralamasını uygula.
- [x] **B-3 (`src/services/contracts.js` Oluşturulması):**
  - Bölüm 3'te tanımlanan JSDoc `@typedef` tiplerini ve servis re-export'larını içeren `src/services/contracts.js` dosyasını oluştur.
- [x] **B-4 (Backend Öz Doğrulama):**
  - Canlı Supabase üzerinden örnek kas grupları (`Göğüs`, `Triceps`, `Bacak`, `Baldır`, `Sırt`) için sorgu sonuçlarının doğru sıralandığını, tekilleştiğini ve dönen `video_url` bağlantılarının erişilebilir gerçek `.mp4` olduğunu doğrula; bulguları Orchestrator'a raporla.

### Aşama 2 — `frontend-agent` (`App.js`, `src/screens/**`, `src/components/**`)
- [x] **F-1 (`ReelVideoItem.js` Bileşeninin Oluşturulması):**
  - `src/components/reels/ReelVideoItem.js` dosyasını oluştur.
  - Doğrulanmış Expo SDK 58 API'lerini kullan: `import { useEvent } from 'expo'` ve `import { useVideoPlayer, VideoView } from 'expo-video'`.
  - Yalnızca `shouldMountPlayer` aktifken iç `<ActiveReelPlayer />` bileşenini mount et; `<VideoView />` üzerinde `surfaceType="textureView"`, `nativeControls={false}`, `contentFit="contain"` (siyah `#000000` arka plan üzerinde hareket formunu kırpmadan tam görünüm) kullan.
  - Platform önbelleklemesi: `Platform.OS === 'web' ? item.video_url : { uri: item.video_url, useCaching: true }`.
  - Dokunarak oynat/duraklat (`play/pause`), yükleniyor (`buffering`), video oynatma hatası + `"Tekrar Dene"` aksiyonu ve alt bilgi katmanını (`hareket_adi`, `%{etki_seviyesi} Etki` + ilerleme çubuğu + Birincil/İkincil etiketi, `seviye` rozeti, hedef alt kas bilgisi) tasarla.
- [x] **F-2 (`MuscleReelsScreen.js` Ekranının Oluşturulması):**
  - `src/screens/MuscleReelsScreen.js` dosyasını oluştur ve veriyi `src/services/contracts.js` (veya `src/services/fonksiyonlar.js`) içindeki `kasReelsHareketleriniGetir` ile çek.
  - `onLayout` ile kapsayıcı yüksekliğini (`viewportHeight`) dinamik ölç; `FlatList` üzerinde `pagingEnabled`, `snapToInterval={viewportHeight}`, `decelerationRate="fast"`, `getItemLayout` ve `onViewableItemsChanged` ile aktif video indeksini yönet.
  - Üst yüzen barda Geri butonu (`navigation.goBack()`), Türkçe kas grubu başlığı (`"<muscleGroup> Egzersizleri"`), sıra sayacı (`"1 / N"`) ve Ses Aç/Kapat (`isMuted` toggle) butonunu konumlandır.
  - `useIsFocused()` ve `AppState` dinleyicisi ile ekran odaktan çıktığında veya uygulama arka plana alındığında oynatmayı kesin olarak durdur.
  - Yükleniyor, Türkçe hata + `"Tekrar Dene"` ve boş liste + `"Haritaya Dön"` durumlarını eksiksiz ele al.
- [x] **F-3 (`App.js` Navigasyon Kaydı):**
  - `MuscleReelsScreen` ekranını `App.js` içindeki kök `Stack.Navigator`'a hem misafir (`!session`) hem oturum açmış (`session`) kullanıcıların erişebileceği şekilde (`headerShown: false`) ekle.
- [x] **F-4 (`AntrenmanScreen.js` Doğrudan Geçiş Güncellemesi):**
  - `"Egzersizleri Gör"` butonunu, `handleOpenExercises` fonksiyonunu ve eski egzersiz listesi `<Modal>` yapısını tamamen kaldır.
  - `BodyMap` üzerinde bir kasa tıklandığında (`handleSelectMuscle`) veya arama çubuğundan bir kas grubu seçildiğinde (`handleSelectSearchResult`) hızlı çift tıklama korumasıyla doğrudan `MuscleReels` ekranına `{ muscleId, muscleName, muscleGroup, dbGroup }` parametreleriyle yönlendir.

### Aşama 3 — `qa-agent` (`__tests__/**`, `PLAN.md` QA Bölümü)
- [x] **Q-1 (Sınır & Güvenlik Denetimi):**
  - `git status` / `git diff --name-only` ile hiçbir ajanın yetki alanı dışına çıkmadığını, gizli anahtar (`service_role`) sızmadığını ve `grubaGoreHareketleriGetir` davranışının (`TakvimScreen.js` uyumu) bozulmadığını doğrula.
- [x] **Q-2 (Veri, Video URL & Kontrat Testleri):**
  - `__tests__/muscleReels.contract.test.mjs` altında otomatik test betiği yaz ve çalıştır:
    - Tüm kas gruplarında (`Göğüs`, `Triceps`, `Bacak`, `Baldır`, `Sırt` vb.) `etki_seviyesi DESC` sıralamasının doğruluğu.
    - Grup içi mükerrer hareketlerin `MAX(etki_seviyesi)` ile tekilleştirildiği.
    - `Bacak` ve `Baldır` (`Calves`) ayrımının sızıntısız çalıştığı.
    - Hem birincil (`>= 51`) hem ikincil (`< 51`) hareketlerin listede yer aldığı.
    - Veritabanı ve `seed.sql` içinde hiçbir eski test videosu (`Big_Buck_Bunny`, `Jellyfish`, `Sintel`) kalmadığı ve örnek video URL'lerinin `HTTP 200/206` döndürdüğü.
- [x] **Q-3 (UI Yaşam Döngüsü, Misafir Modu & Statik Analiz):**
  - `MuscleReelsScreen` ve `ReelVideoItem` kodunda `surfaceType="textureView"`, aktif olmayan satırlarda player unmount/pause, `useIsFocused` odak temizliği, misafir modunda (`!session`) erişilebilirlik ve `AntrenmanScreen`'de eski buton/modalın tamamen kalktığını denetle.
  - `npx tsc --noEmit` çalıştırarak sıfır tip/sözdizimi hatası olduğunu doğrula.
- [x] **Q-4 (QA Kararı):**
  - Sonuçları `PLAN.md` altındaki **Bölüm 6: QA Onay Durumu** alanına işle (`ONAYLANDI` veya satır bazlı hata raporuyla `REDDEDİLDİ`).

### Hotfix 1 — Android `VideoPlayer.constructor` Wrong Thread (`mqt_v_js` vs `main`) Hatası
- [x] **HF-F1 (`frontend-agent` — `src/components/reels/ReelVideoItem.js`):**
  - `src/components/reels/ReelVideoItem.js` dosyasındaki `PLAYER_BUILDER_OPTIONS` sabitini (`{ videoChangeFrameRateStrategy: 'off' }` ve ilgili JSDoc yorumunu) tamamen kaldır.
  - `useVideoPlayer(source, setup)` çağrısını **yalnızca 2 argümanla** (`source` ve `(instance) => { ... }` setup callback'i) bırak; Android JSI thread çökmesini tetikleyen 3. `playerBuilderOptions` argümanını **kesinlikle geçme**.
- [x] **HF-Q1 (`qa-agent` — `__tests__/muscleReels.contract.test.mjs` & QA Onayı):**
  - `__tests__/muscleReels.contract.test.mjs` içine `ReelVideoItem.js` çalıştırılabilir kodunda `useVideoPlayer` / `createVideoPlayer` çağrılarına hiçbir zaman `videoChangeFrameRateStrategy` veya `PLAYER_BUILDER_OPTIONS` geçilmediğini doğrulayan regresyon testi ekle.
  - `node --test __tests__/muscleReels.contract.test.mjs` ve `npx tsc --noEmit` komutlarını çalıştırarak sıfır hata doğrula.
  - `PLAN.md` **Bölüm 1 (`AC-6`)**, **Bölüm 5 (Handoff Kaydı)** ve **Bölüm 6 (QA Onay Durumu -> `ONAYLANDI`)** alanlarını güncelle.

---

## 5. Handoff Kaydı (Handoff Log)

### [2026-12-08] `architect-agent` -> `Orchestrator`
- **Alınan Mimari Kararlar:**
  1. `TakvimScreen.js` geriye dönük uyumluluğunu %100 korumak için `grubaGoreHareketleriGetir` (`>= 51`) dokunulmadan bırakıldı; Reels akışı için hem birincil hem ikincil hareketleri kapsayan, `Calves`/`Baldır` ayrımını yapan ve grup içinde `MAX(etki_seviyesi)` ile tekilleştirip `DESC` sıralayan `kasReelsHareketleriniGetir` servisi tasarlandı.
  2. `MuscleReelsScreen`, alt sekme çubuğunu gizlemek ve misafir modunda da (`session === null`) engelsiz çalışmak üzere `App.js` kök `Stack.Navigator` seviyesine yerleştirildi.
  3. `App.js` içindeki mevcut `<SafeAreaView edges={['top', 'left', 'right']}>` yapısı nedeniyle `FlatList` sayfa yüksekliğinin `Dimensions.get('window').height` yerine `onLayout` üzerinden ölçülmesi zorunlu kılındı (sayfa kayması / snap drift önlemi).
  4. Expo SDK 58 `expo-video` için `surfaceType="textureView"`, `nativeControls={false}` ve yalnızca aktif/komşu pencerede `useVideoPlayer` mount edilmesi kuralları tanımlandı.
- **Oluşturulan / Değiştirilen Dosyalar:**
  - `PLAN.md` (oluşturuldu)
- **Açık Noktalar / Sonraki Adım:**
  - `backend-agent` tarafından gerçek H.264 `.mp4` spor/egzersiz videolarının Supabase Storage `videos` bucket / `public.hareketler` ve `supabase/seed.sql` üzerine işlenmesi, ardından `kasReelsHareketleriniGetir` ve `src/services/contracts.js` implementasyonuna geçilmesi.

### [2026-12-09] `backend-agent` -> `Orchestrator`
- **Alınan Kararlar & Doğrulamalar:**
  1. 87 hareketin tamamı **65 tekil, filigransız, gerçek spor/egzersiz H.264 (`avc1`) 720p `faststart` `.mp4` videosu** ile eşleştirildi (`65/65` URL için Referer/Cookie olmadan `HTTP 206 Partial Content`, `content-type: video/mp4`, `access-control-allow-origin: *` ve ilk 64 KB içinde `moov` atomu doğrulandı; her kas grubunda ardışık egzersizlerin farklı video göstermesi sağlandı).
  2. Canlı Supabase (`vokjzwrwhdnxyarheypg`) `public.hareketler` tablosu ve `supabase/seed.sql` senkronize edildi (`eski_test_video_sayisi = 0`).
  3. `grubaGoreHareketleriGetir` (`TakvimScreen.js` uyumu) korunarak `kasReelsHareketleriniGetir` eklendi; 11 kas grubunun tamamında `anon` rolüyle sıralama (`etki_seviyesi DESC`), grup içi `MAX(etki_seviyesi)` tekilleştirme ve `Bacak`/`Baldır` (`Calves`) izolasyonu doğrulandı.
  4. `src/services/contracts.js` JSDoc tip tanımları ve servis re-export'ları ile oluşturuldu.
- **Oluşturulan / Değiştirilen Dosyalar:**
  - `supabase/seed.sql` (güncellendi)
  - `src/services/fonksiyonlar.js` (güncellendi)
  - `src/services/contracts.js` (oluşturuldu)
- **Açık Noktalar / Sonraki Adım:**
  - `frontend-agent` doğrudan `src/services/contracts.js` üzerinden `kasReelsHareketleriniGetir`, `sonServisHatasiGetir` ve `servisHatasiniTemizle` import ederek `ReelVideoItem.js`, `MuscleReelsScreen.js`, `App.js` ve `AntrenmanScreen.js` geliştirmesini yapabilir.

### [2026-12-09] `frontend-agent` -> `Orchestrator`
- **Alınan UX & Teknik Kararlar:**
  1. `ReelVideoItem.js` içinde Expo SDK 58 `expo-video` (`useVideoPlayer`, `VideoView`) ve `expo` (`useEvent`) kullanılarak yalnızca `Math.abs(index - activeIndex) <= 1` penceresinde player mount edildi; Android `SurfaceView` örtüşmesi için `surfaceType="textureView"` ve 120Hz kaydırma akıcılığı için `videoChangeFrameRateStrategy: 'off'` uygulandı.
  2. `MuscleReelsScreen.js` içinde `onLayout` tabanlı dinamik sayfa yüksekliği (`FlatList` `pagingEnabled` + `snapToInterval`), `useIsFocused()` + `AppState` odak/arka plan duraklatması, ses aç/kapat kontrolü ve yükleniyor/hata/boş durum ekranları eklendi.
  3. `App.js` kök `Stack.Navigator` altına `MuscleReels` rotası koşulsuz eklenerek hem misafir (`!session`) hem oturum açmış kullanıcılar için tam ekran erişim sağlandı.
  4. `AntrenmanScreen.js` içindeki `"Egzersizleri Gör"` butonu ve eski `<Modal>` tamamen kaldırıldı; `BodyMap` kas dokunuşu ve arama çubuğu kas seçimi 450ms çift tıklama kilidiyle doğrudan `MuscleReels` ekranına bağlandı.
- **Oluşturulan / Değiştirilen Dosyalar:**
  - `src/components/reels/ReelVideoItem.js` (oluşturuldu)
  - `src/screens/MuscleReelsScreen.js` (oluşturuldu)
  - `App.js` (güncellendi)
  - `src/screens/AntrenmanScreen.js` (güncellendi)
- **Açık Noktalar / Sonraki Adım:**
  - `qa-agent` tarafından sınır/güvenlik denetimi, `__tests__/muscleReels.contract.test.mjs` testlerinin yazılıp çalıştırılması, statik analiz (`npx tsc --noEmit`) ve QA onay raporu.

### [2026-12-09] `qa-agent` -> `Orchestrator`
- **Denetim & Doğrulama Bulguları:**
  1. **Sınır, Geriye Dönük Uyumluluk & Güvenlik (Q-1):** `git status` ve `git diff` denetiminde her alt ajanın kendi dosya sınırları içinde kaldığı, `.env` dosyasının `.gitignore` kapsamında olduğu ve hiçbir izlenen/yeni dosyada `service_role` veya gizli token sızıntısı bulunmadığı doğrulandı. `src/services/fonksiyonlar.js` içindeki `grubaGoreHareketleriGetir` fonksiyonuna hiç dokunulmadığı (`TakvimScreen.js` `%100` uyumlu) ve `frontend-agent` ekranlarının yalnızca `src/services/contracts.js` üzerinden servis tükettiği teyit edildi. Canlı Supabase üzerinde tüm 6 public tabloda RLS aktif olup `anon` rolünün `public.hareketler` tablosuna yazma girişiminin RLS tarafından reddedildiği testle doğrulandı.
  2. **Otomatik Kontrat & Canlı MP4 Testleri (Q-2):** `__tests__/muscleReels.contract.test.mjs` (`node:test` + `node:assert/strict` + bellek içi RN modül kancaları, ek paket kurmadan) oluşturuldu ve `10/10` test `%100` başarıyla geçti (`9.6s`):
     - 11 kas grubunun tamamında (`Boyun`, `Göğüs`, `Karın`, `Omuz`, `Biceps`, `Triceps`, `Ön Kol`, `Bacak`, `Baldır`, `Trapez`, `Sırt`) `etki_seviyesi DESC` + eşitlikte `hareket_adi ASC ('tr-TR')` sıralaması ve `ReelsHareketKaydi` şema uyumu.
     - `Triceps` içinde ortak hareketlerin (`EZ Bar Skull Crusher` -> `98` Lateral / `96` Long) `MAX(etki_seviyesi) = 98` ile tekilleştirilmesi.
     - `Baldır` (`Calves`: 4 hareket) ve `Bacak` (`Calves` hariç 17 hareket) arasında sıfır veri sızıntısı.
     - İkincil etkili gruplarda hem `birincil_mi: true` (`>= 51`) hem `birincil_mi: false` (`< 51`) kayıtların yer alması; buna karşın `grubaGoreHareketleriGetir('Göğüs')` çağrısının yalnızca `>= 51` döndürmeye devam etmesi.
     - Canlı `public.hareketler` (87 kayıt) ve `supabase/seed.sql` içinde `0` eski test videosu ve tüm 65 tekil `.mp4` URL'sinde `HTTP 200/206`, `video/mp4` ve geçerli `ftyp` MP4 başlığı.
  3. **Yaşam Döngüsü, Edge-Case & Tip Denetimi (Q-3):**
     - `MuscleReelsScreen.js`: İlk render'da `viewportHeight === 0` iken `<FlatList>` mount edilmediği (`viewportHeight > 0 && (...)`) ve `syncActiveIndexFromOffset` içinde `if (viewportHeight <= 0 || exercises.length === 0) return;` koruması bulunduğu için sıfıra bölme / `snapToInterval={0}` hatası oluşmadığı doğrulandı. `onViewableItemsChangedRef` ve `viewabilityConfigRef` sabit referansla tutulduğu, `requestIdRef` + `isMountedRef` ile yarış durumlarının önlendiği görüldü.
     - `ReelVideoItem.js`: `expo-video` SDK 58 (`~58.0.14`) tip tanımlarıyla birebir uyumlu (`surfaceType="textureView"`, `nativeControls={false}`, `contentFit="contain"`, `videoChangeFrameRateStrategy: 'off'`); yalnızca `Math.abs(index - activeIndex) <= 1` penceresinde `<ActiveReelPlayer />` mount edilerek `MediaCodec` sızıntısı engellenmiş ve odak/arka plan/unmount geçişlerinde `player.pause()` güvenceye alınmış.
     - `npx tsc --noEmit` sıfır hata (`exit code 0`) ile tamamlandı.
- **Oluşturulan / Değiştirilen Dosyalar:**
  - `__tests__/muscleReels.contract.test.mjs` (oluşturuldu)
  - `PLAN.md` (AC-1..AC-6, Q-1..Q-4, Bölüm 5 ve Bölüm 6 güncellendi)
- **Açık Noktalar / Sonraki Adım:**
  - Tüm kalite kapıları geçildi (`ONAYLANDI`). Özellik Orchestrator tarafından kullanıcıya sunulmaya hazırdır.

### [2026-12-09] `architect-agent` -> `Orchestrator` (Hotfix 1: Android `VideoPlayer.constructor` Wrong Thread Hatası)
- **Tespit Edilen Çalışma Zamanı Hatası (Android):**
  - `Call to function 'VideoPlayer.constructor' has been rejected. -> Caused by: java.lang.IllegalStateException: Player is accessed on the wrong thread. Current thread: 'mqt_v_js' Expected thread: 'main'`
- **Doğrulanmış Kök Neden:**
  - `expo-video@58.0.14` Android native kaynak kodunda (`node_modules/expo-video/android/src/main/java/expo/modules/video/player/VideoPlayer.kt`, satır 89–93), `playerBuilderOptions.videoChangeFrameRateStrategy` null olmadığında (`src/components/reels/ReelVideoItem.js` içindeki `PLAYER_BUILDER_OPTIONS = { videoChangeFrameRateStrategy: 'off' }`), `ExoPlayer.Builder.build()` (`setLooper(context.mainLooper)`) sonrasında JSI `mqt_v_js` thread'i üzerinde senkron olarak `exoPlayer.videoChangeFrameRateStrategy = ...` setter'ı çağrılmakta ve Media3 `ExoPlayerImpl.verifyApplicationThread()` kontrolü `IllegalStateException` fırlatmaktadır.
- **Planlanan Atomik Görevler:**
  1. **`frontend-agent` (`HF-F1`):** `src/components/reels/ReelVideoItem.js` içinden `PLAYER_BUILDER_OPTIONS` / `{ videoChangeFrameRateStrategy: 'off' }` tanımını tamamen kaldırmak ve `useVideoPlayer(source, setup)` fonksiyonunu yalnızca 2 argümanla çağırmak (3. `playerBuilderOptions` argümanı geçilmeyecek).
  2. **`qa-agent` (`HF-Q1`):** `__tests__/muscleReels.contract.test.mjs` içine `ReelVideoItem.js`'in `useVideoPlayer` / `createVideoPlayer` çağrılarında `videoChangeFrameRateStrategy` kullanmadığını doğrulayan regresyon testi eklemek, `node --test __tests__/muscleReels.contract.test.mjs` ve `npx tsc --noEmit` çalıştırmak ve QA durumunu tekrar `ONAYLANDI` yapmak.
- **Oluşturulan / Değiştirilen Dosyalar:**
  - `PLAN.md` (Bölüm 1, Bölüm 2.4, Bölüm 4 Hotfix 1 görevleri, Bölüm 5 Handoff Kaydı ve Bölüm 6 QA durumu `BEKLEMEDE` olarak güncellendi)
- **Açık Noktalar / Sonraki Adım:**
  - Sırasıyla `frontend-agent` (`HF-F1`) ve `qa-agent` (`HF-Q1`) çalıştırılacak (`backend-agent` değişikliği gerekmiyor).

### [2026-12-09] `frontend-agent` -> `Orchestrator` (Hotfix 1: `HF-F1`)
- **Uygulanan Düzeltme:**
  - `src/components/reels/ReelVideoItem.js` içindeki `PLAYER_BUILDER_OPTIONS = { videoChangeFrameRateStrategy: 'off' }` sabiti ve `useVideoPlayer` 3. argümanı tamamen kaldırıldı; `useVideoPlayer(source, setup)` yalnızca 2 argümanla çağrılıyor.
  - Kod genelinde tüm `VideoPlayer` özellik erişimlerinin Android `mainQueue` ile güvenli olduğu ve `npx tsc --noEmit` kontrolünün 0 hata verdiği doğrulandı.
- **Değiştirilen Dosyalar:**
  - `src/components/reels/ReelVideoItem.js`
- **Sonraki Adım:**
  - `qa-agent` tarafından `HF-Q1` regresyon testi ve QA onayı.

### [2026-12-09] `qa-agent` -> `Orchestrator` (Hotfix 1: `HF-Q1`)
- **Denetim & Regresyon Doğrulama Bulguları:**
  1. **Sınır & Hotfix Diff Denetimi:** `git diff --name-only` ile Hotfix 1 kapsamında `qa-agent` öncesi yalnızca `PLAN.md` ve `src/components/reels/ReelVideoItem.js` dosyalarının değiştirildiği teyit edildi. `ReelVideoItem.js` çalıştırılabilir kodunda `PLAYER_BUILDER_OPTIONS` ve `videoChangeFrameRateStrategy` referanslarının tamamen temizlendiği, `useVideoPlayer(source, setup)` çağrısının yalnızca 2 argüman aldığı ve kullanılan tüm `VideoPlayer` özellik/metotlarının (`loop`, `muted`, `currentTime`, `playing`, `status`, `play()`, `pause()`) `expo-video@58.0.14` Android `VideoModule.kt` / `VideoPlayer.kt` içinde `appContext.mainQueue` veya thread-safe önbellek üzerinden çalıştığı doğrulandı.
  2. **Otomatik Regresyon Testi (`__tests__/muscleReels.contract.test.mjs`):** Blok (`/* ... */`) ve satır içi/sonu (`// ...`) JS yorumlarını string literalleri bozmadan temizleyen `stripJsComments` ve parantez/süslü-parantez/köşeli-parantez dengeli argüman ayrıştırıcısı (`extractFunctionCallArguments`) eklendi. `ReelVideoItem.js` ve `MuscleReelsScreen.js` çalıştırılabilir kodlarında `videoChangeFrameRateStrategy` ve `PLAYER_BUILDER_OPTIONS` bulunmadığını, `useVideoPlayer`'ın yalnızca 2 argümanla çağrıldığını ve `createVideoPlayer`'a `playerBuilderOptions` geçilmediğini doğrulayan özel Hotfix 1 regresyon testi eklendi.
  3. **Test & Tip Kontrol Sonuçları:**
     - `node --test __tests__/muscleReels.contract.test.mjs`: **`11 / 11` test başarılı (`0` hata)**.
     - `npx tsc --noEmit`: **`exit code 0` (`0` hata)**.
- **Değiştirilen Dosyalar:**
  - `__tests__/muscleReels.contract.test.mjs` (güncellendi — Hotfix 1 regresyon testi eklendi)
  - `PLAN.md` (`AC-6`, `HF-Q1`, Bölüm 5 Handoff Kaydı ve Bölüm 6 QA Onay Durumu `ONAYLANDI` olarak güncellendi)
- **Açık Noktalar / Sonraki Adım:**
  - Hotfix 1 dahil tüm kabul kriterleri ve kalite kapıları geçildi (`ONAYLANDI`). Özellik Orchestrator tarafından kullanıcıya sunulmaya hazırdır.

---

## 6. QA Onay Durumu

- **Durum:** `ONAYLANDI`
- **Son İnceleme Tarihi:** `2026-12-09`
- **İnceleyen Ajan:** `qa-agent`
- **Kontrol Özeti:**
  - `npx tsc --noEmit`: **GEÇTİ** (`exit code 0`, `0` hata)
  - Kontrat, Sıralama & Hotfix 1 Regresyon Testleri (`__tests__/muscleReels.contract.test.mjs`): **GEÇTİ** (`11 / 11` test başarılı, `0` hata — `videoChangeFrameRateStrategy` / `PLAYER_BUILDER_OPTIONS` / 2-argümanlı `useVideoPlayer(source, setup)` regresyon testi dahil)
  - Video URL & Storage Erişim Kontrolü: **GEÇTİ** (87/87 hareket senkronize, 0 eski test videosu, 65/65 tekil `.mp4` URL `HTTP 200/206` + `video/mp4` + `ftyp` doğrulandı)
  - Yaşam Döngüsü / Android JSI Thread Güvenliği / Bellek / Misafir Modu Denetimi: **GEÇTİ** (2-argümanlı `useVideoPlayer(source, setup)` ile Android `mqt_v_js` vs `main` thread hatası giderildi; `viewportHeight > 0` guard, `aktif ± 1` player penceresi, `surfaceType="textureView"`, `useIsFocused` + `AppState` pause, `!session` misafir erişimi ve RLS katalog koruması doğrulandı)
- **Bulgular:** Hotfix 1 (`HF-F1` + `HF-Q1`) kapsamında Android `expo-video@58.0.14` `VideoPlayer.constructor` JSI wrong-thread (`mqt_v_js` vs `main`) hatası giderilmiş ve otomatik regresyon testiyle güvence altına alınmıştır. Üretim kodunda herhangi bir hata, bellek/decoder sızıntısı, geriye dönük uyumsuzluk veya güvenlik açığı bulunmamaktadır. Özellik yayına ve kullanıcı kabulüne hazırdır.
