import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import AnimatedIconButton from '../components/AnimatedIconButton';
import BodyMap from '../components/anatomy/BodyMap';
import { buildMusclesData } from '../components/anatomy/musclesData';
import GenderSelector from '../components/GenderSelector';
import {
  grubaGoreHareketleriGetir,
  kasaGoreHareketleriGetir,
  servisHatasiniTemizle,
  sonServisHatasiGetir,
  storageVideoUrlGetir,
  tumKaslariGetir,
} from '../services/fonksiyonlar';

function turkceNormalize(metin) {
  return String(metin || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

function seviyeRozetStili(seviye) {
  if (seviye === 'Başlangıç') {
    return { backgroundColor: 'rgba(34, 197, 94, 0.18)', color: '#4ADE80' };
  }
  if (seviye === 'İleri') {
    return { backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#F87171' };
  }
  return { backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#FBBF24' };
}

export default function AntrenmanScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [gender, setGender] = useState('male');
  const [bodyView, setBodyView] = useState('front');

  // Supabase `kaslar` tablosundan çekilen canlı kas verileri
  const [dbMuscles, setDbMuscles] = useState([]);
  const [musclesLoading, setMusclesLoading] = useState(true);

  // Seçilen kas bilgisi ({ id, name, group, dbGroup, view })
  const [selectedMuscle, setSelectedMuscle] = useState(null);

  // Egzersiz listesi modal state'i (Supabase `hareketler` & `hareket_kas_etkisi` verisi)
  const [exercisesModalVisible, setExercisesModalVisible] = useState(false);
  const [exercises, setExercises] = useState([]);
  const [exercisesLoading, setExercisesLoading] = useState(false);
  const [exercisesError, setExercisesError] = useState('');

  // Uygulama açıldığında 23 kas verisini Supabase `kaslar` tablosundan çek
  useEffect(() => {
    let aktif = true;

    async function kaslariYukle() {
      setMusclesLoading(true);
      try {
        const veriler = await tumKaslariGetir();
        if (aktif && Array.isArray(veriler) && veriler.length > 0) {
          setDbMuscles(veriler);
        }
      } finally {
        if (aktif) {
          setMusclesLoading(false);
        }
      }
    }

    kaslariYukle();

    return () => {
      aktif = false;
    };
  }, []);

  // Supabase kas verilerini SVG anatomi geometrisiyle birleştir
  const musclesMap = useMemo(() => buildMusclesData(dbMuscles), [dbMuscles]);

  // Arama çubuğu için tekil Türkçe ana kas grupları listesi
  const searchableGroups = useMemo(() => {
    const groupMap = new Map();

    const registerView = (viewKey) => {
      musclesMap[viewKey].forEach((muscle) => {
        if (!groupMap.has(muscle.group)) {
          groupMap.set(muscle.group, {
            group: muscle.group,
            dbGroup: muscle.dbGroup,
            views: [viewKey],
            preferredView: viewKey,
            sampleMuscle: muscle,
            keywords: [muscle.group, muscle.dbGroup, muscle.id],
          });
        } else {
          const existing = groupMap.get(muscle.group);
          if (!existing.views.includes(viewKey)) {
            existing.views.push(viewKey);
          }
          if (!existing.keywords.includes(muscle.id)) {
            existing.keywords.push(muscle.id);
          }
        }
      });
    };

    registerView('front');
    registerView('back');

    return Array.from(groupMap.values());
  }, [musclesMap]);

  // Türkçe karakter duyarlı kas grubu arama filtresi
  const filteredGroups = useMemo(() => {
    const temizArama = searchText.trim();
    if (!temizArama) {
      return [];
    }

    const aranan = turkceNormalize(temizArama);
    return searchableGroups.filter((item) =>
      item.keywords.some((kw) => turkceNormalize(kw).includes(aranan))
    );
  }, [searchText, searchableGroups]);

  const handleSelectMuscle = useCallback((muscle) => {
    setSelectedMuscle(muscle);
  }, []);

  const handleSelectSearchResult = useCallback(
    (item) => {
      Keyboard.dismiss();
      setSearchText('');
      setSelectedMuscle(item.sampleMuscle);

      // Seçilen kas grubu mevcut görünümde yoksa otomatik olarak ilgili yüze çevir
      if (!item.views.includes(bodyView)) {
        setBodyView(item.preferredView);
      }
    },
    [bodyView]
  );

  // Seçilen kas grubu için Supabase'ten egzersizleri çek
  const egzersizleriYukle = useCallback(async (muscle) => {
    if (!muscle) return;

    setExercisesLoading(true);
    setExercisesError('');
    servisHatasiniTemizle();

    try {
      let normalizeListe = [];

      if (muscle.id === 'Calves') {
        // Baldır için yalnızca Calves alt kasının egzersizlerini getir
        const satirlar = await kasaGoreHareketleriGetir('Calves');
        normalizeListe = (satirlar || []).map((satir) => ({
          hareket_adi: satir.hareket_adi,
          seviye: satir.hareketler?.seviye || 'Orta',
          video_url: storageVideoUrlGetir(satir.hareketler?.video_url || ''),
          etki_seviyesi: satir.etki_seviyesi || 0,
        }));
      } else {
        // Diğer ana kas grupları için Supabase'ten birincil hareketleri getir
        const kasKayitlari = await grubaGoreHareketleriGetir(muscle.dbGroup);
        const filtrelenmisKaslar =
          muscle.group === 'Bacak'
            ? (kasKayitlari || []).filter((k) => k.kas_adi !== 'Calves')
            : kasKayitlari || [];

        const hareketHaritasi = new Map();

        filtrelenmisKaslar.forEach((kas) => {
          (kas.hareket_kas_etkisi || []).forEach((etki) => {
            const ad = etki.hareket_adi;
            if (!ad) return;

            const mevcut = hareketHaritasi.get(ad);
            const seviyePuan = etki.etki_seviyesi || 0;

            if (!mevcut || seviyePuan > mevcut.etki_seviyesi) {
              hareketHaritasi.set(ad, {
                hareket_adi: ad,
                seviye: etki.hareketler?.seviye || 'Orta',
                video_url: storageVideoUrlGetir(etki.hareketler?.video_url || ''),
                etki_seviyesi: seviyePuan,
              });
            }
          });
        });

        normalizeListe = Array.from(hareketHaritasi.values()).sort(
          (a, b) => b.etki_seviyesi - a.etki_seviyesi
        );
      }

      const servisHatasi = sonServisHatasiGetir();
      if (servisHatasi && normalizeListe.length === 0) {
        setExercisesError(servisHatasi);
      }

      setExercises(normalizeListe);
    } catch {
      setExercisesError('Egzersizler yüklenirken beklenmeyen bir hata oluştu.');
      setExercises([]);
    } finally {
      setExercisesLoading(false);
    }
  }, []);

  // "Egzersizleri Gör" butonu: Videos ekranı ekliyse yönlendir, değilse dahili modalı aç
  const handleOpenExercises = useCallback(() => {
    if (!selectedMuscle) return;

    const currentRoutes = navigation?.getState?.()?.routeNames || [];
    const parentRoutes = navigation?.getParent?.()?.getState?.()?.routeNames || [];

    if (currentRoutes.includes('Videos')) {
      navigation.navigate('Videos', {
        muscleId: selectedMuscle.id,
        muscleName: selectedMuscle.name,
        muscleGroup: selectedMuscle.group,
        dbGroup: selectedMuscle.dbGroup,
      });
      return;
    }

    if (parentRoutes.includes('Videos')) {
      navigation.getParent().navigate('Videos', {
        muscleId: selectedMuscle.id,
        muscleName: selectedMuscle.name,
        muscleGroup: selectedMuscle.group,
        dbGroup: selectedMuscle.dbGroup,
      });
      return;
    }

    setExercisesModalVisible(true);
    egzersizleriYukle(selectedMuscle);
  }, [navigation, selectedMuscle, egzersizleriYukle]);

  return (
    <View style={styles.screen}>
      {/* Üst Arama Çubuğu */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchBar}>
          <TextInput
            accessibilityLabel="Kas ara"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardAppearance="dark"
            onChangeText={setSearchText}
            placeholder="Kas ara... (Göğüs, Omuz, Baldır)"
            placeholderTextColor="#999999"
            returnKeyType="search"
            style={styles.searchInput}
            value={searchText}
          />
          <View pointerEvents="none" style={styles.searchIcon}>
            <Ionicons name="search" size={20} color="#999999" />
          </View>
          {searchText.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Aramayı temizle"
              onPress={() => setSearchText('')}
              style={styles.clearSearchButton}
            >
              <Ionicons name="close-circle" size={20} color="#999999" />
            </Pressable>
          )}
        </View>

        {/* Canlı Kas Grubu Arama Sonuçları */}
        {searchText.trim().length > 0 && (
          <View style={styles.searchDropdown}>
            {filteredGroups.length === 0 ? (
              <Text style={styles.searchEmptyText}>
                Eşleşen kas grubu bulunamadı.
              </Text>
            ) : (
              filteredGroups.map((item) => (
                <Pressable
                  key={item.group}
                  accessibilityRole="button"
                  onPress={() => handleSelectSearchResult(item)}
                  style={({ pressed }) => [
                    styles.searchResultItem,
                    pressed && styles.searchResultItemPressed,
                  ]}
                >
                  <Text style={styles.searchResultText}>{item.group}</Text>
                  <Text style={styles.searchResultSide}>
                    {item.views.length === 2
                      ? 'Ön / Arka'
                      : item.preferredView === 'front'
                        ? 'Ön'
                        : 'Arka'}
                  </Text>
                </Pressable>
              ))
            )}
          </View>
        )}
      </View>

      {/* Anatomi Vücut Haritası Alanı */}
      <View style={styles.bodyStage}>
        {/* Sol Üst: Aktif Yüz Göstergesi */}
        <View style={styles.viewBadge}>
          <Text style={styles.viewBadgeText}>
            {bodyView === 'front' ? 'Ön Vücut' : 'Arka Vücut'}
          </Text>
          {musclesLoading && (
            <ActivityIndicator
              size="small"
              color="#FF0000"
              style={styles.viewBadgeSpinner}
            />
          )}
        </View>

        {/* Sağ Üst: Cinsiyet ve Ön/Arka Geçiş Kontrolleri */}
        <View style={styles.controlsColumn}>
          <GenderSelector value={gender} onChange={setGender} />

          <AnimatedIconButton
            accessibilityLabel={
              bodyView === 'front' ? 'Ön görünüm seçili' : 'Arka görünüm seçili'
            }
            accessibilityHint={
              bodyView === 'front'
                ? 'Arka görünümü seçer'
                : 'Ön görünümü seçer'
            }
            onPress={() =>
              setBodyView((current) => (current === 'front' ? 'back' : 'front'))
            }
          >
            <Ionicons name="swap-horizontal" size={26} color="#FFFFFF" />
          </AnimatedIconButton>
        </View>

        {/* Tıklanabilir BodyMap Bileşeni */}
        <BodyMap
          view={bodyView}
          selectedGroup={selectedMuscle?.group}
          muscles={musclesMap}
          onSelect={handleSelectMuscle}
        />
      </View>

      {/* Alt Bilgi Paneli: Kullanıcı Yalnızca Türkçe Ana Kas Grubunu Görür */}
      <View style={styles.bottomBar}>
        <View style={styles.selectionInfo}>
          <Text style={styles.selectionLabel}>Seçilen Kas</Text>
          <Text style={styles.selectionValue}>
            {selectedMuscle ? selectedMuscle.group : 'Bir kas seçin'}
          </Text>
        </View>

        {selectedMuscle ? (
          <View style={styles.bottomActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Seçimi temizle"
              onPress={() => setSelectedMuscle(null)}
              style={styles.clearSelectionButton}
            >
              <Ionicons name="close" size={20} color="#CCCCCC" />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={handleOpenExercises}
              style={({ pressed }) => [
                styles.exercisesButton,
                pressed && styles.exercisesButtonPressed,
              ]}
            >
              <Text style={styles.exercisesButtonText}>Egzersizleri Gör</Text>
              <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        ) : (
          <Text style={styles.hintText}>Dokunarak seç</Text>
        )}
      </View>

      {/* Supabase'ten Çekilen Kas Egzersizleri Modalı */}
      <Modal
        animationType="slide"
        transparent
        visible={exercisesModalVisible}
        onRequestClose={() => setExercisesModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {selectedMuscle ? `${selectedMuscle.group} Egzersizleri` : 'Egzersizler'}
                </Text>
                <Text style={styles.modalSubtitle}>
                  Supabase veritabanından canlı liste
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Kapat"
                onPress={() => setExercisesModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </Pressable>
            </View>

            {exercisesLoading ? (
              <View style={styles.modalStateContainer}>
                <ActivityIndicator size="large" color="#FF0000" />
                <Text style={styles.modalStateText}>Egzersizler yükleniyor...</Text>
              </View>
            ) : exercisesError ? (
              <View style={styles.modalStateContainer}>
                <Ionicons name="alert-circle-outline" size={40} color="#FF5555" />
                <Text style={styles.modalErrorText}>{exercisesError}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => egzersizleriYukle(selectedMuscle)}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>Tekrar Dene</Text>
                </Pressable>
              </View>
            ) : exercises.length === 0 ? (
              <View style={styles.modalStateContainer}>
                <Ionicons name="barbell-outline" size={40} color="#666666" />
                <Text style={styles.modalStateText}>
                  Bu kas grubu için kayıtlı egzersiz bulunamadı.
                </Text>
              </View>
            ) : (
              <FlatList
                data={exercises}
                keyExtractor={(item) => item.hareket_adi}
                contentContainerStyle={styles.exerciseList}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const rozet = seviyeRozetStili(item.seviye);
                  return (
                    <View style={styles.exerciseRow}>
                      <View style={styles.exerciseInfo}>
                        <Text style={styles.exerciseName}>{item.hareket_adi}</Text>
                        <View style={styles.exerciseMetaRow}>
                          <View
                            style={[
                              styles.levelBadge,
                              { backgroundColor: rozet.backgroundColor },
                            ]}
                          >
                            <Text style={[styles.levelBadgeText, { color: rozet.color }]}>
                              {item.seviye}
                            </Text>
                          </View>
                          {item.etki_seviyesi > 0 && (
                            <Text style={styles.impactText}>
                              Etki: %{item.etki_seviyesi}
                            </Text>
                          )}
                        </View>
                      </View>
                      <Ionicons
                        name="play-circle-outline"
                        size={28}
                        color="#FF0000"
                      />
                    </View>
                  );
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  searchWrapper: {
    zIndex: 20,
  },
  searchBar: {
    marginTop: 12,
    marginHorizontal: 16,
    justifyContent: 'center',
  },
  searchInput: {
    minHeight: 48,
    backgroundColor: '#222222',
    borderRadius: 12,
    color: '#FFFFFF',
    fontSize: 16,
    paddingLeft: 44,
    paddingRight: 40,
    paddingVertical: 12,
  },
  searchIcon: {
    position: 'absolute',
    left: 14,
  },
  clearSearchButton: {
    position: 'absolute',
    right: 12,
    padding: 4,
  },
  searchDropdown: {
    position: 'absolute',
    top: 66,
    left: 16,
    right: 16,
    backgroundColor: '#191919',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333333',
    overflow: 'hidden',
    elevation: 6,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  searchResultItemPressed: {
    backgroundColor: '#2A2A2A',
  },
  searchResultText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  searchResultSide: {
    color: '#999999',
    fontSize: 12,
  },
  searchEmptyText: {
    color: '#999999',
    padding: 14,
    textAlign: 'center',
    fontSize: 14,
  },
  bodyStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  viewBadge: {
    position: 'absolute',
    top: 12,
    left: 16,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#191919',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2E2E2E',
  },
  viewBadgeText: {
    color: '#E5E7EB',
    fontSize: 13,
    fontWeight: '600',
  },
  viewBadgeSpinner: {
    marginLeft: 8,
  },
  controlsColumn: {
    position: 'absolute',
    top: 12,
    right: 16,
    zIndex: 10,
    gap: 8,
    alignItems: 'flex-end',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#141414',
    borderTopWidth: 1,
    borderTopColor: '#262626',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 70,
  },
  selectionInfo: {
    flex: 1,
    paddingRight: 12,
  },
  selectionLabel: {
    color: '#999999',
    fontSize: 12,
    marginBottom: 2,
  },
  selectionValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  hintText: {
    color: '#777777',
    fontSize: 13,
  },
  bottomActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearSelectionButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#262626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exercisesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FF0000',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  exercisesButtonPressed: {
    opacity: 0.85,
  },
  exercisesButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#141414',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: '#2A2A2A',
    maxHeight: '75%',
    minHeight: 280,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  modalSubtitle: {
    color: '#888888',
    fontSize: 12,
    marginTop: 2,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#242424',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  modalStateText: {
    color: '#AAAAAA',
    fontSize: 14,
    textAlign: 'center',
  },
  modalErrorText: {
    color: '#FF6666',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  retryButton: {
    backgroundColor: '#FF0000',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginTop: 4,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  exerciseList: {
    gap: 10,
    paddingBottom: 8,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#2C2C2C',
  },
  exerciseInfo: {
    flex: 1,
    paddingRight: 12,
  },
  exerciseName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  exerciseMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  levelBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  levelBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  impactText: {
    color: '#9CA3AF',
    fontSize: 12,
  },
});
