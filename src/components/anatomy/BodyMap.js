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
  bodySilhouettePath,
  GROUP_OUTLINES,
  headPath,
  IMAGE_HEIGHT,
  IMAGE_WIDTH,
  musclesData as defaultMusclesData,
  VIEWBOX_SIZE,
} from './musclesData';

const frontBodyImage = require('./onYuz2.png');

// Arka görünüm (SVG silüet) renkleri
const DARK_BODY_SILHOUETTE_COLOR = '#181B22';
const DARK_HEAD_SILHOUETTE_COLOR = '#262B36';
const DARK_GROUP_BASE_FILL = '#2E3442';

// Seçilen kas grubu için profesyonel parlama ve tekil dış anahat renkleri
const SELECTED_FILL_FRONT = 'rgba(231, 76, 60, 0.30)';
const SELECTED_FILL_BACK = 'rgba(231, 76, 60, 0.78)';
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
 * @param {string | null | undefined} props.selectedGroup - Seçili Türkçe ana kas grubu (ör. 'Göğüs', 'Bacak', 'Baldır')
 * @param {(muscle: import('./musclesData').MuscleItem) => void} props.onSelect - Kas seçildiğinde çağrılır
 * @param {{ front: Array<any>, back: Array<any> }} [props.muscles] - Supabase ile birleştirilmiş canlı kas listesi
 * @param {number} [props.maxHeight] - Opsiyonel maksimum yükseklik
 */
function BodyMap({
  view = 'front',
  selectedGroup,
  onSelect,
  muscles,
  maxHeight,
}) {
  const { height: windowHeight } = useWindowDimensions();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fadeAnim.setValue(0.35);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [view, fadeAnim]);

  const activeMusclesMap = muscles || defaultMusclesData;
  const currentMuscles = useMemo(
    () => activeMusclesMap[view] || activeMusclesMap.front,
    [activeMusclesMap, view]
  );

  const isFront = view === 'front';

  // Seçilen kas grubuna ait tekil, temiz dış anahat (iç çizgi yok)
  const selectedOutlinePath = useMemo(() => {
    if (!selectedGroup) return null;
    const viewOutlines = GROUP_OUTLINES[view];
    return viewOutlines ? viewOutlines[selectedGroup] || null : null;
  }, [view, selectedGroup]);

  // Arka görünümdeki tüm ana kas gruplarının taban şekilleri (seçilmemişken temiz görünüm)
  const backBaseGroups = useMemo(() => {
    if (isFront) return [];
    return Object.entries(GROUP_OUTLINES.back);
  }, [isFront]);

  // Farklı ekran boyutlarına uyumlu en-boy oranı hesabı
  const displayHeight = useMemo(() => {
    const calculated = Math.min(Math.max(windowHeight * 0.56, 360), 540);
    return Math.round(maxHeight ? Math.min(calculated, maxHeight) : calculated);
  }, [windowHeight, maxHeight]);

  const canvasWidth = Math.round(displayHeight * (IMAGE_WIDTH / IMAGE_HEIGHT));

  // Bir kas seçiliyse arka plan görselini hafifçe kısarak seçili kası öne çıkar
  const frontImageOpacity = selectedOutlinePath ? 0.58 : 0.94;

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
        {/* 1. KATMAN: Ön Yüz Yüksek Çözünürlüklü PNG Görseli (Seçilmemişken hiçbir çizgi/maske kirliliği yok) */}
        {isFront && (
          <Image
            source={frontBodyImage}
            style={{
              width: canvasWidth,
              height: displayHeight,
              opacity: frontImageOpacity,
            }}
            resizeMode="stretch"
          />
        )}

        {/* 2. KATMAN: Tekil Dış Anahat Vurgusu + Görünmez 23 Alt Kas Dokunma Katmanı */}
        <Svg
          width={canvasWidth}
          height={displayHeight}
          viewBox={VIEWBOX_SIZE}
          style={StyleSheet.absoluteFill}
        >
          {/* Arka görünüm taban silüeti ve temiz grup dolguları */}
          {!isFront && (
            <G>
              <Path
                d={bodySilhouettePath}
                fill={DARK_BODY_SILHOUETTE_COLOR}
                stroke="#2C3240"
                strokeWidth={1.6}
              />
              <Path d={headPath} fill={DARK_HEAD_SILHOUETTE_COLOR} />
              {backBaseGroups.map(([groupName, d]) => (
                <Path
                  key={`back-base-${groupName}`}
                  d={d}
                  fill={DARK_GROUP_BASE_FILL}
                  stroke="#12141A"
                  strokeWidth={1.4}
                  strokeLinejoin="round"
                />
              ))}
            </G>
          )}

          {/* Seçili Kas Grubunun TEKİL, Pürüzsüz Dış Anahattı (İç içe geçen çizgi olmadan) */}
          {selectedOutlinePath && (
            <G pointerEvents="none">
              {/* Dış yumuşak kırmızı parlama halesi */}
              <Path
                d={selectedOutlinePath}
                fill={isFront ? SELECTED_FILL_FRONT : SELECTED_FILL_BACK}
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
                key={`${view}-${muscle.id}`}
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
