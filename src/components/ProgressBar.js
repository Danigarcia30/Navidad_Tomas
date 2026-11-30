import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

export default function ProgressBar({ progress }) {
  const [widthAnim] = useState(() => new Animated.Value(progress));

  useEffect(() => {
    Animated.spring(widthAnim, {
      toValue: progress,
      friction: 8,
      tension: 65,
      useNativeDriver: false,
    }).start();
  }, [progress, widthAnim]);

  const animatedWidth = widthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fillWrapper, { width: animatedWidth }]}>
        <LinearGradient
          colors={['#FF2424', '#FF681E', '#FFAE2E']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.fillGradient}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    maxWidth: 300,
    height: 22,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 224, 214, 0.34)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  fillWrapper: {
    height: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  fillGradient: {
    flex: 1,
    borderRadius: 999,
  },
});
