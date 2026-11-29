import { Animated, Pressable, StyleSheet, useAnimatedValue } from 'react-native';

export default function AnimatedIconButton({ accessibilityLabel, accessibilityHint, onPress, children }) {
  const pressProgress = useAnimatedValue(0);

  function animatePress(toValue) {
    Animated.timing(pressProgress, {
      toValue,
      duration: 120,
      useNativeDriver: false,
    }).start();
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      onPressIn={() => animatePress(1)}
      onPressOut={() => animatePress(0)}
    >
      <Animated.View
        style={[
          styles.button,
          {
            backgroundColor: pressProgress.interpolate({
              inputRange: [0, 1],
              outputRange: ['#222222', '#333333'],
            }),
            transform: [{
              scale: pressProgress.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0.95],
              }),
            }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
