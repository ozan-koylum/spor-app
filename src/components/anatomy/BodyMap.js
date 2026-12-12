// src/components/anatomy/BodyMap.js
import React, { memo, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import {
  buildMusclesData,
  getGroupOutline,
  IMAGE_HEIGHT,
  IMAGE_WIDTH,
  VIEWBOX_SIZE,
} from './musclesData';

const BODY_IMAGES = {
  male: {
    front: require('./onYuz2.png'),
    back: require('./arkaYuz.png'),
  },
  female: {
    front: require('./kadinOn.png'),
    back: require('./kadinArka.png'),
  },
};

// Seçilen kas grubu için profesyonel parlama ve tekil dış anahat renkleri
const SELECTED_FILL = 'rgba(231, 76, 60, 0.30)';
const SELECTED_OUTER_GLOW = 'rgba(255, 59, 48, 0.45)';
const SELECTED_OUTLINE_COLOR = '#FFFFFF';

// fill="none" dokunmayı kaçırabildiği için görünmez şeffaf dokunma dolgusu
const TRANSPARENT_HITBOX_FILL = 'rgba(0, 0, 0, 0.01)';

/**
 * Görünmez dokunma bölgesi (23 alt kasın her biri arka planda doğru DB kimliğiyle yakalanır).
 * Görsel çizim yapmaz; böylece iç içe geçen gereksiz çizgiler oluşmaz.
 */
const MuscleHitbox = memo(function MuscleHitbox({ muscle, onSelect }) {
  return (
    <Path
      d={muscle.d}
      fill={TRANSPARENT_HITBOX_FILL}
      stroke={TRANSPARENT_HITBOX_FILL}
      strokeWidth={10}
      onPress={() => onSelect && onSelect(muscle)}
    />
  );
});

/**
 * @param {Object} props
 * @param {'front' | 'back'} [props.view='front'] - Gösterilecek vücut yönü
 * @param {'male' | 'female'} [props.gender='male'] - Gösterilecek model cinsiyeti
 * @param {string | null | undefined} props.selectedGroup - Seçili Türkçe ana kas grubu (ör. 'Göğüs', 'Kalça', 'Bacak', 'Baldır')
 * @param {(muscle: import('./musclesData').MuscleItem) => void} props.onSelect - Kas seçildiğinde çağrılır
 * @param {{ front: Array<any>, back: Array<any> }} [props.muscles] - Supabase ile birleştirilmiş canlı kas listesi
 * @param {number} [props.maxHeight] - Opsiyonel maksimum yükseklik
 */
function BodyMap({
  view = 'front',
  gender = 'male',
  selectedGroup,
  onSelect,
  muscles,
  maxHeight,
}) {
  const { height: windowHeight } = useWindowDimensions();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const genderKey = gender === 'female' ? 'female' : 'male';
  const viewKey = view === 'back' ? 'back' : 'front';

  useEffect(() => {
    fadeAnim.setValue(0.35);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [viewKey, genderKey, fadeAnim]);

  const fallbackMusclesMap = useMemo(
    () => buildMusclesData([], genderKey),
    [genderKey]
  );

  const activeMusclesMap = muscles || fallbackMusclesMap;
  const currentMuscles = useMemo(
    () => activeMusclesMap[viewKey] || activeMusclesMap.front,
    [activeMusclesMap, viewKey]
  );

  const activeBodyImage = BODY_IMAGES[genderKey][viewKey];

  // Seçilen cinsiyet, görünüm ve kas grubuna ait tekil, temiz dış anahat (iç çizgi yok)
  const selectedOutlinePath = useMemo(
    () => getGroupOutline(genderKey, viewKey, selectedGroup),
    [genderKey, viewKey, selectedGroup]
  );

  // Farklı ekran boyutlarına uyumlu en-boy oranı hesabı
  const displayHeight = useMemo(() => {
    const calculated = Math.min(Math.max(windowHeight * 0.56, 360), 540);
    return Math.round(maxHeight ? Math.min(calculated, maxHeight) : calculated);
  }, [windowHeight, maxHeight]);

  const canvasWidth = Math.round(displayHeight * (IMAGE_WIDTH / IMAGE_HEIGHT));

  // Bir kas seçiliyse arka plan görselini hafifçe kısarak seçili kası öne çıkar
  const bodyImageOpacity = selectedOutlinePath ? 0.58 : 0.94;

  return (
    <View style={[styles.viewport, { height: displayHeight }]}>
      <Animated.View
        style={[
          styles.canvas,
          {
            width: canvasWidth,
            height: displayHeight,
            opacity: fadeAnim,
          },
        ]}
      >
        {/* 1. KATMAN: Yüksek Çözünürlüklü Erkek / Kadın ve Ön / Arka Vücut PNG Görseli */}
        <Image
          source={activeBodyImage}
          style={{
            width: canvasWidth,
            height: displayHeight,
            opacity: bodyImageOpacity,
          }}
          resizeMode="stretch"
        />

        {/* 2. KATMAN: Tekil Dış Anahat Vurgusu + Görünmez 23 Alt Kas Dokunma Katmanı */}
        <Svg
          width={canvasWidth}
          height={displayHeight}
          viewBox={VIEWBOX_SIZE}
          style={StyleSheet.absoluteFill}
        >
          {/* Seçili Kas Grubunun TEKİL, Pürüzsüz Dış Anahattı (İç içe geçen çizgi olmadan) */}
          {selectedOutlinePath && (
            <G pointerEvents="none">
              {/* Dış yumuşak kırmızı parlama halesi */}
              <Path
                d={selectedOutlinePath}
                fill={SELECTED_FILL}
                stroke={SELECTED_OUTER_GLOW}
                strokeWidth={6}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Kas grubunu tam çevreleyen keskin beyaz dış anahat */}
              <Path
                d={selectedOutlinePath}
                fill="none"
                stroke={SELECTED_OUTLINE_COLOR}
                strokeWidth={2.2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </G>
          )}

          {/* 23 Alt Kas İçin Görünmez Dokunma Alanları (Hitbox) */}
          <G>
            {currentMuscles.map((muscle) => (
              <MuscleHitbox
                key={`${genderKey}-${viewKey}-${muscle.id}`}
                muscle={muscle}
                onSelect={onSelect}
              />
            ))}
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
}

export default memo(BodyMap);

const styles = StyleSheet.create({
  viewport: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  canvas: {
    position: 'relative',
  },
});
