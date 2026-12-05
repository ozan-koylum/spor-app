import Ionicons from '@expo/vector-icons/Ionicons';
import NetInfo from '@react-native-community/netinfo';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { useAuth } from '../hooks/useAuth';
import {
  antrenmanHareketiKaydet,
  antrenmanHareketiSil,
  antrenmanliGunleriGetir,
  grubaGoreHareketleriGetir,
  hareketAra,
  kasGruplariniGetir,
  servisHatasiniTemizle,
  sonServisHatasiGetir,
  tarihAraliginaGoreAntrenmanlariGetir,
} from '../services/fonksiyonlar';

// Türkçe Takvim Ayarları
LocaleConfig.locales['tr'] = {
  monthNames: [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
  ],
  monthNamesShort: [
    'Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz',
    'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara',
  ],
  dayNames: [
    'Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi',
  ],
  dayNamesShort: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
  today: 'Bugün',
};
LocaleConfig.defaultLocale = 'tr';

// --- YARDIMCI TARİH VE DOĞRULAMA FONKSİYONLARI ---

const yerelTarihFormatla = (tarih) => {
  const yil = tarih.getFullYear();
  const ay = String(tarih.getMonth() + 1).padStart(2, '0');
  const gun = String(tarih.getDate()).padStart(2, '0');
  return `${yil}-${ay}-${gun}`;
};

const yerelTarihOlustur = (tarihStr) => {
  const [yil, ay, gun] = tarihStr.split('-').map(Number);
  return new Date(yil, ay - 1, gun);
};

const haftaAraligiGetir = (tarihStr) => {
  const tarih = yerelTarihOlustur(tarihStr);
  const gun = tarih.getDay();
  const pazartesiFarki = gun === 0 ? -6 : 1 - gun;

  const pazartesi = new Date(
    tarih.getFullYear(),
    tarih.getMonth(),
    tarih.getDate() + pazartesiFarki
  );
  const pazar = new Date(
    pazartesi.getFullYear(),
    pazartesi.getMonth(),
    pazartesi.getDate() + 6
  );

  return {
    baslangic: yerelTarihFormatla(pazartesi),
    bitis: yerelTarihFormatla(pazar),
  };
};

const ayAraligiGetir = (tarihStr) => {
  const [yil, ay] = tarihStr.split('-').map(Number);
  const baslangic = yerelTarihFormatla(new Date(yil, ay - 1, 1));
  const bitis = yerelTarihFormatla(new Date(yil, ay, 0));
  return { baslangic, bitis };
};

// Ay başı ve sonundaki haftalık özetlerin eksiksiz hesaplanması için ±7 gün tamponlu aralık
const ayPenceresiGetir = (yilAyStr) => {
  const [yil, ay] = yilAyStr.split('-').map(Number);
  const baslangic = new Date(yil, ay - 1, 1 - 7);
  const bitis = new Date(yil, ay, 7);
  return {
    baslangic: yerelTarihFormatla(baslangic),
    bitis: yerelTarihFormatla(bitis),
  };
};

const ondalikSayiCevir = (metin) => {
  const temiz = String(metin).trim().replace(',', '.');
  if (!temiz || !/^\d+(\.\d+)?$/.test(temiz)) return null;
  const sayi = Number(temiz);
  return Number.isFinite(sayi) ? sayi : null;
};

const tamSayiCevir = (metin) => {
  const temiz = String(metin).trim();
  if (!temiz || !/^\d+$/.test(temiz)) return null;
  const sayi = Number(temiz);
  return Number.isInteger(sayi) ? sayi : null;
};

const ozetHesapla = (antrenmanlar, baslangic, bitis) => {
  const baslangicOzet = { toplamSet: 0, toplamTekrar: 0, toplamHacim: 0 };

  const sonuc = Object.entries(antrenmanlar).reduce((acc, [tarih, kayitlar]) => {
    if (tarih < baslangic || tarih > bitis || !Array.isArray(kayitlar)) {
      return acc;
    }

    kayitlar.forEach((kayit) => {
      (kayit.setler || []).forEach((s) => {
        const tekrar = Number(s.tekrar) || 0;
        const agirlik = Number(s.agirlik) || 0;
        acc.toplamSet += 1;
        acc.toplamTekrar += tekrar;
        acc.toplamHacim += tekrar * agirlik;
      });
    });

    return acc;
  }, baslangicOzet);

  return {
    ...sonuc,
    toplamHacim: Math.round(sonuc.toplamHacim * 100) / 100,
  };
};

const bosSetOlustur = () => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  tekrar: '',
  agirlik: '',
});

export default function TakvimScreen({ navigation }) {
  const { session, user } = useAuth();

  const [seciliTarih, setSeciliTarih] = useState(() =>
    yerelTarihFormatla(new Date())
  );
  const [antrenmanlar, setAntrenmanlar] = useState({});
  const [antrenmanliGunler, setAntrenmanliGunler] = useState([]);
  const [ozetModu, setOzetModu] = useState('haftalik');

  // Ağ ve yükleme durumları
  const [cevrimici, setCevrimici] = useState(true);
  const [verilerYukleniyor, setVerilerYukleniyor] = useState(false);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [silinenId, setSilinenId] = useState(null);

  // Modal ve form state'leri
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlenenHareketAdi, setDuzenlenenHareketAdi] = useState(null);
  const [kasGruplari, setKasGruplari] = useState([]);
  const [seciliGrup, setSeciliGrup] = useState(null);
  const [hareketListesi, setHareketListesi] = useState([]);
  const [aramaMetni, setAramaMetni] = useState('');
  const [seciliHareket, setSeciliHareket] = useState(null);
  const [modalYukleniyor, setModalYukleniyor] = useState(false);
  const [formSetler, setFormSetler] = useState([bosSetOlustur()]);

  const oncekiCevrimici = useRef(true);
  const aktifAy = seciliTarih.slice(0, 7);
  const seciliGununHareketleri = antrenmanlar[seciliTarih] || [];

  // İnternet bağlantısını anlık izle (Hafta 6)
  useEffect(() => {
    const abonelik = NetInfo.addEventListener((state) => {
      const bagli = Boolean(
        state.isConnected && state.isInternetReachable !== false
      );
      setCevrimici(bagli);
    });

    return () => abonelik();
  }, []);

  // Seçili ayın detaylı verilerini ve tüm ayların işaretli günlerini Supabase'den çek
  const verileriYukle = useCallback(
    async ({ sessiz = false } = {}) => {
      if (!user?.id) {
        setAntrenmanlar({});
        setAntrenmanliGunler([]);
        setHataMesaji('');
        return;
      }

      if (!sessiz) {
        setVerilerYukleniyor(true);
      }
      setHataMesaji('');
      servisHatasiniTemizle();

      const { baslangic, bitis } = ayPenceresiGetir(aktifAy);

      const [aralikVerisi, gunler] = await Promise.all([
        tarihAraliginaGoreAntrenmanlariGetir(baslangic, bitis, user.id),
        antrenmanliGunleriGetir(null, null, user.id),
      ]);

      const servisHatasi = sonServisHatasiGetir();
      if (servisHatasi) {
        setHataMesaji(servisHatasi);
      } else {
        setAntrenmanlar(aralikVerisi);
        setAntrenmanliGunler(gunler);
      }

      setVerilerYukleniyor(false);
      setYenileniyor(false);
    },
    [aktifAy, user?.id]
  );

  useEffect(() => {
    if (!session || !user?.id) {
      setAntrenmanlar({});
      setAntrenmanliGunler([]);
      setHataMesaji('');
      return;
    }
    verileriYukle();
  }, [session, user?.id, aktifAy, verileriYukle]);

  // Çevrimdışından çevrimiçine dönüldüğünde otomatik yenile
  useEffect(() => {
    if (!oncekiCevrimici.current && cevrimici && session && user?.id) {
      verileriYukle({ sessiz: true });
    }
    oncekiCevrimici.current = cevrimici;
  }, [cevrimici, session, user?.id, verileriYukle]);

  const yenile = () => {
    if (!cevrimici) {
      Alert.alert(
        'Çevrimdışı',
        'Verileri yenilemek için internet bağlantınızı kontrol edin.'
      );
      return;
    }
    setYenileniyor(true);
    verileriYukle({ sessiz: true });
  };

  // Takvimde tüm kayıtlı günleri yeşil noktayla işaretle
  const isaretliTarihler = useMemo(() => {
    const isaretler = antrenmanliGunler.reduce((acc, tarih) => {
      acc[tarih] = { marked: true, dotColor: '#4ADE80' };
      return acc;
    }, {});

    isaretler[seciliTarih] = {
      ...(isaretler[seciliTarih] || {}),
      selected: true,
      selectedColor: '#3B82F6',
    };

    return isaretler;
  }, [antrenmanliGunler, seciliTarih]);

  // Haftalık ve Aylık Özet Hesabı
  const { ozetVerisi, ozetAralikEtiketi } = useMemo(() => {
    if (ozetModu === 'haftalik') {
      const aralik = haftaAraligiGetir(seciliTarih);
      return {
        ozetVerisi: ozetHesapla(antrenmanlar, aralik.baslangic, aralik.bitis),
        ozetAralikEtiketi: `${aralik.baslangic.slice(5)} / ${aralik.bitis.slice(5)}`,
      };
    }

    const aralik = ayAraligiGetir(seciliTarih);
    const ayIndex = Number(seciliTarih.split('-')[1]) - 1;
    const ayAdi = LocaleConfig.locales['tr'].monthNames[ayIndex] || '';
    return {
      ozetVerisi: ozetHesapla(antrenmanlar, aralik.baslangic, aralik.bitis),
      ozetAralikEtiketi: ayAdi,
    };
  }, [antrenmanlar, ozetModu, seciliTarih]);

  // --- SUPABASE HAREKET / GRUP YÜKLEME ---

  const kasGruplariniYukle = async () => {
    if (kasGruplari.length > 0) return;
    setModalYukleniyor(true);
    const gruplar = await kasGruplariniGetir();
    setKasGruplari(gruplar);
    setModalYukleniyor(false);
  };

  const yeniKayitModaliniAc = async () => {
    if (!cevrimici) {
      Alert.alert(
        'Bağlantı Gerekli',
        'Yeni antrenman kaydı eklemek için internet bağlantısı gereklidir.'
      );
      return;
    }

    setDuzenlenenHareketAdi(null);
    setSeciliHareket(null);
    setSeciliGrup(null);
    setHareketListesi([]);
    setAramaMetni('');
    setFormSetler([bosSetOlustur()]);
    setModalAcik(true);
    await kasGruplariniYukle();
  };

  const kaydiDuzenleBaslat = async (kayit) => {
    if (!cevrimici) {
      Alert.alert(
        'Bağlantı Gerekli',
        'Antrenman kaydını düzenlemek için internet bağlantısı gereklidir.'
      );
      return;
    }

    setDuzenlenenHareketAdi(kayit.hareketAdi);
    setSeciliGrup(kayit.kasGrubu || null);
    setSeciliHareket(kayit.hareketAdi);
    setFormSetler(
      kayit.setler.map((s, idx) => ({
        id: `${kayit.id}-${idx}`,
        tekrar: String(s.tekrar),
        agirlik: String(s.agirlik).replace('.', ','),
      }))
    );
    setModalAcik(true);
    await kasGruplariniYukle();
  };

  const grupSec = async (grupAdi) => {
    setSeciliGrup(grupAdi);
    setAramaMetni('');
    setModalYukleniyor(true);

    const veri = await grubaGoreHareketleriGetir(grupAdi);
    const tumHareketler = veri.flatMap((kas) => kas.hareket_kas_etkisi || []);
    const tekilAdlar = [...new Set(tumHareketler.map((h) => h.hareket_adi))];

    setHareketListesi(tekilAdlar);
    setModalYukleniyor(false);
  };

  const hareketAramaYap = async (metin) => {
    setAramaMetni(metin);
    const temiz = metin.trim();

    if (temiz.length < 2) {
      if (!seciliGrup) setHareketListesi([]);
      return;
    }

    setSeciliGrup(null);
    setModalYukleniyor(true);
    const sonuclar = await hareketAra(temiz);
    setHareketListesi(sonuclar.map((h) => h.hareket_adi));
    setModalYukleniyor(false);
  };

  // --- DİNAMİK SET LİSTESİ İŞLEMLERİ ---

  const setEkle = () => {
    setFormSetler((onceki) => {
      const sonSet = onceki[onceki.length - 1];
      return [
        ...onceki,
        {
          ...bosSetOlustur(),
          tekrar: sonSet?.tekrar || '',
          agirlik: sonSet?.agirlik || '',
        },
      ];
    });
  };

  const setGuncelle = (id, alan, deger) => {
    setFormSetler((onceki) =>
      onceki.map((s) => (s.id === id ? { ...s, [alan]: deger } : s))
    );
  };

  const setSil = (id) => {
    setFormSetler((onceki) => {
      if (onceki.length <= 1) return onceki;
      return onceki.filter((s) => s.id !== id);
    });
  };

  const modaliKapat = () => {
    if (kaydediliyor) return;
    setModalAcik(false);
    setDuzenlenenHareketAdi(null);
    setSeciliHareket(null);
    setAramaMetni('');
  };

  // --- SUPABASE KAYDET / GÜNCELLE / SİL ---

  const hareketiKaydet = async () => {
    if (kaydediliyor) return;

    if (!cevrimici) {
      Alert.alert(
        'Çevrimdışı',
        'Kayıt işlemi için internet bağlantınızı kontrol edin.'
      );
      return;
    }

    if (!seciliHareket) {
      Alert.alert('Eksik Bilgi', 'Lütfen bir hareket seçin.');
      return;
    }

    // Aynı günde aynı hareket zaten varsa yanlışlıkla üzerine yazmayı önle
    const ayniGunMevcutMu = seciliGununHareketleri.some(
      (k) =>
        k.hareketAdi === seciliHareket &&
        k.hareketAdi !== duzenlenenHareketAdi
    );
    if (ayniGunMevcutMu) {
      Alert.alert(
        'Hareket Zaten Kayıtlı',
        `"${seciliHareket}" bu tarihte zaten mevcut. Setleri değiştirmek için kart üzerindeki düzenle butonunu kullanın.`
      );
      return;
    }

    const dogrulanmisSetler = [];

    for (let i = 0; i < formSetler.length; i++) {
      const s = formSetler[i];
      const setNo = i + 1;
      const tekrar = tamSayiCevir(s.tekrar);
      const agirlik = ondalikSayiCevir(s.agirlik);

      if (tekrar === null || tekrar <= 0) {
        Alert.alert(
          'Geçersiz Tekrar',
          `${setNo}. sette 0'dan büyük bir tam sayı tekrar girin.`
        );
        return;
      }

      if (agirlik === null || agirlik < 0) {
        Alert.alert(
          'Geçersiz Ağırlık',
          `${setNo}. sette 0 veya daha büyük bir ağırlık (kg) girin. Örnek: 62,5`
        );
        return;
      }

      dogrulanmisSetler.push({ setNo, tekrar, agirlik });
    }

    setKaydediliyor(true);

    const sonuc = await antrenmanHareketiKaydet(
      {
        tarih: seciliTarih,
        hareketAdi: seciliHareket,
        eskiHareketAdi: duzenlenenHareketAdi,
        setler: dogrulanmisSetler,
      },
      user.id
    );

    setKaydediliyor(false);

    if (!sonuc.basarili || !sonuc.veri) {
      Alert.alert(
        'Kaydedilemedi',
        sonuc.hata || 'Antrenman kaydedilirken bir hata oluştu.'
      );
      return;
    }

    const yeniKart = sonuc.veri;

    setAntrenmanlar((onceki) => {
      const gununKayitlari = onceki[seciliTarih] || [];
      const filtrelenmis = gununKayitlari.filter(
        (item) =>
          item.hareketAdi !== duzenlenenHareketAdi &&
          item.hareketAdi !== yeniKart.hareketAdi
      );
      const guncelListe = [...filtrelenmis, yeniKart].sort((a, b) =>
        a.hareketAdi.localeCompare(b.hareketAdi, 'tr')
      );

      return {
        ...onceki,
        [seciliTarih]: guncelListe,
      };
    });

    setAntrenmanliGunler((onceki) =>
      onceki.includes(seciliTarih) ? onceki : [...onceki, seciliTarih]
    );

    setModalAcik(false);
    setDuzenlenenHareketAdi(null);
    setSeciliHareket(null);
    setAramaMetni('');
  };

  const hareketSilOnayli = (kayit) => {
    if (!cevrimici) {
      Alert.alert(
        'Çevrimdışı',
        'Silme işlemi için internet bağlantınızı kontrol edin.'
      );
      return;
    }

    Alert.alert(
      'Kaydı Sil',
      `"${kayit.hareketAdi}" kaydını silmek istediğine emin misin?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            setSilinenId(kayit.id);

            const sonuc = await antrenmanHareketiSil(
              seciliTarih,
              kayit.hareketAdi,
              user.id
            );

            setSilinenId(null);

            if (!sonuc.basarili) {
              Alert.alert(
                'Silinemedi',
                sonuc.hata || 'Kayıt silinirken bir hata oluştu.'
              );
              return;
            }

            setAntrenmanlar((onceki) => {
              const kalanlar = (onceki[seciliTarih] || []).filter(
                (item) => item.hareketAdi !== kayit.hareketAdi
              );

              if (kalanlar.length === 0) {
                const yeniObj = { ...onceki };
                delete yeniObj[seciliTarih];
                setAntrenmanliGunler((gunler) =>
                  gunler.filter((t) => t !== seciliTarih)
                );
                return yeniObj;
              }

              return {
                ...onceki,
                [seciliTarih]: kalanlar,
              };
            });
          },
        },
      ]
    );
  };

  // Misafir kullanıcı görünümü
  if (!session || !user) {
    return (
      <View style={styles.guestContainer}>
        <Ionicons name="calendar-outline" size={64} color="#999999" />
        <Text style={styles.guestTitle}>Antrenman Günlüğü</Text>
        <Text style={styles.guestDescription}>
          Antrenman kayıtlarınızı oluşturmak, takip etmek ve geçmişinizi görmek
          için giriş yapmalısınız.
        </Text>
        <Pressable
          style={styles.guestButton}
          onPress={() => navigation?.getParent()?.navigate('Login')}
        >
          <Text style={styles.guestButtonText}>Giriş Yap</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {!cevrimici && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color="#FFFFFF" />
          <Text style={styles.offlineText}>
            İnternet bağlantısı yok. Çevrimdışı moddasınız.
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={yenileniyor}
            onRefresh={yenile}
            tintColor="#3B82F6"
            colors={['#3B82F6']}
          />
        }
      >
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Antrenman Günlüğü</Text>
          {verilerYukleniyor && (
            <ActivityIndicator size="small" color="#3B82F6" />
          )}
        </View>

        {!!hataMesaji && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{hataMesaji}</Text>
            <TouchableOpacity onPress={() => verileriYukle()}>
              <Text style={styles.retryText}>Tekrar Dene</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Takvim */}
        <View style={styles.calendarContainer}>
          <Calendar
            current={seciliTarih}
            firstDay={1}
            markedDates={isaretliTarihler}
            onDayPress={(day) => setSeciliTarih(day.dateString)}
            theme={{
              backgroundColor: '#161616',
              calendarBackground: '#161616',
              textSectionTitleColor: '#999999',
              selectedDayBackgroundColor: '#3B82F6',
              selectedDayTextColor: '#FFFFFF',
              todayTextColor: '#4ADE80',
              dayTextColor: '#FFFFFF',
              textDisabledColor: '#444444',
              monthTextColor: '#FFFFFF',
              arrowColor: '#FFFFFF',
              textDayFontWeight: '500',
              textMonthFontWeight: '700',
              textDayHeaderFontWeight: '600',
            }}
          />
        </View>

        {/* Haftalık / Aylık Özet Kartı */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>
              Özet ({ozetAralikEtiketi})
            </Text>
            <View style={styles.segmentContainer}>
              <TouchableOpacity
                style={[
                  styles.segmentBtn,
                  ozetModu === 'haftalik' && styles.segmentBtnActive,
                ]}
                onPress={() => setOzetModu('haftalik')}
              >
                <Text
                  style={[
                    styles.segmentText,
                    ozetModu === 'haftalik' && styles.segmentTextActive,
                  ]}
                >
                  Haftalık
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.segmentBtn,
                  ozetModu === 'aylik' && styles.segmentBtnActive,
                ]}
                onPress={() => setOzetModu('aylik')}
              >
                <Text
                  style={[
                    styles.segmentText,
                    ozetModu === 'aylik' && styles.segmentTextActive,
                  ]}
                >
                  Aylık
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{ozetVerisi.toplamSet}</Text>
              <Text style={styles.statLabel}>Toplam Set</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{ozetVerisi.toplamTekrar}</Text>
              <Text style={styles.statLabel}>Toplam Tekrar</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {ozetVerisi.toplamHacim > 0
                  ? `${ozetVerisi.toplamHacim} kg`
                  : '0 kg'}
              </Text>
              <Text style={styles.statLabel}>Toplam Hacim</Text>
            </View>
          </View>
        </View>

        {/* Seçili Gün Başlığı ve Ekle Butonu */}
        <View style={styles.detailHeader}>
          <Text style={styles.dateTitle}>{seciliTarih} Antrenmanı</Text>
          <TouchableOpacity
            style={[styles.addButton, !cevrimici && styles.disabledBtn]}
            onPress={yeniKayitModaliniAc}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Hareket Ekle</Text>
          </TouchableOpacity>
        </View>

        {/* Seçili Günün Hareket Listesi */}
        <View style={styles.listContainer}>
          {verilerYukleniyor && seciliGununHareketleri.length === 0 ? (
            <View style={styles.emptyBox}>
              <ActivityIndicator size="small" color="#3B82F6" />
              <Text style={styles.emptyText}>Kayıtlar yükleniyor...</Text>
            </View>
          ) : seciliGununHareketleri.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="barbell-outline" size={32} color="#666666" />
              <Text style={styles.emptyText}>
                Bu tarih için henüz antrenman kaydı yok.
              </Text>
            </View>
          ) : (
            seciliGununHareketleri.map((item) => {
              const siliniyor = silinenId === item.id;
              return (
                <View key={item.id} style={styles.card}>
                  <View style={styles.cardTopRow}>
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardGroup}>{item.kasGrubu}</Text>
                      <Text style={styles.cardTitle}>{item.hareketAdi}</Text>
                    </View>
                    <View style={styles.cardActions}>
                      <TouchableOpacity
                        onPress={() => kaydiDuzenleBaslat(item)}
                        style={styles.iconActionBtn}
                        disabled={siliniyor}
                      >
                        <Ionicons
                          name="create-outline"
                          size={20}
                          color="#3B82F6"
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => hareketSilOnayli(item)}
                        style={styles.iconActionBtn}
                        disabled={siliniyor}
                      >
                        {siliniyor ? (
                          <ActivityIndicator size="small" color="#EF4444" />
                        ) : (
                          <Ionicons
                            name="trash-outline"
                            size={20}
                            color="#EF4444"
                          />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.cardSetList}>
                    {item.setler.map((s) => (
                      <View key={s.setNo} style={styles.cardSetRow}>
                        <Text style={styles.cardSetBadge}>{s.setNo}. Set</Text>
                        <Text style={styles.cardSetDetail}>
                          {s.tekrar} tekrar × {s.agirlik} kg
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* 2 Aşamalı Hareket & Dinamik Set Modalı */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalAcik}
        onRequestClose={modaliKapat}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {duzenlenenHareketAdi
                  ? 'Antrenmanı Düzenle'
                  : `Hareket Ekle (${seciliTarih})`}
              </Text>
              <TouchableOpacity onPress={modaliKapat} disabled={kaydediliyor}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {!seciliHareket ? (
              <View style={styles.pickerContainer}>
                <View style={styles.searchBar}>
                  <Ionicons name="search" size={18} color="#999999" />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Hareket ara (en az 2 harf)..."
                    placeholderTextColor="#777777"
                    keyboardAppearance="dark"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={aramaMetni}
                    onChangeText={hareketAramaYap}
                  />
                </View>

                <Text style={styles.sectionLabel}>veya Kas Grubu Seç</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.chipScroll}
                  contentContainerStyle={styles.chipContainer}
                >
                  {kasGruplari.map((grup) => (
                    <TouchableOpacity
                      key={grup}
                      style={[
                        styles.chip,
                        seciliGrup === grup && styles.chipSelected,
                      ]}
                      onPress={() => grupSec(grup)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          seciliGrup === grup && styles.chipTextSelected,
                        ]}
                      >
                        {grup}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {modalYukleniyor ? (
                  <ActivityIndicator
                    size="small"
                    color="#3B82F6"
                    style={{ marginVertical: 20 }}
                  />
                ) : (
                  <FlatList
                    data={hareketListesi}
                    keyExtractor={(item) => item}
                    style={styles.exerciseFlatList}
                    contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
                    ListEmptyComponent={
                      <Text style={styles.helperText}>
                        Hareketleri görmek için yukarıdan bir kas grubu seçin
                        veya hareket adı arayın.
                      </Text>
                    }
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.exerciseItem}
                        onPress={() => setSeciliHareket(item)}
                      >
                        <Text style={styles.exerciseItemText}>{item}</Text>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color="#888888"
                        />
                      </TouchableOpacity>
                    )}
                  />
                )}
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <View style={styles.selectedExerciseBanner}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.selectedBannerLabel}>
                      Seçili Hareket
                    </Text>
                    <Text style={styles.selectedBannerTitle}>
                      {seciliHareket}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.changeBtn}
                    onPress={() => setSeciliHareket(null)}
                    disabled={kaydediliyor}
                  >
                    <Text style={styles.changeBtnText}>Değiştir</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.setHeaderRow}>
                  <Text style={styles.setColNo}>Set</Text>
                  <Text style={styles.setColInput}>Tekrar</Text>
                  <Text style={styles.setColInput}>Ağırlık (kg)</Text>
                  <View style={{ width: 32 }} />
                </View>

                {formSetler.map((setItem, index) => (
                  <View key={setItem.id} style={styles.setInputRow}>
                    <View style={styles.setNumberBadge}>
                      <Text style={styles.setNumberText}>{index + 1}</Text>
                    </View>

                    <TextInput
                      style={styles.setInput}
                      keyboardType="number-pad"
                      keyboardAppearance="dark"
                      placeholder="10"
                      placeholderTextColor="#666666"
                      editable={!kaydediliyor}
                      value={setItem.tekrar}
                      onChangeText={(val) =>
                        setGuncelle(setItem.id, 'tekrar', val)
                      }
                    />

                    <TextInput
                      style={styles.setInput}
                      keyboardType="decimal-pad"
                      keyboardAppearance="dark"
                      placeholder="62,5"
                      placeholderTextColor="#666666"
                      editable={!kaydediliyor}
                      value={setItem.agirlik}
                      onChangeText={(val) =>
                        setGuncelle(setItem.id, 'agirlik', val)
                      }
                    />

                    <TouchableOpacity
                      style={styles.removeSetBtn}
                      onPress={() => setSil(setItem.id)}
                      disabled={formSetler.length <= 1 || kaydediliyor}
                    >
                      <Ionicons
                        name="remove-circle-outline"
                        size={22}
                        color={
                          formSetler.length <= 1 || kaydediliyor
                            ? '#444444'
                            : '#EF4444'
                        }
                      />
                    </TouchableOpacity>
                  </View>
                ))}

                <TouchableOpacity
                  style={styles.addSetBtn}
                  onPress={setEkle}
                  disabled={kaydediliyor}
                >
                  <Ionicons
                    name="add-circle-outline"
                    size={20}
                    color="#3B82F6"
                  />
                  <Text style={styles.addSetBtnText}>Set Ekle</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveButton, kaydediliyor && styles.disabledBtn]}
                  onPress={hareketiKaydet}
                  disabled={kaydediliyor}
                >
                  {kaydediliyor ? (
                    <ActivityIndicator color="#000000" />
                  ) : (
                    <Text style={styles.saveButtonText}>
                      {duzenlenenHareketAdi
                        ? 'Değişiklikleri Kaydet'
                        : 'Antrenmana Ekle'}
                    </Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  guestContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  guestTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
  },
  guestDescription: {
    color: '#999999',
    textAlign: 'center',
    lineHeight: 22,
  },
  guestButton: {
    backgroundColor: '#FF0000',
    padding: 15,
    borderRadius: 10,
    minWidth: 180,
    alignItems: 'center',
  },
  guestButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#B91C1C',
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  offlineText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 32,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  errorBanner: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: '#2A1515',
    borderWidth: 1,
    borderColor: '#7F1D1D',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  errorBannerText: {
    color: '#FCA5A5',
    fontSize: 13,
    flex: 1,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  calendarContainer: {
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#262626',
  },
  summarySection: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#161616',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#262626',
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#222222',
    borderRadius: 8,
    padding: 2,
  },
  segmentBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  segmentBtnActive: {
    backgroundColor: '#3B82F6',
  },
  segmentText: {
    color: '#999999',
    fontSize: 12,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#222222',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  statValue: {
    color: '#4ADE80',
    fontSize: 15,
    fontWeight: '700',
  },
  statLabel: {
    color: '#AAAAAA',
    fontSize: 11,
    marginTop: 4,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 12,
  },
  dateTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  disabledBtn: {
    opacity: 0.55,
  },
  listContainer: {
    marginHorizontal: 16,
  },
  emptyBox: {
    backgroundColor: '#161616',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyText: {
    color: '#888888',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#222222',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardInfo: {
    flex: 1,
  },
  cardGroup: {
    color: '#3B82F6',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 4,
  },
  iconActionBtn: {
    padding: 6,
  },
  cardSetList: {
    marginTop: 10,
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: '#333333',
    paddingTop: 10,
  },
  cardSetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardSetBadge: {
    color: '#999999',
    fontSize: 13,
    fontWeight: '600',
  },
  cardSetDetail: {
    color: '#EAEAEA',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#161616',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  pickerContainer: {
    maxHeight: 500,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222222',
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#333333',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    paddingVertical: 10,
    fontSize: 15,
  },
  sectionLabel: {
    color: '#CCCCCC',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 8,
  },
  chipScroll: {
    flexGrow: 0,
    marginBottom: 12,
  },
  chipContainer: {
    gap: 8,
    paddingRight: 12,
  },
  chip: {
    backgroundColor: '#222222',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333333',
  },
  chipSelected: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  chipText: {
    color: '#DDDDDD',
    fontSize: 13,
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  exerciseFlatList: {
    maxHeight: 280,
  },
  helperText: {
    color: '#777777',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 12,
  },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#222222',
    padding: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333333',
  },
  exerciseItemText: {
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
  },
  selectedExerciseBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222222',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333333',
  },
  selectedBannerLabel: {
    color: '#999999',
    fontSize: 11,
  },
  selectedBannerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  changeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#333333',
    borderRadius: 8,
  },
  changeBtnText: {
    color: '#3B82F6',
    fontSize: 13,
    fontWeight: '600',
  },
  setHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  setColNo: {
    width: 34,
    color: '#999999',
    fontSize: 12,
    textAlign: 'center',
  },
  setColInput: {
    flex: 1,
    color: '#999999',
    fontSize: 12,
    textAlign: 'center',
  },
  setInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  setNumberBadge: {
    width: 34,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#222222',
    alignItems: 'center',
    justifyContent: 'center',
  },
  setNumberText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  setInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#222222',
    color: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#333333',
  },
  removeSetBtn: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3B82F6',
    borderStyle: 'dashed',
    marginTop: 4,
  },
  addSetBtnText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#4ADE80',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 10,
  },
  saveButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
});