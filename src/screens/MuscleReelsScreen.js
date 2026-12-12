import Ionicons from '@expo/vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ReelVideoItem from '../components/reels/ReelVideoItem';
import {
  kasReelsHareketleriniGetir,
  servisHatasiniTemizle,
  sonServisHatasiGetir,
} from '../services/contracts';

/**
 * @typedef {import('../services/contracts').ReelsHareketKaydi} ReelsHareketKaydi
 * @typedef {import('../services/contracts').MuscleReelsRouteParams} MuscleReelsRouteParams
 */

export default function MuscleReelsScreen({ navigation, route }) {
  /** @type {Partial<MuscleReelsRouteParams>} */
  const params = route?.params || {};
  const { muscleId, muscleName, muscleGroup, dbGroup } = params;

  const displayGroup = useMemo(() => {
    if (muscleId === 'Calves' || muscleGroup === 'Baldır') {
      return 'Baldır';
    }
    if (muscleId === 'Glutes' || muscleGroup === 'Kalça') {
      return 'Kalça';
    }
    return muscleGroup || dbGroup || muscleName || 'Kas';
  }, [muscleId, muscleName, muscleGroup, dbGroup]);

  const insets = useSafeAreaInsets();
  const isScreenFocused = useIsFocused();

  const [isAppActive, setIsAppActive] = useState(
    () => AppState.currentState === 'active'
  );
  const [viewportHeight, setViewportHeight] = useState(0);
  const [exercises, setExercises] = useState(
    /** @type {ReelsHareketKaydi[]} */ ([])
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Uygulama arka plana geçtiğinde video oynatımını derhal durdur
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      setIsAppActive(nextState === 'active');
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const loadReels = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;

    setLoading(true);
    setError('');
    setActiveIndex(0);
    servisHatasiniTemizle();

    try {
      const records = await kasReelsHareketleriniGetir({
        muscleId,
        muscleName,
        muscleGroup: displayGroup,
        dbGroup,
      });

      if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
        return;
      }

      const normalizedList = Array.isArray(records) ? records : [];
      const serviceError = sonServisHatasiGetir();

      if (serviceError && normalizedList.length === 0) {
        setError(serviceError);
        setExercises([]);
      } else {
        setExercises(normalizedList);
      }
    } catch {
      if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
        return;
      }
      setError('Videolar yüklenirken beklenmeyen bir hata oluştu.');
      setExercises([]);
    } finally {
      if (isMountedRef.current && currentRequestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [muscleId, muscleName, displayGroup, dbGroup]);

  useEffect(() => {
    loadReels();
  }, [loadReels]);

  const handleGoBack = useCallback(() => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.('MainTabs');
    }
  }, [navigation]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  // App.js kökünde SafeAreaView (top/left/right) aktif olduğundan kapsayıcı yüksekliği
  // mutlaka onLayout ile dinamik ölçülmelidir (Dimensions.get('window').height snap kaymasına yol açar).
  const handleContainerLayout = useCallback((event) => {
    const nextHeight = Math.round(event.nativeEvent.layout.height);
    if (nextHeight > 0) {
      setViewportHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    }
  }, []);

  const viewabilityConfigRef = useRef({
    itemVisiblePercentThreshold: 60,
  });

  const onViewableItemsChangedRef = useRef(({ viewableItems }) => {
    if (!Array.isArray(viewableItems) || viewableItems.length === 0) {
      return;
    }

    const primaryVisible = viewableItems.find(
      (entry) => entry?.isViewable && typeof entry.index === 'number'
    );

    if (primaryVisible && typeof primaryVisible.index === 'number') {
      const nextIndex = primaryVisible.index;
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    }
  });

  // Hızlı kaydırmalarda viewability callback gecikmesine karşı kesin sayfa indeksi yedeği
  const syncActiveIndexFromOffset = useCallback(
    (offsetY) => {
      if (viewportHeight <= 0 || exercises.length === 0) {
        return;
      }
      const computedIndex = Math.max(
        0,
        Math.min(exercises.length - 1, Math.round(offsetY / viewportHeight))
      );
      setActiveIndex((prev) =>
        prev === computedIndex ? prev : computedIndex
      );
    },
    [viewportHeight, exercises.length]
  );

  const handleMomentumScrollEnd = useCallback(
    (event) => {
      syncActiveIndexFromOffset(event.nativeEvent.contentOffset.y);
    },
    [syncActiveIndexFromOffset]
  );

  const keyExtractor = useCallback((item) => item.hareket_adi, []);

  const getItemLayout = useCallback(
    (_, index) => ({
      length: viewportHeight,
      offset: viewportHeight * index,
      index,
    }),
    [viewportHeight]
  );

  const renderItem = useCallback(
    ({ item, index }) => {
      const isActive = index === activeIndex;
      const shouldMountPlayer = Math.abs(index - activeIndex) <= 1;

      return (
        <ReelVideoItem
          item={item}
          index={index}
          totalCount={exercises.length}
          height={viewportHeight}
          isActive={isActive}
          shouldMountPlayer={shouldMountPlayer}
          isScreenFocused={isScreenFocused}
          isAppActive={isAppActive}
          isMuted={isMuted}
          bottomInset={insets.bottom}
        />
      );
    },
    [
      activeIndex,
      exercises.length,
      viewportHeight,
      isScreenFocused,
      isAppActive,
      isMuted,
      insets.bottom,
    ]
  );

  const showFeed = !loading && !error && exercises.length > 0;

  return (
    <View style={styles.container} onLayout={handleContainerLayout}>
      {/* Ana İçerik: Yükleniyor / Hata / Boş Durum / Dikey Reels Akışı */}
      {loading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color="#FF0000" />
          <Text style={styles.stateTitle}>Videolar hazırlanıyor...</Text>
          <Text style={styles.stateSubtitle}>
            {displayGroup} hareketleri etki sırasına göre diziliyor
          </Text>
        </View>
      ) : error ? (
        <View style={styles.stateContainer}>
          <View style={styles.stateCard}>
            <Ionicons name="alert-circle-outline" size={44} color="#FF5555" />
            <Text style={styles.errorText}>{error}</Text>
            <View style={styles.stateActionsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tekrar dene"
                onPress={loadReels}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Ionicons name="refresh" size={16} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Tekrar Dene</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Geri dön"
                onPress={handleGoBack}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.secondaryButtonText}>Geri Dön</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : exercises.length === 0 ? (
        <View style={styles.stateContainer}>
          <View style={styles.stateCard}>
            <Ionicons name="videocam-off-outline" size={44} color="#777777" />
            <Text style={styles.stateTitle}>
              Bu kas grubu için video bulunamadı.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Haritaya dön"
              onPress={handleGoBack}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Ionicons name="arrow-back" size={16} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Haritaya Dön</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        viewportHeight > 0 && (
          <FlatList
            data={exercises}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            getItemLayout={getItemLayout}
            pagingEnabled
            snapToInterval={viewportHeight}
            snapToAlignment="start"
            decelerationRate="fast"
            disableIntervalMomentum
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode="never"
            windowSize={3}
            initialNumToRender={2}
            maxToRenderPerBatch={2}
            removeClippedSubviews={false}
            viewabilityConfig={viewabilityConfigRef.current}
            onViewableItemsChanged={onViewableItemsChangedRef.current}
            onMomentumScrollEnd={handleMomentumScrollEnd}
            extraData={{
              activeIndex,
              viewportHeight,
              isScreenFocused,
              isAppActive,
              isMuted,
              bottomInset: insets.bottom,
            }}
          />
        )
      )}

      {/* Üst Yüzen Kontrol Çubuğu */}
      <View pointerEvents="box-none" style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Geri dön"
          hitSlop={8}
          onPress={handleGoBack}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>

        <View pointerEvents="none" style={styles.titlePill}>
          <Text numberOfLines={1} style={styles.topTitle}>
            {displayGroup} Hareketleri
          </Text>
          {showFeed && (
            <Text numberOfLines={1} style={styles.topSubtitle}>
              Etki sırasına göre • {Math.min(activeIndex + 1, exercises.length)}{' '}
              / {exercises.length}
            </Text>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMuted ? 'Sesi aç' : 'Sesi kapat'}
          hitSlop={8}
          onPress={handleToggleMute}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Ionicons
            name={isMuted ? 'volume-mute' : 'volume-high'}
            size={21}
            color="#FFFFFF"
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  topBar: {
    position: 'absolute',
    top: 10,
    left: 14,
    right: 14,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(18, 18, 18, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titlePill: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 18, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  topSubtitle: {
    color: '#D1D5DB',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  stateContainer: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 10,
  },
  stateCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#141414',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#262626',
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: 'center',
    gap: 12,
  },
  stateTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  stateSubtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  stateActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FF0000',
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#383838',
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  secondaryButtonText: {
    color: '#E5E7EB',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonPressed: {
    opacity: 0.82,
  },
});
