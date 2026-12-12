import Ionicons from '@expo/vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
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
import { tumKaslariGetir } from '../services/contracts';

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

export default function AntrenmanScreen({ navigation }) {
  const isFocused = useIsFocused();

  const [searchText, setSearchText] = useState('');
  const [gender, setGender] = useState(
    /** @type {'male' | 'female'} */ ('male')
  );
  const [bodyView, setBodyView] = useState(
    /** @type {'front' | 'back'} */ ('front')
  );

  // Supabase `kaslar` tablosundan çekilen canlı kas verileri
  const [dbMuscles, setDbMuscles] = useState(
    /** @type {import('../services/contracts').KasKaydi[]} */ ([])
  );
  const [musclesLoading, setMusclesLoading] = useState(true);

  // Son seçilen kas bilgisi ({ id, name, group, dbGroup, view })
  const [selectedMuscle, setSelectedMuscle] = useState(
    /** @type {import('../components/anatomy/musclesData').MuscleItem | null} */ (
      null
    )
  );

  // Hızlı çift tıklamada iki kez MuscleReels açılmasını önleyen kısa geçiş kilidi
  const isNavigatingRef = useRef(false);
  /** @type {import('react').MutableRefObject<ReturnType<typeof setTimeout> | null>} */
  const navUnlockTimerRef = useRef(null);

  // Ekran odağı değiştiğinde (Reels'ten geri dönüldüğünde) kilidi derhal serbest bırak
  useEffect(() => {
    isNavigatingRef.current = false;
    if (navUnlockTimerRef.current) {
      clearTimeout(navUnlockTimerRef.current);
      navUnlockTimerRef.current = null;
    }
  }, [isFocused]);

  useEffect(() => {
    return () => {
      if (navUnlockTimerRef.current) {
        clearTimeout(navUnlockTimerRef.current);
      }
    };
  }, []);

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

  // Supabase kas verilerini seçili cinsiyetin SVG anatomi geometrisiyle birleştir
  const musclesMap = useMemo(
    () => buildMusclesData(dbMuscles, gender),
    [dbMuscles, gender]
  );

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

  // Seçilen kas için doğrudan tam ekran MuscleReels akışına yönlendir
  const openMuscleReels = useCallback(
    (muscle) => {
      if (!muscle || isNavigatingRef.current) {
        return;
      }

      isNavigatingRef.current = true;
      if (navUnlockTimerRef.current) {
        clearTimeout(navUnlockTimerRef.current);
      }
      navUnlockTimerRef.current = setTimeout(() => {
        isNavigatingRef.current = false;
        navUnlockTimerRef.current = null;
      }, 450);

      const payload = {
        muscleId: muscle.id,
        muscleName: muscle.name,
        muscleGroup: muscle.group,
        dbGroup: muscle.dbGroup,
      };

      const parentNavigation = navigation?.getParent?.();
      if (parentNavigation?.navigate) {
        parentNavigation.navigate('MuscleReels', payload);
      } else {
        navigation?.navigate?.('MuscleReels', payload);
      }
    },
    [navigation]
  );

  const handleSelectMuscle = useCallback(
    (muscle) => {
      setSelectedMuscle(muscle);
      openMuscleReels(muscle);
    },
    [openMuscleReels]
  );

  const handleSelectSearchResult = useCallback(
    (item) => {
      Keyboard.dismiss();
      setSearchText('');
      setSelectedMuscle(item.sampleMuscle);

      // Seçilen kas grubu mevcut görünümde yoksa otomatik olarak ilgili yüze çevir
      if (!item.views.includes(bodyView)) {
        setBodyView(item.preferredView);
      }

      openMuscleReels(item.sampleMuscle);
    },
    [bodyView, openMuscleReels]
  );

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
          gender={gender}
          selectedGroup={selectedMuscle?.group}
          muscles={musclesMap}
          onSelect={handleSelectMuscle}
        />
      </View>

      {/* Alt Durum / İpucu Çubuğu ("Egzersizleri Gör" ara butonu kaldırıldı) */}
      <View style={styles.bottomBar}>
        {selectedMuscle ? (
          <>
            <View style={styles.selectionInfo}>
              <Text style={styles.selectionLabel}>Son Seçilen Kas</Text>
              <Text style={styles.selectionValue}>{selectedMuscle.group}</Text>
              <Text style={styles.helperSubtext}>
                Tekrar izlemek için kasa dokunun
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Seçimi temizle"
              onPress={() => setSelectedMuscle(null)}
              style={({ pressed }) => [
                styles.clearSelectionButton,
                pressed && styles.clearSelectionButtonPressed,
              ]}
            >
              <Ionicons name="close" size={20} color="#CCCCCC" />
            </Pressable>
          </>
        ) : (
          <View style={styles.promptRow}>
            <View style={styles.promptIconBadge}>
              <Ionicons name="play" size={14} color="#FF0000" />
            </View>
            <Text style={styles.promptText}>
              Reels videoları için haritadan bir kasa dokunun
            </Text>
          </View>
        )}
      </View>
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
    fontSize: 11,
    marginBottom: 1,
  },
  selectionValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  helperSubtext: {
    color: '#888888',
    fontSize: 12,
    marginTop: 2,
  },
  clearSelectionButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#262626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearSelectionButtonPressed: {
    opacity: 0.8,
  },
  promptRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  promptIconBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 0, 0, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 0, 0, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptText: {
    flex: 1,
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '500',
  },
});
