import { supabase } from './supabase.js';

// =============================================================================
// BÖLÜM A: HATA YÖNETİMİ, DOĞRULAMA VE ORTAK YARDIMCILAR
// =============================================================================

/** @type {string | null} */
let sonServisHatasi = null;

/**
 * Son oluşan servis hatasının Türkçe mesajını döner (yoksa null).
 * @returns {string | null}
 */
export function sonServisHatasiGetir() {
  return sonServisHatasi;
}

/**
 * Kayıtlı son servis hatasını temizler.
 */
export function servisHatasiniTemizle() {
  sonServisHatasi = null;
}

/**
 * Supabase, PostgreSQL, RLS, CHECK kısıtı ve ağ hatalarını kullanıcı dostu Türkçe mesajlara çevirir.
 * @param {any} error
 * @returns {string}
 */
export function turkceHataMesaji(error) {
  if (!error) {
    return 'Bilinmeyen bir hata oluştu.';
  }

  const hamMesaj =
    typeof error === 'string'
      ? error.trim()
      : String(error?.message || error?.error_description || error?.details || '').trim();
  const altMesaj = hamMesaj.toLowerCase();
  const kod = String(error?.code || '').trim();
  const detay = String(error?.details || '').toLowerCase();
  const birlesik = `${altMesaj} ${detay}`;

  // Ağ ve bağlantı hataları
  if (
    altMesaj.includes('failed to fetch') ||
    altMesaj.includes('network request failed') ||
    altMesaj.includes('networkerror') ||
    altMesaj.includes('fetch failed') ||
    altMesaj.includes('err_network') ||
    altMesaj.includes('timed out') ||
    altMesaj.includes('timeout')
  ) {
    return 'İnternet bağlantısı kurulamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin.';
  }

  // Özel veritabanı CHECK kısıtları
  if (birlesik.includes('hareketler_seviye_check')) {
    return 'Hareket seviyesi yalnızca Başlangıç, Orta veya İleri olabilir.';
  }
  if (birlesik.includes('hareket_kas_etkisi_seviye_check')) {
    return 'Kas etki seviyesi 1 ile 100 arasında olmalıdır.';
  }
  if (birlesik.includes('profiller_yas_check')) {
    return 'Yaş 1 ile 129 arasında geçerli bir tam sayı olmalıdır.';
  }
  if (birlesik.includes('profiller_boy_check')) {
    return 'Boy 0 ile 300 cm arasında geçerli bir sayı olmalıdır.';
  }
  if (birlesik.includes('profiller_kilo_check')) {
    return 'Kilo 0 ile 500 kg arasında geçerli bir sayı olmalıdır.';
  }
  if (birlesik.includes('antrenman_gunlugu_set_no_check')) {
    return "Set numarası 0'dan büyük olmalıdır.";
  }
  if (birlesik.includes('antrenman_gunlugu_tekrar_check')) {
    return "Tekrar sayısı 0'dan büyük bir tam sayı olmalıdır.";
  }
  if (birlesik.includes('antrenman_gunlugu_agirlik_check')) {
    return 'Ağırlık 0 veya daha büyük bir sayı olmalıdır.';
  }

  // PostgreSQL ve PostgREST hata kodları
  if (kod === '23514') {
    return 'Girilen değerler geçerli sınırlar dışında. Lütfen bilgilerinizi kontrol edin.';
  }
  if (kod === '23505') {
    return 'Bu kayıt zaten mevcut.';
  }
  if (kod === '23503') {
    return 'İlişkili kayıt bulunamadı (geçersiz hareket veya kullanıcı bilgisi).';
  }
  if (kod === '23502') {
    return 'Zorunlu alanlar boş bırakılamaz.';
  }
  if (kod === '22P02') {
    return 'Geçersiz veri formatı gönderildi.';
  }
  if (
    kod === '42501' ||
    birlesik.includes('row-level security') ||
    birlesik.includes('permission denied')
  ) {
    return 'Bu işlem için yetkiniz yok veya oturumunuz sona ermiş. Lütfen giriş yapın.';
  }
  if (kod === 'PGRST116') {
    return 'İstenen kayıt bulunamadı.';
  }
  if (
    kod === 'PGRST301' ||
    altMesaj.includes('jwt expired') ||
    altMesaj.includes('invalid jwt') ||
    altMesaj.includes('invalid claim') ||
    error?.status === 401
  ) {
    return 'Oturumunuz geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın.';
  }

  // Zaten bizim oluşturduğumuz anlaşılır bir mesaj varsa koru
  if (hamMesaj && !altMesaj.includes('pgrst') && !altMesaj.includes('violates')) {
    return hamMesaj;
  }

  return 'İşlem sırasında bir veritabanı hatası oluştu. Lütfen tekrar deneyin.';
}

/**
 * Okuma fonksiyonlarında oluşan hatayı kaydeder; hataFirlat açıksa Error fırlatır,
 * aksi halde mevcut ekranları çökertmemek için varsayılan boş değeri döner.
 * @template T
 * @param {any} error
 * @param {T} varsayilanDeger
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {T}
 */
function okumaHatasiYonet(error, varsayilanDeger, secenekler = {}) {
  const mesaj = turkceHataMesaji(error);
  sonServisHatasi = mesaj;

  if (secenekler?.hataFirlat === true) {
    throw new Error(mesaj);
  }

  return varsayilanDeger;
}

/**
 * Yazma/güncelleme/silme fonksiyonlarında hatayı standart nesne yapısına dönüştürür.
 * @param {any} error
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @param {Record<string, any>} [ekAlanlar]
 * @returns {{ basarili: false, veri: null, hata: string, [key: string]: any }}
 */
function yazmaHatasiYonet(error, secenekler = {}, ekAlanlar = {}) {
  const mesaj = turkceHataMesaji(error);
  sonServisHatasi = mesaj;

  if (secenekler?.hataFirlat === true) {
    throw new Error(mesaj);
  }

  return {
    basarili: false,
    veri: null,
    hata: mesaj,
    ...ekAlanlar,
  };
}

/**
 * Opsiyonel kullaniciId parametresi yerine doğrudan secenekler nesnesi verilmişse ayırır.
 * @param {string | Record<string, any> | null | undefined} kullaniciIdVeyaSecenekler
 * @param {Record<string, any>} [secenekler]
 * @returns {{ kullaniciId: string | null, secenekler: Record<string, any> }}
 */
function kullaniciParametresiCozumle(kullaniciIdVeyaSecenekler, secenekler = {}) {
  if (
    kullaniciIdVeyaSecenekler &&
    typeof kullaniciIdVeyaSecenekler === 'object' &&
    !Array.isArray(kullaniciIdVeyaSecenekler)
  ) {
    return {
      kullaniciId: null,
      secenekler: kullaniciIdVeyaSecenekler,
    };
  }

  return {
    kullaniciId:
      typeof kullaniciIdVeyaSecenekler === 'string' && kullaniciIdVeyaSecenekler.trim()
        ? kullaniciIdVeyaSecenekler.trim()
        : null,
    secenekler: secenekler || {},
  };
}

/**
 * Parametre olarak kullaniciId verilmemişse aktif Supabase oturumundan user.id değerini alır.
 * @param {string | null | undefined} adayKullaniciId
 * @returns {Promise<{ kullaniciId: string | null, hata: Error | null }>}
 */
async function aktifKullaniciIdGetir(adayKullaniciId) {
  if (typeof adayKullaniciId === 'string' && adayKullaniciId.trim().length > 0) {
    return { kullaniciId: adayKullaniciId.trim(), hata: null };
  }

  const { data, error } = await supabase.auth.getSession();
  if (error) {
    return { kullaniciId: null, hata: error };
  }

  const oturumKullaniciId = data?.session?.user?.id || null;
  if (!oturumKullaniciId) {
    return {
      kullaniciId: null,
      hata: new Error('Bu işlem için kullanıcı girişi yapmalısınız.'),
    };
  }

  return { kullaniciId: oturumKullaniciId, hata: null };
}

/**
 * Türkçe virgüllü veya noktalı sayı metnini ('62,5' / '62.5' / 62.5) Number değerine çevirir.
 * @param {any} deger
 * @returns {number | null}
 */
function ondalikSayiAyikla(deger) {
  if (typeof deger === 'number') {
    return Number.isFinite(deger) ? deger : null;
  }
  if (typeof deger !== 'string') {
    return null;
  }
  const temiz = deger.trim().replace(',', '.');
  if (!temiz || !/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(temiz)) {
    return null;
  }
  const sayi = Number(temiz);
  return Number.isFinite(sayi) ? sayi : null;
}

/**
 * Tam sayı metnini veya sayısını doğrular.
 * @param {any} deger
 * @returns {number | null}
 */
function tamSayiAyikla(deger) {
  if (typeof deger === 'number') {
    return Number.isSafeInteger(deger) ? deger : null;
  }
  if (typeof deger !== 'string') {
    return null;
  }
  const temiz = deger.trim();
  if (!temiz || !/^\d+$/.test(temiz)) {
    return null;
  }
  const sayi = Number(temiz);
  return Number.isSafeInteger(sayi) ? sayi : null;
}

/**
 * YYYY-MM-DD tarih formatını doğrular.
 * @param {any} tarih
 * @returns {string | null}
 */
function tarihDogrula(tarih) {
  if (typeof tarih !== 'string') return null;
  const temiz = tarih.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(temiz)) return null;
  return temiz;
}

// =============================================================================
// BÖLÜM B: KAS, ANATOMİ, HAREKET VE VİDEO FONKSİYONLARI (MİSAFİR MODU UYUMLU)
// =============================================================================

/**
 * Sistemdeki tekil kas gruplarını getirir (örn: ['Boyun', 'Göğüs', ...]).
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<string[]>}
 */
export async function kasGruplariniGetir(secenekler = {}) {
  try {
    const { data, error } = await supabase.from('kaslar').select('kas_grubu');

    if (error) {
      return okumaHatasiYonet(error, [], secenekler);
    }

    return [...new Set((data || []).map((item) => item.kas_grubu).filter(Boolean))];
  } catch (error) {
    return okumaHatasiYonet(error, [], secenekler);
  }
}

/**
 * Tüm kasları (kas_adi ve kas_grubu) listeler.
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<Array<{ kas_adi: string, kas_grubu: string }>>}
 */
export async function tumKaslariGetir(secenekler = {}) {
  try {
    const { data, error } = await supabase
      .from('kaslar')
      .select('kas_adi, kas_grubu')
      .order('kas_grubu', { ascending: true })
      .order('kas_adi', { ascending: true });

    if (error) {
      return okumaHatasiYonet(error, [], secenekler);
    }

    return data || [];
  } catch (error) {
    return okumaHatasiYonet(error, [], secenekler);
  }
}

/**
 * Seçilen kas grubuna ait kasları ve birincil (etki_seviyesi >= 51) hareketlerini getirir.
 * TakvimScreen.js içerisindeki `veri.flatMap((kas) => kas.hareket_kas_etkisi || [])` yapısıyla birebir uyumludur.
 * @param {string} grupAdi
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<Array<any>>}
 */
export async function grubaGoreHareketleriGetir(grupAdi, secenekler = {}) {
  const temizGrup = typeof grupAdi === 'string' ? grupAdi.trim() : '';
  if (!temizGrup) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('kaslar')
      .select('*, hareket_kas_etkisi!inner(*, hareketler(video_url, seviye))')
      .eq('kas_grubu', temizGrup)
      .gte('hareket_kas_etkisi.etki_seviyesi', 51);

    if (error) {
      return okumaHatasiYonet(error, [], secenekler);
    }

    return (data || []).map((kas) => ({
      ...kas,
      hareket_kas_etkisi: [...(kas.hareket_kas_etkisi || [])].sort(
        (a, b) => (b.etki_seviyesi || 0) - (a.etki_seviyesi || 0)
      ),
    }));
  } catch (error) {
    return okumaHatasiYonet(error, [], secenekler);
  }
}

/**
 * Hareket zorluk seviyesini doğrular; beklenmeyen bir değer gelirse 'Orta' döner.
 * @param {any} hamSeviye
 * @returns {'Başlangıç' | 'Orta' | 'İleri'}
 */
function hareketSeviyesiNormalizeEt(hamSeviye) {
  if (hamSeviye === 'Başlangıç' || hamSeviye === 'Orta' || hamSeviye === 'İleri') {
    return hamSeviye;
  }
  return 'Orta';
}

/**
 * `kasReelsHareketleriniGetir` için gelen nesne veya metin parametresini sorgu hedefine çözümler.
 * @param {import('./contracts.js').SecilenKasBilgisi | Record<string, any> | string | null | undefined} secilenKasBilgisi
 * @returns {{ mod: 'baldir' | 'kalca' | 'bacak' | 'grup', dbGrupAdi: string, gorunenKasGrubu: string } | null}
 */
function reelsKasSorgusuCozumle(secilenKasBilgisi) {
  if (typeof secilenKasBilgisi === 'string') {
    const temizMetin = secilenKasBilgisi.trim();
    if (!temizMetin) {
      return null;
    }

    const kucukTr = temizMetin.toLocaleLowerCase('tr-TR');
    const kucukEn = temizMetin.toLowerCase();

    if (kucukTr === 'baldır' || kucukEn === 'calves') {
      return {
        mod: 'baldir',
        dbGrupAdi: 'Bacak',
        gorunenKasGrubu: 'Baldır',
      };
    }

    if (kucukTr === 'kalça' || kucukEn === 'glutes') {
      return {
        mod: 'kalca',
        dbGrupAdi: 'Bacak',
        gorunenKasGrubu: 'Kalça',
      };
    }

    if (kucukTr === 'bacak') {
      return {
        mod: 'bacak',
        dbGrupAdi: 'Bacak',
        gorunenKasGrubu: 'Bacak',
      };
    }

    return {
      mod: 'grup',
      dbGrupAdi: temizMetin,
      gorunenKasGrubu: temizMetin,
    };
  }

  if (!secilenKasBilgisi || typeof secilenKasBilgisi !== 'object' || Array.isArray(secilenKasBilgisi)) {
    return null;
  }

  /** @type {Record<string, any>} */
  const aday = secilenKasBilgisi;
  const hamMuscleId = String(aday.muscleId ?? aday.id ?? '').trim();
  const hamMuscleName = String(aday.muscleName ?? aday.name ?? '').trim();
  const hamMuscleGroup = String(aday.muscleGroup ?? aday.group ?? '').trim();
  const hamDbGroup = String(aday.dbGroup ?? '').trim();

  if (
    hamMuscleId.toLowerCase() === 'calves' ||
    hamMuscleName.toLowerCase() === 'calves' ||
    hamMuscleGroup.toLocaleLowerCase('tr-TR') === 'baldır' ||
    hamMuscleGroup.toLowerCase() === 'calves' ||
    hamDbGroup.toLocaleLowerCase('tr-TR') === 'baldır'
  ) {
    return {
      mod: 'baldir',
      dbGrupAdi: 'Bacak',
      gorunenKasGrubu: 'Baldır',
    };
  }

  if (
    hamMuscleId.toLowerCase() === 'glutes' ||
    hamMuscleName.toLowerCase() === 'glutes' ||
    hamMuscleGroup.toLocaleLowerCase('tr-TR') === 'kalça' ||
    hamMuscleGroup.toLowerCase() === 'glutes' ||
    hamDbGroup.toLocaleLowerCase('tr-TR') === 'kalça'
  ) {
    return {
      mod: 'kalca',
      dbGrupAdi: 'Bacak',
      gorunenKasGrubu: 'Kalça',
    };
  }

  if (
    hamMuscleGroup.toLocaleLowerCase('tr-TR') === 'bacak' ||
    (!hamMuscleGroup && hamDbGroup.toLocaleLowerCase('tr-TR') === 'bacak')
  ) {
    return {
      mod: 'bacak',
      dbGrupAdi: 'Bacak',
      gorunenKasGrubu: 'Bacak',
    };
  }

  const sorguGrubu = hamDbGroup || hamMuscleGroup;
  if (!sorguGrubu) {
    return null;
  }

  return {
    mod: 'grup',
    dbGrupAdi: sorguGrubu,
    gorunenKasGrubu: hamMuscleGroup || hamDbGroup,
  };
}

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
 * @param {import('./contracts.js').SecilenKasBilgisi | string} secilenKasBilgisi
 * @param {import('./contracts.js').ServisOkumaSecenekleri} [secenekler]
 * @returns {Promise<import('./contracts.js').ReelsHareketKaydi[]>}
 */
export async function kasReelsHareketleriniGetir(secilenKasBilgisi, secenekler = {}) {
  servisHatasiniTemizle();

  const hedef = reelsKasSorgusuCozumle(secilenKasBilgisi);
  if (!hedef) {
    return [];
  }

  try {
    let sorgu = supabase
      .from('kaslar')
      .select(
        'kas_adi, kas_grubu, hareket_kas_etkisi!inner(hareket_adi, kas_adi, etki_seviyesi, hareketler!inner(hareket_adi, video_url, seviye))'
      );

    if (hedef.mod === 'baldir') {
      sorgu = sorgu.eq('kas_adi', 'Calves');
    } else if (hedef.mod === 'kalca') {
      sorgu = sorgu.eq('kas_adi', 'Glutes');
    } else if (hedef.mod === 'bacak') {
      sorgu = sorgu.eq('kas_grubu', 'Bacak').neq('kas_adi', 'Calves').neq('kas_adi', 'Glutes');
    } else {
      sorgu = sorgu.eq('kas_grubu', hedef.dbGrupAdi);
    }

    const { data, error } = await sorgu;

    if (error) {
      return okumaHatasiYonet(error, [], secenekler);
    }

    const filtrelenmisKaslar = (data || []).filter((kas) => {
      if (hedef.mod === 'baldir') {
        return kas.kas_adi === 'Calves';
      }
      if (hedef.mod === 'kalca') {
        return kas.kas_adi === 'Glutes';
      }
      if (hedef.mod === 'bacak') {
        return kas.kas_adi !== 'Calves' && kas.kas_adi !== 'Glutes';
      }
      return true;
    });

    /**
     * @type {Map<string, {
     *   hareket_adi: string,
     *   ham_video_url: string,
     *   seviye: 'Başlangıç' | 'Orta' | 'İleri',
     *   altKasHaritasi: Map<string, number>
     * }>}
     */
    const hareketHaritasi = new Map();

    for (const kas of filtrelenmisKaslar) {
      const altKasAdi = typeof kas.kas_adi === 'string' ? kas.kas_adi.trim() : '';
      const etkiler = Array.isArray(kas.hareket_kas_etkisi) ? kas.hareket_kas_etkisi : [];

      for (const etkiKaydi of etkiler) {
        const hareketBilgisi = Array.isArray(etkiKaydi?.hareketler)
          ? etkiKaydi.hareketler[0]
          : etkiKaydi?.hareketler;
        const hareketAdi = String(
          etkiKaydi?.hareket_adi || hareketBilgisi?.hareket_adi || ''
        ).trim();
        const cozulmusKasAdi = String(etkiKaydi?.kas_adi || altKasAdi || '').trim();
        const etkiPuani = Number(etkiKaydi?.etki_seviyesi || 0);

        if (!hareketAdi || !cozulmusKasAdi || !Number.isFinite(etkiPuani) || etkiPuani <= 0) {
          continue;
        }

        let biriken = hareketHaritasi.get(hareketAdi);
        if (!biriken) {
          biriken = {
            hareket_adi: hareketAdi,
            ham_video_url: String(hareketBilgisi?.video_url || ''),
            seviye: hareketSeviyesiNormalizeEt(hareketBilgisi?.seviye),
            altKasHaritasi: new Map(),
          };
          hareketHaritasi.set(hareketAdi, biriken);
        } else {
          if (!biriken.ham_video_url && hareketBilgisi?.video_url) {
            biriken.ham_video_url = String(hareketBilgisi.video_url);
          }
        }

        const mevcutAltKasEtki = biriken.altKasHaritasi.get(cozulmusKasAdi) || 0;
        if (etkiPuani > mevcutAltKasEtki) {
          biriken.altKasHaritasi.set(cozulmusKasAdi, etkiPuani);
        }
      }
    }

    /** @type {import('./contracts.js').ReelsHareketKaydi[]} */
    const sonucListesi = [];

    for (const biriken of hareketHaritasi.values()) {
      const etkilenenKaslar = Array.from(biriken.altKasHaritasi.entries())
        .map(([kas_adi, etki_seviyesi]) => ({
          kas_adi,
          etki_seviyesi,
        }))
        .sort((a, b) => {
          if (b.etki_seviyesi !== a.etki_seviyesi) {
            return b.etki_seviyesi - a.etki_seviyesi;
          }
          return a.kas_adi.localeCompare(b.kas_adi, 'tr-TR');
        });

      if (etkilenenKaslar.length === 0) {
        continue;
      }

      const maxEtki = etkilenenKaslar[0].etki_seviyesi;
      const birincilAltKas = etkilenenKaslar[0].kas_adi;

      sonucListesi.push({
        hareket_adi: biriken.hareket_adi,
        video_url: storageVideoUrlGetir(biriken.ham_video_url),
        seviye: biriken.seviye,
        etki_seviyesi: maxEtki,
        birincil_mi: maxEtki >= 51,
        kas_grubu: hedef.gorunenKasGrubu,
        birincil_alt_kas: birincilAltKas,
        etkilenen_kaslar: etkilenenKaslar,
      });
    }

    sonucListesi.sort((a, b) => {
      if (b.etki_seviyesi !== a.etki_seviyesi) {
        return b.etki_seviyesi - a.etki_seviyesi;
      }
      return a.hareket_adi.localeCompare(b.hareket_adi, 'tr-TR');
    });

    return sonucListesi;
  } catch (error) {
    return okumaHatasiYonet(error, [], secenekler);
  }
}

/**
 * Anatomi ekranında seçilen kası çalıştıran hareketleri etki seviyesine göre azalan sırada getirir.
 * @param {string} secilenKas
 * @param {{ hataFirlat?: boolean, sadeceBirincil?: boolean }} [secenekler]
 * @returns {Promise<Array<any>>}
 */
export async function kasaGoreHareketleriGetir(secilenKas, secenekler = {}) {
  const temizKas = typeof secilenKas === 'string' ? secilenKas.trim() : '';
  if (!temizKas) {
    return [];
  }

  try {
    let sorgu = supabase
      .from('hareket_kas_etkisi')
      .select('*, hareketler(hareket_adi, video_url, seviye)')
      .eq('kas_adi', temizKas)
      .order('etki_seviyesi', { ascending: false });

    if (secenekler?.sadeceBirincil === true) {
      sorgu = sorgu.gte('etki_seviyesi', 51);
    }

    const { data, error } = await sorgu;

    if (error) {
      return okumaHatasiYonet(error, [], secenekler);
    }

    return data || [];
  } catch (error) {
    return okumaHatasiYonet(error, [], secenekler);
  }
}

/**
 * Hareket adına göre büyük/küçük harf duyarsız arama yapar (% ve _ joker karakterleri güvenli şekilde kaçırılır).
 * @param {string} arananKelime
 * @param {{ hataFirlat?: boolean, limit?: number }} [secenekler]
 * @returns {Promise<Array<{ hareket_adi: string, video_url: string, seviye: string }>>}
 */
export async function hareketAra(arananKelime, secenekler = {}) {
  const temiz = typeof arananKelime === 'string' ? arananKelime.trim() : '';
  if (!temiz) {
    return [];
  }

  const kacisliKelime = temiz.replace(/[\\%_]/g, '\\$&');
  const limit =
    Number.isInteger(secenekler?.limit) && secenekler.limit > 0
      ? secenekler.limit
      : 30;

  try {
    const { data, error } = await supabase
      .from('hareketler')
      .select('*')
      .ilike('hareket_adi', `%${kacisliKelime}%`)
      .order('hareket_adi', { ascending: true })
      .limit(limit);

    if (error) {
      return okumaHatasiYonet(error, [], secenekler);
    }

    return data || [];
  } catch (error) {
    return okumaHatasiYonet(error, [], secenekler);
  }
}

/**
 * Opsiyonel seviye, Türkçe yerel küçük harf (`tr-TR`) uyumlu arama kelimesi ve limit filtreleriyle hareket listesini getirir.
 * @param {{ seviye?: string, arananKelime?: string, limit?: number }} [filtreler]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<Array<{ hareket_adi: string, video_url: string, seviye: string }>>}
 */
export async function tumHareketleriGetir(filtreler = {}, secenekler = {}) {
  const temizSeviye =
    typeof filtreler?.seviye === 'string' ? filtreler.seviye.trim() : '';
  const temizArama =
    typeof filtreler?.arananKelime === 'string' ? filtreler.arananKelime.trim() : '';
  const limit =
    Number.isInteger(filtreler?.limit) && filtreler.limit > 0
      ? filtreler.limit
      : null;

  try {
    let sorgu = supabase
      .from('hareketler')
      .select('*')
      .order('hareket_adi', { ascending: true });

    if (temizSeviye) {
      sorgu = sorgu.eq('seviye', temizSeviye);
    }

    if (!temizArama && limit) {
      sorgu = sorgu.limit(limit);
    }

    const { data, error } = await sorgu;

    if (error) {
      return okumaHatasiYonet(error, [], secenekler);
    }

    let sonuc = data || [];

    if (temizArama) {
      const kucukArama = temizArama.toLocaleLowerCase('tr-TR');
      const katlanmisArama = kucukArama.replace(/ı/g, 'i');

      sonuc = sonuc.filter((hareket) => {
        const kucukAd = String(hareket.hareket_adi || '').toLocaleLowerCase('tr-TR');
        if (kucukAd.includes(kucukArama)) {
          return true;
        }
        return kucukAd.replace(/ı/g, 'i').includes(katlanmisArama);
      });

      if (limit) {
        sonuc = sonuc.slice(0, limit);
      }
    }

    return sonuc;
  } catch (error) {
    return okumaHatasiYonet(error, [], secenekler);
  }
}

/**
 * Tek bir hareketin detaylarını ve çalıştırdığı kasları etki sırasına göre getirir.
 * @param {string} hareketAdi
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<any | null>}
 */
export async function hareketDetayGetir(hareketAdi, secenekler = {}) {
  const temizAd = typeof hareketAdi === 'string' ? hareketAdi.trim() : '';
  if (!temizAd) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('hareketler')
      .select(
        'hareket_adi, video_url, seviye, hareket_kas_etkisi(kas_adi, etki_seviyesi, kaslar(kas_grubu))'
      )
      .eq('hareket_adi', temizAd)
      .maybeSingle();

    if (error) {
      return okumaHatasiYonet(error, null, secenekler);
    }

    if (!data) {
      return null;
    }

    return {
      ...data,
      video_url: storageVideoUrlGetir(data.video_url) || data.video_url,
      hareket_kas_etkisi: [...(data.hareket_kas_etkisi || [])].sort(
        (a, b) => (b.etki_seviyesi || 0) - (a.etki_seviyesi || 0)
      ),
    };
  } catch (error) {
    return okumaHatasiYonet(error, null, secenekler);
  }
}

/**
 * Tam URL ise olduğu gibi döner; dosya adıysa Supabase Storage `videos` bucket üzerinden public MP4 URL üretir.
 * @param {string} dosyaAdiVeyaUrl
 * @returns {string}
 */
export function storageVideoUrlGetir(dosyaAdiVeyaUrl) {
  if (typeof dosyaAdiVeyaUrl !== 'string') {
    return '';
  }

  const temiz = dosyaAdiVeyaUrl.trim();
  if (!temiz) {
    return '';
  }

  if (/^https?:\/\//i.test(temiz)) {
    return temiz;
  }

  const temizDosyaYolu = temiz.replace(/^\/+/, '').replace(/^videos\//i, '');
  if (!temizDosyaYolu) {
    return '';
  }

  const { data } = supabase.storage.from('videos').getPublicUrl(temizDosyaYolu);
  return data?.publicUrl || '';
}

// =============================================================================
// BÖLÜM C: PROFİL FONKSİYONLARI (ProfilScreen.js İLE TAM UYUMLU)
// =============================================================================

/**
 * Veritabanından gelen profil satırını hem Türkçe DB sütunları hem de ProfilScreen.js
 * alan adları (`firstName, lastName, age, height, weight`) ile normalize eder.
 * @param {any} kayit
 * @returns {Record<string, any> | null}
 */
function profilNormalizeEt(kayit) {
  if (!kayit) return null;

  let cozulenAd = typeof kayit.ad === 'string' ? kayit.ad.trim() : '';
  let cozulenSoyad = typeof kayit.soyad === 'string' ? kayit.soyad.trim() : '';
  const hamAdSoyad = typeof kayit.ad_soyad === 'string' ? kayit.ad_soyad.trim() : '';

  if ((!cozulenAd || !cozulenSoyad) && hamAdSoyad) {
    const parcalar = hamAdSoyad.split(/\s+/).filter(Boolean);
    if (!cozulenAd && !cozulenSoyad) {
      if (parcalar.length === 1) {
        cozulenAd = parcalar[0];
      } else if (parcalar.length > 1) {
        cozulenSoyad = parcalar[parcalar.length - 1];
        cozulenAd = parcalar.slice(0, -1).join(' ');
      }
    } else if (!cozulenAd && parcalar.length > 0) {
      cozulenAd = parcalar[0];
    } else if (!cozulenSoyad && parcalar.length > 1) {
      cozulenSoyad = parcalar.slice(1).join(' ');
    }
  }

  const birlesikAdSoyad =
    [cozulenAd, cozulenSoyad].filter(Boolean).join(' ') || hamAdSoyad || null;

  const yasSayi =
    kayit.yas !== null && kayit.yas !== undefined ? Number(kayit.yas) : null;
  const boySayi =
    kayit.boy !== null && kayit.boy !== undefined ? Number(kayit.boy) : null;
  const kiloSayi =
    kayit.kilo !== null && kayit.kilo !== undefined ? Number(kayit.kilo) : null;

  return {
    kullanici_id: kayit.kullanici_id,
    ad: cozulenAd || null,
    soyad: cozulenSoyad || null,
    ad_soyad: birlesikAdSoyad,
    yas: yasSayi,
    boy: boySayi,
    kilo: kiloSayi,
    firstName: cozulenAd,
    lastName: cozulenSoyad,
    age: yasSayi,
    height: boySayi,
    weight: kiloSayi,
  };
}

/**
 * Kullanıcının profil bilgilerini getirir. `kullaniciId` verilmezse aktif oturumdan alır.
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<Record<string, any> | null>}
 */
export async function profilGetir(kullaniciId, secenekler = {}) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return okumaHatasiYonet(oturumHatasi, null, cozulmusSecenekler);
    }

    const { data, error } = await supabase
      .from('profiller')
      .select('kullanici_id, ad, soyad, ad_soyad, yas, boy, kilo')
      .eq('kullanici_id', aktifId)
      .maybeSingle();

    if (error) {
      return okumaHatasiYonet(error, null, cozulmusSecenekler);
    }

    return profilNormalizeEt(data);
  } catch (error) {
    return okumaHatasiYonet(error, null, cozulmusSecenekler);
  }
}

/**
 * Kullanıcı profilini doğrular ve kaydeder (`upsert`).
 * Hem `{ ad, soyad, yas, boy, kilo }` hem de `{ firstName, lastName, age, height, weight }` alanlarını
 * ve Türkçe virgüllü ondalık değerleri ('175,5', '70,5') destekler.
 * @param {Record<string, any>} profilVerisi
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<{ basarili: boolean, veri: Record<string, any> | null, hata: string | null }>}
 */
export async function profilKaydet(profilVerisi, kullaniciId, secenekler = {}) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  try {
    if (!profilVerisi || typeof profilVerisi !== 'object') {
      return yazmaHatasiYonet(
        new Error('Geçersiz profil verisi gönderildi.'),
        cozulmusSecenekler
      );
    }

    let ad = String(profilVerisi.ad ?? profilVerisi.firstName ?? '').trim();
    let soyad = String(profilVerisi.soyad ?? profilVerisi.lastName ?? '').trim();

    if (!ad && !soyad && typeof profilVerisi.ad_soyad === 'string') {
      const parcalar = profilVerisi.ad_soyad.trim().split(/\s+/).filter(Boolean);
      if (parcalar.length >= 2) {
        soyad = parcalar[parcalar.length - 1];
        ad = parcalar.slice(0, -1).join(' ');
      }
    }

    if (!ad || !soyad) {
      return yazmaHatasiYonet(
        new Error('Ad ve soyad boş bırakılamaz.'),
        cozulmusSecenekler
      );
    }

    const yas = tamSayiAyikla(profilVerisi.yas ?? profilVerisi.age);
    if (yas === null || yas <= 0 || yas >= 130) {
      return yazmaHatasiYonet(
        new Error('Yaş 1 ile 129 arasında pozitif bir tam sayı olmalıdır.'),
        cozulmusSecenekler
      );
    }

    const boy = ondalikSayiAyikla(profilVerisi.boy ?? profilVerisi.height);
    if (boy === null || boy <= 0 || boy >= 300) {
      return yazmaHatasiYonet(
        new Error('Boy 0 ile 300 cm arasında geçerli bir pozitif sayı olmalıdır.'),
        cozulmusSecenekler
      );
    }

    const kilo = ondalikSayiAyikla(profilVerisi.kilo ?? profilVerisi.weight);
    if (kilo === null || kilo <= 0 || kilo >= 500) {
      return yazmaHatasiYonet(
        new Error('Kilo 0 ile 500 kg arasında geçerli bir pozitif sayı olmalıdır.'),
        cozulmusSecenekler
      );
    }

    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return yazmaHatasiYonet(oturumHatasi, cozulmusSecenekler);
    }

    const adSoyad = `${ad} ${soyad}`;

    const { data, error } = await supabase
      .from('profiller')
      .upsert(
        {
          kullanici_id: aktifId,
          ad,
          soyad,
          ad_soyad: adSoyad,
          yas,
          boy,
          kilo,
        },
        { onConflict: 'kullanici_id' }
      )
      .select('kullanici_id, ad, soyad, ad_soyad, yas, boy, kilo')
      .single();

    if (error) {
      return yazmaHatasiYonet(error, cozulmusSecenekler);
    }

    return {
      basarili: true,
      veri: profilNormalizeEt(data),
      hata: null,
    };
  } catch (error) {
    return yazmaHatasiYonet(error, cozulmusSecenekler);
  }
}

export const profilGuncelle = profilKaydet;

// =============================================================================
// BÖLÜM D: TAKVİM VE ANTRENMAN GÜNLÜĞÜ FONKSİYONLARI (TakvimScreen.js UYUMLU)
// =============================================================================

const ANTRENMAN_SECIM_SORGUSU = `
  kullanici_id,
  tarih,
  hareket_adi,
  set_no,
  agirlik,
  tekrar,
  hareketler (
    seviye,
    video_url,
    hareket_kas_etkisi (
      etki_seviyesi,
      kaslar (
        kas_adi,
        kas_grubu
      )
    )
  )
`;

/**
 * Gömülü `hareketler -> hareket_kas_etkisi -> kaslar` ilişkisinden en yüksek etkili kas grubunu çözer.
 * @param {any} satir
 * @returns {string}
 */
function satirdanBirincilKasGrubuCoz(satir) {
  const etkiler = satir?.hareketler?.hareket_kas_etkisi;
  if (!Array.isArray(etkiler) || etkiler.length === 0) {
    return 'Genel';
  }

  const sirali = [...etkiler].sort(
    (a, b) => (b.etki_seviyesi || 0) - (a.etki_seviyesi || 0)
  );
  return sirali[0]?.kaslar?.kas_grubu || 'Genel';
}

/**
 * Düz `antrenman_gunlugu` satırlarını belirli bir gün için TakvimScreen kart dizisine gruplar.
 * @param {Array<any>} satirlar
 * @returns {Array<{ id: string, tarih: string, kasGrubu: string, hareketAdi: string, setler: Array<{ setNo: number, tekrar: number, agirlik: number }> }>}
 */
function gunlukSatirlariKartlaraGrupla(satirlar) {
  /** @type {Map<string, { id: string, tarih: string, kasGrubu: string, hareketAdi: string, setler: Array<{ setNo: number, tekrar: number, agirlik: number }> }>} */
  const harita = new Map();

  for (const satir of satirlar || []) {
    const tarih = satir.tarih;
    const hareketAdi = satir.hareket_adi;
    const anahtar = `${tarih}__${hareketAdi}`;

    if (!harita.has(anahtar)) {
      harita.set(anahtar, {
        id: anahtar,
        tarih,
        kasGrubu: satirdanBirincilKasGrubuCoz(satir),
        hareketAdi,
        setler: [],
      });
    }

    harita.get(anahtar).setler.push({
      setNo: Number(satir.set_no),
      tekrar: Number(satir.tekrar),
      agirlik: Number(satir.agirlik),
    });
  }

  const sonuc = Array.from(harita.values());
  for (const kart of sonuc) {
    kart.setler.sort((a, b) => a.setNo - b.setNo);
  }

  return sonuc;
}

/**
 * Seçili tarihteki (`YYYY-MM-DD`) antrenman kayıtlarını TakvimScreen kart formatında getirir.
 * @param {string} tarih
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<Array<{ id: string, tarih: string, kasGrubu: string, hareketAdi: string, setler: Array<{ setNo: number, tekrar: number, agirlik: number }> }>>}
 */
export async function tariheGoreAntrenmanGetir(tarih, kullaniciId, secenekler = {}) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  const temizTarih = tarihDogrula(tarih);
  if (!temizTarih) {
    return okumaHatasiYonet(
      new Error('Geçerli bir tarih (YYYY-MM-DD) belirtilmelidir.'),
      [],
      cozulmusSecenekler
    );
  }

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return okumaHatasiYonet(oturumHatasi, [], cozulmusSecenekler);
    }

    const { data, error } = await supabase
      .from('antrenman_gunlugu')
      .select(ANTRENMAN_SECIM_SORGUSU)
      .eq('kullanici_id', aktifId)
      .eq('tarih', temizTarih)
      .order('hareket_adi', { ascending: true })
      .order('set_no', { ascending: true });

    if (error) {
      return okumaHatasiYonet(error, [], cozulmusSecenekler);
    }

    return gunlukSatirlariKartlaraGrupla(data || []);
  } catch (error) {
    return okumaHatasiYonet(error, [], cozulmusSecenekler);
  }
}

/**
 * Belirtilen tarih aralığındaki antrenman kayıtlarını doğrudan TakvimScreen `antrenmanlar` state yapısında
 * (`{ 'YYYY-MM-DD': [ { id, tarih, kasGrubu, hareketAdi, setler: [...] } ] }`) getirir.
 * @param {string} baslangicTarihi
 * @param {string} bitisTarihi
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<Record<string, Array<any>>>}
 */
export async function tarihAraliginaGoreAntrenmanlariGetir(
  baslangicTarihi,
  bitisTarihi,
  kullaniciId,
  secenekler = {}
) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  const temizBaslangic = tarihDogrula(baslangicTarihi);
  const temizBitis = tarihDogrula(bitisTarihi);

  if (!temizBaslangic || !temizBitis) {
    return okumaHatasiYonet(
      new Error('Geçerli başlangıç ve bitiş tarihi (YYYY-MM-DD) belirtilmelidir.'),
      {},
      cozulmusSecenekler
    );
  }

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return okumaHatasiYonet(oturumHatasi, {}, cozulmusSecenekler);
    }

    const { data, error } = await supabase
      .from('antrenman_gunlugu')
      .select(ANTRENMAN_SECIM_SORGUSU)
      .eq('kullanici_id', aktifId)
      .gte('tarih', temizBaslangic)
      .lte('tarih', temizBitis)
      .order('tarih', { ascending: true })
      .order('hareket_adi', { ascending: true })
      .order('set_no', { ascending: true });

    if (error) {
      return okumaHatasiYonet(error, {}, cozulmusSecenekler);
    }

    const kartlar = gunlukSatirlariKartlaraGrupla(data || []);
    /** @type {Record<string, Array<any>>} */
    const takvimHaritasi = {};

    for (const kart of kartlar) {
      if (!takvimHaritasi[kart.tarih]) {
        takvimHaritasi[kart.tarih] = [];
      }
      takvimHaritasi[kart.tarih].push(kart);
    }

    return takvimHaritasi;
  } catch (error) {
    return okumaHatasiYonet(error, {}, cozulmusSecenekler);
  }
}

/**
 * Takvim üzerinde `markedDates` işaretlemesi için antrenman kaydı bulunan tekil `YYYY-MM-DD` tarihlerini döner.
 * @param {string | null} [baslangicTarihi]
 * @param {string | null} [bitisTarihi]
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<string[]>}
 */
export async function antrenmanliGunleriGetir(
  baslangicTarihi,
  bitisTarihi,
  kullaniciId,
  secenekler = {}
) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return okumaHatasiYonet(oturumHatasi, [], cozulmusSecenekler);
    }

    let sorgu = supabase
      .from('antrenman_gunlugu')
      .select('tarih')
      .eq('kullanici_id', aktifId)
      .order('tarih', { ascending: true });

    if (baslangicTarihi) {
      const temizBaslangic = tarihDogrula(baslangicTarihi);
      if (!temizBaslangic) {
        return okumaHatasiYonet(
          new Error('Geçersiz başlangıç tarihi (YYYY-MM-DD).'),
          [],
          cozulmusSecenekler
        );
      }
      sorgu = sorgu.gte('tarih', temizBaslangic);
    }

    if (bitisTarihi) {
      const temizBitis = tarihDogrula(bitisTarihi);
      if (!temizBitis) {
        return okumaHatasiYonet(
          new Error('Geçersiz bitiş tarihi (YYYY-MM-DD).'),
          [],
          cozulmusSecenekler
        );
      }
      sorgu = sorgu.lte('tarih', temizBitis);
    }

    const { data, error } = await sorgu;

    if (error) {
      return okumaHatasiYonet(error, [], cozulmusSecenekler);
    }

    return [...new Set((data || []).map((satir) => satir.tarih).filter(Boolean))];
  } catch (error) {
    return okumaHatasiYonet(error, [], cozulmusSecenekler);
  }
}

/**
 * Bir gündeki hareketin tüm setlerini tek çağrıda ekler veya günceller.
 * Düzenleme modunda hareket adı değiştiyse eski hareketin o gündeki kayıtlarını temizler;
 * set sayısı azaldıysa fazla `set_no` satırlarını silip 1..N setlerini `upsert` eder.
 * @param {{ tarih: string, hareketAdi: string, eskiHareketAdi?: string | null, setler: Array<{ setNo?: number, tekrar: number | string, agirlik: number | string }> }} kayitVerisi
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<{ basarili: boolean, veri: any | null, hata: string | null }>}
 */
export async function antrenmanHareketiKaydet(
  kayitVerisi,
  kullaniciId,
  secenekler = {}
) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  try {
    if (!kayitVerisi || typeof kayitVerisi !== 'object') {
      return yazmaHatasiYonet(
        new Error('Geçersiz antrenman verisi gönderildi.'),
        cozulmusSecenekler
      );
    }

    const temizTarih = tarihDogrula(kayitVerisi.tarih);
    if (!temizTarih) {
      return yazmaHatasiYonet(
        new Error('Geçerli bir antrenman tarihi (YYYY-MM-DD) seçilmelidir.'),
        cozulmusSecenekler
      );
    }

    const temizHareket =
      typeof kayitVerisi.hareketAdi === 'string'
        ? kayitVerisi.hareketAdi.trim()
        : '';
    if (!temizHareket) {
      return yazmaHatasiYonet(
        new Error('Lütfen bir hareket seçin.'),
        cozulmusSecenekler
      );
    }

    const temizEskiHareket =
      typeof kayitVerisi.eskiHareketAdi === 'string'
        ? kayitVerisi.eskiHareketAdi.trim()
        : '';

    if (!Array.isArray(kayitVerisi.setler) || kayitVerisi.setler.length === 0) {
      return yazmaHatasiYonet(
        new Error('En az 1 set bilgisi girilmelidir.'),
        cozulmusSecenekler
      );
    }

    const dogrulanmisSetler = [];
    for (let i = 0; i < kayitVerisi.setler.length; i++) {
      const hamSet = kayitVerisi.setler[i];
      const siraNo = i + 1;
      const tekrar = tamSayiAyikla(hamSet?.tekrar);
      const agirlik = ondalikSayiAyikla(hamSet?.agirlik);

      if (tekrar === null || tekrar <= 0) {
        return yazmaHatasiYonet(
          new Error(`${siraNo}. sette 0'dan büyük bir tam sayı tekrar girin.`),
          cozulmusSecenekler
        );
      }

      if (agirlik === null || agirlik < 0) {
        return yazmaHatasiYonet(
          new Error(
            `${siraNo}. sette 0 veya daha büyük geçerli bir ağırlık (kg) girin. Örnek: 62,5`
          ),
          cozulmusSecenekler
        );
      }

      dogrulanmisSetler.push({
        set_no: siraNo,
        tekrar,
        agirlik,
      });
    }

    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return yazmaHatasiYonet(oturumHatasi, cozulmusSecenekler);
    }

    // Düzenlemede hareket adı değiştirildiyse eski hareketin o gündeki satırlarını sil
    if (temizEskiHareket && temizEskiHareket !== temizHareket) {
      const { error: eskiSilHatasi } = await supabase
        .from('antrenman_gunlugu')
        .delete()
        .eq('kullanici_id', aktifId)
        .eq('tarih', temizTarih)
        .eq('hareket_adi', temizEskiHareket);

      if (eskiSilHatasi) {
        return yazmaHatasiYonet(eskiSilHatasi, cozulmusSecenekler);
      }
    }

    // Yeni set sayısından büyük kalan eski set_no satırlarını temizle
    const { error: fazlaSetSilHatasi } = await supabase
      .from('antrenman_gunlugu')
      .delete()
      .eq('kullanici_id', aktifId)
      .eq('tarih', temizTarih)
      .eq('hareket_adi', temizHareket)
      .gt('set_no', dogrulanmisSetler.length);

    if (fazlaSetSilHatasi) {
      return yazmaHatasiYonet(fazlaSetSilHatasi, cozulmusSecenekler);
    }

    const eklenecekSatirlar = dogrulanmisSetler.map((s) => ({
      kullanici_id: aktifId,
      tarih: temizTarih,
      hareket_adi: temizHareket,
      set_no: s.set_no,
      tekrar: s.tekrar,
      agirlik: s.agirlik,
    }));

    const { data, error } = await supabase
      .from('antrenman_gunlugu')
      .upsert(eklenecekSatirlar, {
        onConflict: 'kullanici_id,tarih,hareket_adi,set_no',
      })
      .select(ANTRENMAN_SECIM_SORGUSU)
      .order('set_no', { ascending: true });

    if (error) {
      return yazmaHatasiYonet(error, cozulmusSecenekler);
    }

    const kartlar = gunlukSatirlariKartlaraGrupla(data || []);
    return {
      basarili: true,
      veri: kartlar[0] || null,
      hata: null,
    };
  } catch (error) {
    return yazmaHatasiYonet(error, cozulmusSecenekler);
  }
}

/**
 * Seçili tarihteki belirli bir hareketin tüm setlerini siler.
 * @param {string} tarih
 * @param {string} hareketAdi
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<{ basarili: boolean, veri: Array<any> | null, hata: string | null }>}
 */
export async function antrenmanHareketiSil(
  tarih,
  hareketAdi,
  kullaniciId,
  secenekler = {}
) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  try {
    const temizTarih = tarihDogrula(tarih);
    const temizHareket =
      typeof hareketAdi === 'string' ? hareketAdi.trim() : '';

    if (!temizTarih || !temizHareket) {
      return yazmaHatasiYonet(
        new Error('Silme işlemi için geçerli tarih ve hareket adı gereklidir.'),
        cozulmusSecenekler
      );
    }

    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return yazmaHatasiYonet(oturumHatasi, cozulmusSecenekler);
    }

    const { data, error } = await supabase
      .from('antrenman_gunlugu')
      .delete()
      .eq('kullanici_id', aktifId)
      .eq('tarih', temizTarih)
      .eq('hareket_adi', temizHareket)
      .select('kullanici_id, tarih, hareket_adi, set_no, agirlik, tekrar');

    if (error) {
      return yazmaHatasiYonet(error, cozulmusSecenekler);
    }

    return {
      basarili: true,
      veri: data || [],
      hata: null,
    };
  } catch (error) {
    return yazmaHatasiYonet(error, cozulmusSecenekler);
  }
}

/**
 * Belirli bir hareketin tek bir setini siler ve kalan setlerin `set_no` değerlerini 1..K olacak şekilde boşluksuz yeniden numaralandırır.
 * @param {string} tarih
 * @param {string} hareketAdi
 * @param {number | string} setNo
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<{ basarili: boolean, veri: any | null, hata: string | null }>}
 */
export async function antrenmanSetiSil(
  tarih,
  hareketAdi,
  setNo,
  kullaniciId,
  secenekler = {}
) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  try {
    const temizTarih = tarihDogrula(tarih);
    const temizHareket =
      typeof hareketAdi === 'string' ? hareketAdi.trim() : '';
    const silinecekSetNo = tamSayiAyikla(setNo);

    if (!temizTarih || !temizHareket || silinecekSetNo === null || silinecekSetNo <= 0) {
      return yazmaHatasiYonet(
        new Error('Geçerli tarih, hareket adı ve pozitif set numarası gereklidir.'),
        cozulmusSecenekler
      );
    }

    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return yazmaHatasiYonet(oturumHatasi, cozulmusSecenekler);
    }

    // 1. İstenen seti sil
    const { error: silHatasi } = await supabase
      .from('antrenman_gunlugu')
      .delete()
      .eq('kullanici_id', aktifId)
      .eq('tarih', temizTarih)
      .eq('hareket_adi', temizHareket)
      .eq('set_no', silinecekSetNo);

    if (silHatasi) {
      return yazmaHatasiYonet(silHatasi, cozulmusSecenekler);
    }

    // 2. Kalan setleri sırayla getir
    const { data: kalanSatirlar, error: okumaHatasi } = await supabase
      .from('antrenman_gunlugu')
      .select('set_no, tekrar, agirlik')
      .eq('kullanici_id', aktifId)
      .eq('tarih', temizTarih)
      .eq('hareket_adi', temizHareket)
      .order('set_no', { ascending: true });

    if (okumaHatasi) {
      return yazmaHatasiYonet(okumaHatasi, cozulmusSecenekler);
    }

    if (!kalanSatirlar || kalanSatirlar.length === 0) {
      return {
        basarili: true,
        veri: null,
        hata: null,
      };
    }

    // 3. Kalan setleri 1..K olarak yeniden numaralandırıp upsert et, ardından > K olan kuyruk satırını temizle
    const yenidenSiraliSatirlar = kalanSatirlar.map((satir, idx) => ({
      kullanici_id: aktifId,
      tarih: temizTarih,
      hareket_adi: temizHareket,
      set_no: idx + 1,
      tekrar: Number(satir.tekrar),
      agirlik: Number(satir.agirlik),
    }));

    const { data: guncelData, error: guncellemeHatasi } = await supabase
      .from('antrenman_gunlugu')
      .upsert(yenidenSiraliSatirlar, {
        onConflict: 'kullanici_id,tarih,hareket_adi,set_no',
      })
      .select(ANTRENMAN_SECIM_SORGUSU)
      .order('set_no', { ascending: true });

    if (guncellemeHatasi) {
      return yazmaHatasiYonet(guncellemeHatasi, cozulmusSecenekler);
    }

    const { error: kuyrukSilHatasi } = await supabase
      .from('antrenman_gunlugu')
      .delete()
      .eq('kullanici_id', aktifId)
      .eq('tarih', temizTarih)
      .eq('hareket_adi', temizHareket)
      .gt('set_no', yenidenSiraliSatirlar.length);

    if (kuyrukSilHatasi) {
      return yazmaHatasiYonet(kuyrukSilHatasi, cozulmusSecenekler);
    }

    const kartlar = gunlukSatirlariKartlaraGrupla(guncelData || []);
    return {
      basarili: true,
      veri: kartlar[0] || null,
      hata: null,
    };
  } catch (error) {
    return yazmaHatasiYonet(error, cozulmusSecenekler);
  }
}

/**
 * Belirtilen tarih aralığındaki toplam set, toplam tekrar, toplam hacim (tekrar * kg) ve antrenman günü sayısını hesaplar.
 * @param {string} baslangicTarihi
 * @param {string} bitisTarihi
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<{ toplamSet: number, toplamTekrar: number, toplamHacim: number, antrenmanGunuSayisi: number }>}
 */
export async function antrenmanOzetiGetir(
  baslangicTarihi,
  bitisTarihi,
  kullaniciId,
  secenekler = {}
) {
  const bosOzet = {
    toplamSet: 0,
    toplamTekrar: 0,
    toplamHacim: 0,
    antrenmanGunuSayisi: 0,
  };

  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  const temizBaslangic = tarihDogrula(baslangicTarihi);
  const temizBitis = tarihDogrula(bitisTarihi);

  if (!temizBaslangic || !temizBitis) {
    return okumaHatasiYonet(
      new Error('Özet hesabı için geçerli başlangıç ve bitiş tarihi (YYYY-MM-DD) gereklidir.'),
      bosOzet,
      cozulmusSecenekler
    );
  }

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return okumaHatasiYonet(oturumHatasi, bosOzet, cozulmusSecenekler);
    }

    const { data, error } = await supabase
      .from('antrenman_gunlugu')
      .select('tarih, tekrar, agirlik')
      .eq('kullanici_id', aktifId)
      .gte('tarih', temizBaslangic)
      .lte('tarih', temizBitis);

    if (error) {
      return okumaHatasiYonet(error, bosOzet, cozulmusSecenekler);
    }

    const gunler = new Set();
    let toplamSet = 0;
    let toplamTekrar = 0;
    let hamHacim = 0;

    for (const satir of data || []) {
      const tekrar = Number(satir.tekrar) || 0;
      const agirlik = Number(satir.agirlik) || 0;
      toplamSet += 1;
      toplamTekrar += tekrar;
      hamHacim += tekrar * agirlik;
      if (satir.tarih) {
        gunler.add(satir.tarih);
      }
    }

    return {
      toplamSet,
      toplamTekrar,
      toplamHacim: Math.round(hamHacim * 100) / 100,
      antrenmanGunuSayisi: gunler.size,
    };
  } catch (error) {
    return okumaHatasiYonet(error, bosOzet, cozulmusSecenekler);
  }
}

// =============================================================================
// BÖLÜM E: FAVORİLER FONKSİYONLARI (public.favoriler TABLOSU)
// =============================================================================

/**
 * Kullanıcının favori hareketlerini video ve seviye bilgileriyle birlikte getirir.
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<Array<any>>}
 */
export async function favorileriGetir(kullaniciId, secenekler = {}) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return okumaHatasiYonet(oturumHatasi, [], cozulmusSecenekler);
    }

    const { data, error } = await supabase
      .from('favoriler')
      .select('kullanici_id, hareket_adi, hareketler(hareket_adi, video_url, seviye)')
      .eq('kullanici_id', aktifId)
      .order('hareket_adi', { ascending: true });

    if (error) {
      return okumaHatasiYonet(error, [], cozulmusSecenekler);
    }

    return data || [];
  } catch (error) {
    return okumaHatasiYonet(error, [], cozulmusSecenekler);
  }
}

/**
 * Belirtilen hareketin kullanıcının favorilerinde olup olmadığını kontrol eder.
 * @param {string} hareketAdi
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<boolean>}
 */
export async function favoriMi(hareketAdi, kullaniciId, secenekler = {}) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  const temizHareket = typeof hareketAdi === 'string' ? hareketAdi.trim() : '';
  if (!temizHareket) {
    return false;
  }

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return okumaHatasiYonet(oturumHatasi, false, cozulmusSecenekler);
    }

    const { data, error } = await supabase
      .from('favoriler')
      .select('hareket_adi')
      .eq('kullanici_id', aktifId)
      .eq('hareket_adi', temizHareket)
      .maybeSingle();

    if (error) {
      return okumaHatasiYonet(error, false, cozulmusSecenekler);
    }

    return Boolean(data);
  } catch (error) {
    return okumaHatasiYonet(error, false, cozulmusSecenekler);
  }
}

/**
 * Hareketi kullanıcının favorilerine ekler (`upsert`).
 * @param {string} hareketAdi
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<{ basarili: boolean, veri: any | null, hata: string | null }>}
 */
export async function favoriEkle(hareketAdi, kullaniciId, secenekler = {}) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  const temizHareket = typeof hareketAdi === 'string' ? hareketAdi.trim() : '';
  if (!temizHareket) {
    return yazmaHatasiYonet(
      new Error('Favorilere eklemek için geçerli bir hareket adı belirtilmelidir.'),
      cozulmusSecenekler
    );
  }

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return yazmaHatasiYonet(oturumHatasi, cozulmusSecenekler);
    }

    const { data, error } = await supabase
      .from('favoriler')
      .upsert(
        {
          kullanici_id: aktifId,
          hareket_adi: temizHareket,
        },
        { onConflict: 'kullanici_id,hareket_adi' }
      )
      .select('kullanici_id, hareket_adi, hareketler(hareket_adi, video_url, seviye)')
      .single();

    if (error) {
      return yazmaHatasiYonet(error, cozulmusSecenekler);
    }

    return {
      basarili: true,
      veri: data,
      hata: null,
    };
  } catch (error) {
    return yazmaHatasiYonet(error, cozulmusSecenekler);
  }
}

/**
 * Hareketi kullanıcının favorilerinden çıkarır.
 * @param {string} hareketAdi
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<{ basarili: boolean, veri: Array<any> | null, hata: string | null }>}
 */
export async function favoriSil(hareketAdi, kullaniciId, secenekler = {}) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  const temizHareket = typeof hareketAdi === 'string' ? hareketAdi.trim() : '';
  if (!temizHareket) {
    return yazmaHatasiYonet(
      new Error('Favorilerden çıkarmak için geçerli bir hareket adı belirtilmelidir.'),
      cozulmusSecenekler
    );
  }

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return yazmaHatasiYonet(oturumHatasi, cozulmusSecenekler);
    }

    const { data, error } = await supabase
      .from('favoriler')
      .delete()
      .eq('kullanici_id', aktifId)
      .eq('hareket_adi', temizHareket)
      .select('kullanici_id, hareket_adi');

    if (error) {
      return yazmaHatasiYonet(error, cozulmusSecenekler);
    }

    return {
      basarili: true,
      veri: data || [],
      hata: null,
    };
  } catch (error) {
    return yazmaHatasiYonet(error, cozulmusSecenekler);
  }
}

/**
 * Hareket favorilerdeyse çıkarır, değilse ekler.
 * @param {string} hareketAdi
 * @param {string | { hataFirlat?: boolean }} [kullaniciId]
 * @param {{ hataFirlat?: boolean }} [secenekler]
 * @returns {Promise<{ basarili: boolean, favori: boolean, veri: any | null, hata: string | null }>}
 */
export async function favoriDegistir(hareketAdi, kullaniciId, secenekler = {}) {
  const { kullaniciId: adayId, secenekler: cozulmusSecenekler } =
    kullaniciParametresiCozumle(kullaniciId, secenekler);

  const temizHareket = typeof hareketAdi === 'string' ? hareketAdi.trim() : '';
  if (!temizHareket) {
    return yazmaHatasiYonet(
      new Error('Favori durumu değiştirmek için geçerli bir hareket adı belirtilmelidir.'),
      cozulmusSecenekler,
      { favori: false }
    );
  }

  try {
    const { kullaniciId: aktifId, hata: oturumHatasi } =
      await aktifKullaniciIdGetir(adayId);

    if (oturumHatasi || !aktifId) {
      return yazmaHatasiYonet(oturumHatasi, cozulmusSecenekler, { favori: false });
    }

    const mevcutMu = await favoriMi(temizHareket, aktifId, { hataFirlat: true });

    if (mevcutMu) {
      const silSonuc = await favoriSil(temizHareket, aktifId, cozulmusSecenekler);
      if (!silSonuc.basarili) {
        return { ...silSonuc, favori: true };
      }
      return {
        basarili: true,
        favori: false,
        veri: silSonuc.veri,
        hata: null,
      };
    }

    const ekleSonuc = await favoriEkle(temizHareket, aktifId, cozulmusSecenekler);
    if (!ekleSonuc.basarili) {
      return { ...ekleSonuc, favori: false };
    }
    return {
      basarili: true,
      favori: true,
      veri: ekleSonuc.veri,
      hata: null,
    };
  } catch (error) {
    return yazmaHatasiYonet(error, cozulmusSecenekler, { favori: false });
  }
}
