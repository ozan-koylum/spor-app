import Ionicons from '@expo/vector-icons/Ionicons';
import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  Alert,
  Linking,
} from 'react-native';


const EXERCISE_YOUTUBE_IDS = new Map([

// Boyun
  ['neck curl harness', 'W5wVynZhKoQ'],
  ['harness lateral neck flexion', 'mphW7FCQatM'],
  ['neck curl plate', 'U0sH-DhMIjw'],
  ['neck rotation', 'TWE4jZXtFcY'],

// Göğüs
  ['incline chest press machine', 'ycJk61Olw1Q'],
  ['pecdeck fly', 'YG5RHe7xdmw'],
  ['smith machine incline bench press', 'aUlH2SxNPPA'],
  ['incline bench press', 'BjGLs6KGWUc'],
  ['dumbbell incline chest press', 'DnV3R4vp3K0'],
  ['close grip bench press', 'LJeqLAmJLfs'],
  ['weighted dips', 'UZ_kEpmACZ4'],
  ['decline chest press machine', '_DsWm45BCqg'],
  ['larsen press', 'jsEVuisSh24'],
  ['chest press machine', 'P8Hx90LdGH4'],
  ['double pause bench press', 'O4o5wJbpZqI'],

// Karın
  ['barbell ab rollout', 'bgVyZhY1Qp0'],
  ['dragon fly situps', 'sCCNn7D3Jg4'],
  ['ab rollout', 'PK4n7qJpOhM'],
  ['ghd sit up', '1pbZ8mX2D1U'],
  ['feet elevated side plank', 'KQPMS63C_qs'],
  ['cable side bend', 'GIDwdm_xz9I'],
  ['squat position pallof hold', 'eGd1-3kkgTU'],
  ['cable high to low chop', 'oe-1PHcREwY'],

  // Omuz
  ['arnold press', 'jeJttN2EWCo'],
  ['smith machine overhead press', '_A_833vEtls'],
  ['cable front raise', 'vtH93qBItdk'],
  ['machine overhead press', '-8-mP7NoV94'],
  ['cable lateral raise', 'Z5FA9aq3L6A'],
  ['chest supported dumbbell lateral raise', '_YFPt-aqjIA'],
  ['machine lateral raise', 'AydmHFgOn6U'],
  ['dumbbell lateral raise', 'XPPfnSEATJA'],
  ['reverse fly machine', 'BsAavJgCqZU'],
  ['single arm cable reverse', '-fNkBAm7YyM'],
  ['chest supported dumbbell reverse fly', 'JWcFGlSM1e8'],
  ['dumbbell reverse fly', 'PpTFvRTYfpw'],

  // Biceps
  ['cable face away curl', 'bgjok1aL7Nk'],
  ['preacher curl machine', 'g7hiWfUH6i8'],
  ['single arm dumbbell preacher curl', 'CkOp9ZTjid8'],
  ['dumbbell incline curl', 'HhHHBj3qTJ4'],
  ['alternating dumbbell curl', 'o2Tma5Cek48'],

  // Triceps
  ['single arm cable overhead extension', 'w3iAESGWK6M'],
  ['single arm supinated pushdown', 'js-QpydUk80'],
  ['cable overhead extension', 'j6wrmhfUE_8'],
  ['dumbbell skull crusher', 'cxr4FOnCFm8'],
  ['ez bar skull crusher', 'eluOhtYkm-0'],
  ['triceps pushdown', 'Io5jKW08UlQ'],

  // Ön Kol
  ['wrist extension', '-06PlhD_aXE'],
  ['barbell hold', '5SGElpFU6MQ'],
  ['plate hold', 'jFTV3DQf3HE'],
  ['wrist curl', '3VLTzIrnb5g'],

  // Bacak
  ['tempo squat', 'mmb618X9Ieg'],
  ['hack squat', 'ZuVfT__ePcU'],
  ['leg extension', '4ZDm5EbiFI8'],
  ['pause back squat', 'awOK70LVF-g'],
  ['hip thruster', 'aweBS7K71l8'],
  ['barbell glute bridge', '7ioCNPJa6pg'],
  ['machine glute kickback', '0ezIRbkqzoI'],
  ['barbell good morning', 'iKVL3cJAKu8'],
  ['barbell stiff leg deadlift', '7wOKuiq9tnc'],
  ['seated leg curl', 'G5iP_YcDQdE'],
  ['mountain climbers', 'De3Gl-nC7IQ'],
  ['toes to bar', 'UmWDstJQz9Y'],
  ['alternating v-ups', 'dFVjNxRREKk'],
  ['pause low bar squat', 'nknf16JJTZo'],
  ['machine seated hip adduction', '6xN2lZXVqq4'],
  ['pause sumo deadlift', 'AAjbDc-SWcY'],

  // Baldır
  ['smith machine calf raise', 'U98OKzcHbhk'],
  ['leg press machine calf raise', 'OMUvfMZOcSA'],
  ['single leg dumbbell calf raise', 'QVmvkT5tByg'],
  ['single leg calf raise', 'qPd73snQfUs'],

  // Trapez
  ['smith machine shrug', '8ppOGwvaFko'],
  ['rack hold', 'Fw3Tc7ysmBg'],
  ['cable shrug', 'ui1M6Il4FT0'],
  ['cheat row', 'tv-kguzaWjA'],
  ['chest supported t bar row', 'lbeY11qtE-0'],
  ['chest supported wide grip row', 'vaWX1VF_3tw'],
  ['wide grip barbell row', 'qpEAny-K-A8'],
  ['chest supported elbowing row', 'RSbv8SnWEFw'],

  // Sırt
  ['cable external rotation', 'N9NbDDSE4yQ'],
  ['prone external rotation', '0PGiyOjQhtU'],
  ['seated cable face pull', '4UhV4cCkugM'],
  ['single arm machine row', 'XKctRJRN5LQ'],
  ['weighted pull up', 'EGxz6M0ABKY'],
  ['lat pulldown wide grip', '7JnP8dFbS14'],
  ['weighted chin up', 'ktTWlfShrP8'],
  ['pause deadlift', 'Dj2Mc1fzntU'],
  ['conventional deadlift', 'pWybO8rWuLI'],


]);

/**
 * @typedef {import('../../services/contracts').ReelsHareketKaydi} ReelsHareketKaydi
 */

/** @type {NonNullable<import('expo-video').VideoViewProps['fullscreenOptions']>} */
const FULLSCREEN_OPTIONS = { enable: false };

/**
 * Zorluk seviyesine göre koyu tema rozet renklerini döndürür.
 * @param {string} seviye
 */
function getLevelBadgeColors(seviye) {
  if (seviye === 'Başlangıç') {
    return {
      backgroundColor: 'rgba(34, 197, 94, 0.2)',
      borderColor: 'rgba(74, 222, 128, 0.38)',
      textColor: '#4ADE80',
    };
  }

  if (seviye === 'İleri') {
    return {
      backgroundColor: 'rgba(239, 68, 68, 0.22)',
      borderColor: 'rgba(248, 113, 113, 0.42)',
      textColor: '#F87171',
    };
  }

  return {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderColor: 'rgba(251, 191, 36, 0.38)',
    textColor: '#FBBF24',
  };
}

/**
 * Etkilenen alt kasları okunabilir tek satır metne dönüştürür.
 * @param {ReelsHareketKaydi} item
 */
function formatAffectedMuscles(item) {
  if (Array.isArray(item.etkilenen_kaslar) && item.etkilenen_kaslar.length > 0) {
    return item.etkilenen_kaslar
      .map((altKas) => `${altKas.kas_adi} (%${altKas.etki_seviyesi})`)
      .join(' • ');
  }

  if (item.birincil_alt_kas) {
    return `${item.birincil_alt_kas} (%${item.etki_seviyesi})`;
  }

  return item.kas_grubu;
}

/**
 * Yalnızca aktif veya komşu (`Math.abs(index - activeIndex) <= 1`) sayfalarda mount edilen
 * gerçek `expo-video` oynatıcı bileşeni. Böylece çok hareketli kas gruplarında (ör. Bacak: 17)
 * donanım `MediaCodec` decoder sızıntısı kesin olarak önlenir.
 */
function ActiveReelPlayer({
  videoUrl,
  isActive,
  isScreenFocused,
  isAppActive,
  isMuted,
  onRetry,
}) {
  const [isPaused, setIsPaused] = useState(false);
  const wasActiveRef = useRef(isActive);

  const source = useMemo(
    () =>
      Platform.OS === 'web'
        ? videoUrl
        : { uri: videoUrl, useCaching: true },
    [videoUrl]
  );

  // NOT: expo-video@58.0.14 Android VideoPlayer.kt yapıcısı setVideoChangeFrameRateStrategy
  // çağrısını main thread yerine JSI (mqt_v_js) thread'inde çalıştırdığı için 3. argüman olarak
  // playerBuilderOptions / videoChangeFrameRateStrategy kesinlikle geçilmemelidir.
  const player = useVideoPlayer(source, (instance) => {
    instance.loop = true;
    instance.muted = isMuted;
  });

  const statusEvent = useEvent(player, 'statusChange', {
    status: player.status,
  });
  const playingEvent = useEvent(player, 'playingChange', {
    isPlaying: player.playing,
  });

  const status = statusEvent?.status ?? player.status;
  const isPlaying = playingEvent?.isPlaying ?? player.playing;
  const hasError = status === 'error' || Boolean(statusEvent?.error);
  const isBuffering = status === 'loading' && !isPlaying && !hasError;

  // Ses açma/kapama durumunu player ile senkron tut
  useEffect(() => {
    try {
      player.muted = isMuted;
    } catch {
      // Hızlı unmount geçişlerinde güvenli koruma
    }
  }, [player, isMuted]);

  // Sayfa aktif hale geldiğinde manuel duraklatmayı sıfırla ve videoyu baştan başlat
  useEffect(() => {
    if (isActive && !wasActiveRef.current) {
      setIsPaused(false);
      try {
        player.currentTime = 0;
      } catch {
        // Kaynak henüz hazır değilse yoksay
      }
    } else if (!isActive && wasActiveRef.current) {
      setIsPaused(false);
      try {
        player.pause();
        player.currentTime = 0;
      } catch {
        // Unmount geçişinde yoksay
      }
    }

    wasActiveRef.current = isActive;
  }, [isActive, player]);

  const shouldPlay =
    isActive && isScreenFocused && isAppActive && !isPaused && !hasError;

  // Oynat / duraklat yaşam döngüsü kontrolü
  useEffect(() => {
    try {
      if (shouldPlay) {
        if (!player.playing) {
          player.play();
        }
      } else {
        player.pause();
      }
    } catch {
      // Hızlı kaydırma / unmount sırasında güvenli koruma
    }
  }, [player, shouldPlay, status]);

  // Unmount anında ses/oynatım kalıntısını anında durdur
  useEffect(() => {
    return () => {
      try {
        player.pause();
      } catch {
        // SharedObject zaten serbest bırakıldıysa yoksay
      }
    };
  }, [player]);

  const handleTogglePause = useCallback(() => {
    if (hasError) {
      return;
    }
    setIsPaused((prev) => !prev);
  }, [hasError]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        surfaceType="textureView"
        nativeControls={false}
        controllerAutoShow={false}
        fullscreenOptions={FULLSCREEN_OPTIONS}
        allowsPictureInPicture={false}
        playsInline
      />

      {/* Video sahnesine dokunarak manuel oynat / duraklat */}
      {!hasError && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPaused ? 'Videoyu oynat' : 'Videoyu duraklat'}
          onPress={handleTogglePause}
          style={StyleSheet.absoluteFill}
        />
      )}

      {/* Yükleniyor (Buffering) Göstergesi */}
      {isBuffering && !isPaused && (
        <View pointerEvents="none" style={styles.centerOverlay}>
          <View style={styles.spinnerBadge}>
            <ActivityIndicator size="large" color="#FF0000" />
          </View>
        </View>
      )}

      {/* Kullanıcı Tarafından Duraklatıldı İkonu */}
      {isPaused && !hasError && (
        <View pointerEvents="none" style={styles.centerOverlay}>
          <View style={styles.pausedBadge}>
            <Ionicons
              name="play"
              size={34}
              color="#FFFFFF"
              style={styles.playIconOffset}
            />
          </View>
        </View>
      )}

      {/* Video Yükleme / Oynatma Hatası Katmanı */}
      {hasError && (
        <View style={styles.errorOverlay}>
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={38} color="#FF4D4D" />
            <Text style={styles.errorTitle}>Video yüklenemedi</Text>
            <Text style={styles.errorSubtitle}>
              Bağlantınızı kontrol edip tekrar deneyebilirsiniz.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Videoyu tekrar dene"
              onPress={onRetry}
              style={({ pressed }) => [
                styles.retryButton,
                pressed && styles.retryButtonPressed,
              ]}
            >
              <Ionicons name="refresh" size={16} color="#FFFFFF" />
              <Text style={styles.retryButtonText}>Tekrar Dene</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

/**
 * Tam ekran dikey Reels akışındaki tek bir egzersiz sayfası.
 *
 * @param {Object} props
 * @param {ReelsHareketKaydi} props.item
 * @param {number} props.index
 * @param {number} props.totalCount
 * @param {number} props.height
 * @param {boolean} props.isActive
 * @param {boolean} props.shouldMountPlayer
 * @param {boolean} props.isScreenFocused
 * @param {boolean} props.isAppActive
 * @param {boolean} props.isMuted
 * @param {number} [props.bottomInset=0]
 */
function ReelVideoItem({
  item,
  index,
  totalCount,
  height,
  isActive,
  shouldMountPlayer,
  isScreenFocused,
  isAppActive,
  isMuted,
  bottomInset = 0,
}) {
  const [retryKey, setRetryKey] = useState(0);

  const handleRetry = useCallback(() => {
    setRetryKey((prev) => prev + 1);
  }, []);

  const hasVideoUrl =
    typeof item?.video_url === 'string' && item.video_url.trim().length > 0;

  const clampedImpact = Math.max(
    0,
    Math.min(100, Number(item?.etki_seviyesi) || 0)
  );
  const isPrimary = Boolean(item?.birincil_mi);
  const impactAccentColor = isPrimary ? '#FF0000' : '#F59E0B';
  const levelColors = getLevelBadgeColors(item?.seviye);
  const affectedMusclesText = useMemo(() => formatAffectedMuscles(item), [item]);
  const safeBottomPadding = Math.max(bottomInset, 18);

const exerciseKey = item?.hareket_adi?.trim().toLowerCase();
const youtubeId = EXERCISE_YOUTUBE_IDS.get(exerciseKey);

async function handleOpenYoutube() {
  if (!youtubeId) return;

  try {
    await Linking.openURL(`https://www.youtube.com/watch?v=${youtubeId}`);
  } catch {
    Alert.alert('Video açılamadı', 'Bağlantını kontrol edip tekrar dene.');
  }
}

  return (
    <View style={[styles.page, { height }]}>
      {/* Video Oynatıcı veya Hafif Bellek Korumalı Placeholder */}
      {!hasVideoUrl ? (
        <View style={styles.errorOverlay}>
          <View style={styles.errorCard}>
            <Ionicons name="videocam-off-outline" size={38} color="#FF4D4D" />
            <Text style={styles.errorTitle}>Video yüklenemedi</Text>
            <Text style={styles.errorSubtitle}>
              Bu egzersiz için geçerli bir video bağlantısı bulunamadı.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Videoyu tekrar dene"
              onPress={handleRetry}
              style={({ pressed }) => [
                styles.retryButton,
                pressed && styles.retryButtonPressed,
              ]}
            >
              <Ionicons name="refresh" size={16} color="#FFFFFF" />
              <Text style={styles.retryButtonText}>Tekrar Dene</Text>
            </Pressable>
          </View>
        </View>
      ) : shouldMountPlayer ? (
        <ActiveReelPlayer
          key={`player-${item.hareket_adi}-${retryKey}`}
          videoUrl={item.video_url}
          isActive={isActive}
          isScreenFocused={isScreenFocused}
          isAppActive={isAppActive}
          isMuted={isMuted}
          onRetry={handleRetry}
        />
      ) : (
        <View pointerEvents="none" style={styles.placeholderStage}>
          <Ionicons
            name="play-circle-outline"
            size={48}
            color="rgba(255, 255, 255, 0.16)"
          />
        </View>
      )}

      {/* Alt Reels Bilgi Katmanı */}
      <View
        pointerEvents="box-none"
        style={[styles.bottomOverlayWrapper, { paddingBottom: safeBottomPadding }]}
      >
        <View pointerEvents="box-none" style={styles.metadataCard}>
          {/* Sıralama & Etki Seviyesi Rozet Satırı */}
          <View style={styles.impactHeaderRow}>
            <View style={styles.rankPill}>
              <Text style={styles.rankPillText}>#{index + 1}</Text>
            </View>

            <View
              style={[
                styles.impactPill,
                isPrimary ? styles.impactPillPrimary : styles.impactPillSecondary,
              ]}
            >
              <Ionicons
                name={isPrimary ? 'flame' : 'flash-outline'}
                size={13}
                color={isPrimary ? '#FF4D4D' : '#FBBF24'}
              />
              <Text
                style={[
                  styles.impactPillText,
                  { color: isPrimary ? '#FF6B6B' : '#FBBF24' },
                ]}
              >
                %{clampedImpact} Etki •{' '}
                {isPrimary ? 'Birincil Hedef' : 'Yardımcı Etki'}
              </Text>
            </View>
          </View>

          {/* Görsel Etki İlerleme Çubuğu (0..100%) */}
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${clampedImpact}%`,
                  backgroundColor: impactAccentColor,
                },
              ]}
            />
          </View>

          {/* Hareket Başlığı */}
          <Text numberOfLines={2} style={styles.exerciseTitle}>
            {item.hareket_adi}
          </Text>
{youtubeId ? (
  <Pressable onPress={handleOpenYoutube} accessibilityRole="button">
    <Text style={{ color: '#fff', fontWeight: '600', paddingVertical: 8 }}>
      YouTube’da izle
    </Text>
  </Pressable>
) : null}
          {/* Zorluk Seviyesi + Kas Grubu Etiketleri */}
          <View style={styles.tagsRow}>
            <View
              style={[
                styles.levelBadge,
                {
                  backgroundColor: levelColors.backgroundColor,
                  borderColor: levelColors.borderColor,
                },
              ]}
            >
              <Text
                style={[styles.levelBadgeText, { color: levelColors.textColor }]}
              >
                {item.seviye || 'Orta'}
              </Text>
            </View>

            <View style={styles.groupChip}>
              <Ionicons name="barbell-outline" size={13} color="#D1D5DB" />
              <Text style={styles.groupChipText}>{item.kas_grubu}</Text>
            </View>
          </View>

          {/* Etkilenen Alt Kaslar */}
          <Text numberOfLines={2} style={styles.subMusclesText}>
            {affectedMusclesText}
          </Text>

          {/* İlk Sayfa Kaydırma İpucu */}
          {index === 0 && totalCount > 1 && (
            <View style={styles.swipeHintRow}>
              <Ionicons name="chevron-up" size={14} color="#9CA3AF" />
              <Text style={styles.swipeHintText}>
                Sıradaki hareket için yukarı kaydır
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

export default memo(ReelVideoItem);

const styles = StyleSheet.create({
  page: {
    width: '100%',
    backgroundColor: '#000000',
    position: 'relative',
    overflow: 'hidden',
  },
  placeholderStage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pausedBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconOffset: {
    marginLeft: 4,
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#080808',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  errorCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#141414',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#262626',
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 8,
  },
  errorTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginTop: 2,
  },
  errorSubtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  retryButton: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FF0000',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  retryButtonPressed: {
    opacity: 0.84,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  bottomOverlayWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
  },
  metadataCard: {
    backgroundColor: 'rgba(12, 12, 12, 0.78)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 8,
  },
  impactHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  rankPill: {
    backgroundColor: '#FF0000',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
  },
  rankPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  impactPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  impactPillPrimary: {
    backgroundColor: 'rgba(255, 0, 0, 0.14)',
    borderColor: 'rgba(255, 77, 77, 0.35)',
  },
  impactPillSecondary: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderColor: 'rgba(251, 191, 36, 0.35)',
  },
  impactPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressTrack: {
    width: '100%',
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  exerciseTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  levelBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  levelBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  groupChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  groupChipText: {
    color: '#E5E7EB',
    fontSize: 12,
    fontWeight: '600',
  },
  subMusclesText: {
    color: '#9CA3AF',
    fontSize: 12,
    lineHeight: 17,
  },
  swipeHintRow: {
    marginTop: 2,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  swipeHintText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
});
