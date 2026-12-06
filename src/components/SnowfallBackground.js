import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

const FLAKES = [
  { x: 0.05, size: 16, duration: 8200, initialProgress: 0.08, sway: 14, type: 'star', maxOpacity: 0.9 },
  { x: 0.11, size: 6, duration: 7000, initialProgress: 0.52, sway: -10, type: 'dot', maxOpacity: 0.78 },
  { x: 0.17, size: 13, duration: 9200, initialProgress: 0.25, sway: 15, type: 'star', maxOpacity: 0.82 },
  { x: 0.24, size: 7, duration: 7400, initialProgress: 0.74, sway: -9, type: 'dot', maxOpacity: 0.75 },
  { x: 0.31, size: 14, duration: 9800, initialProgress: 0.41, sway: 12, type: 'star', maxOpacity: 0.75 },
  { x: 0.38, size: 6, duration: 7200, initialProgress: 0.15, sway: -12, type: 'dot', maxOpacity: 0.7 },
  { x: 0.45, size: 15, duration: 8600, initialProgress: 0.63, sway: 10, type: 'star', maxOpacity: 0.72 },
  { x: 0.53, size: 6, duration: 6900, initialProgress: 0.33, sway: -13, type: 'dot', maxOpacity: 0.75 },
  { x: 0.60, size: 13, duration: 9400, initialProgress: 0.84, sway: 14, type: 'star', maxOpacity: 0.8 },
  { x: 0.67, size: 7, duration: 7600, initialProgress: 0.19, sway: -10, type: 'dot', maxOpacity: 0.82 },
  { x: 0.74, size: 17, duration: 8400, initialProgress: 0.48, sway: 13, type: 'star', maxOpacity: 0.92 },
  { x: 0.81, size: 14, duration: 7900, initialProgress: 0.71, sway: -14, type: 'star', maxOpacity: 0.85 },
  { x: 0.88, size: 6, duration: 7100, initialProgress: 0.11, sway: 11, type: 'dot', maxOpacity: 0.78 },
  { x: 0.94, size: 15, duration: 8900, initialProgress: 0.57, sway: -12, type: 'star', maxOpacity: 0.88 },
  { x: 0.09, size: 7, duration: 7500, initialProgress: 0.88, sway: 9, type: 'dot', maxOpacity: 0.75 },
  { x: 0.21, size: 15, duration: 8700, initialProgress: 0.66, sway: -13, type: 'star', maxOpacity: 0.85 },
  { x: 0.42, size: 7, duration: 7300, initialProgress: 0.92, sway: 11, type: 'dot', maxOpacity: 0.7 },
  { x: 0.57, size: 16, duration: 9100, initialProgress: 0.04, sway: -11, type: 'star', maxOpacity: 0.8 },
  { x: 0.71, size: 6, duration: 6800, initialProgress: 0.37, sway: 10, type: 'dot', maxOpacity: 0.78 },
  { x: 0.85, size: 7, duration: 8000, initialProgress: 0.29, sway: -9, type: 'dot', maxOpacity: 0.8 },
  { x: 0.14, size: 12, duration: 8500, initialProgress: 0.45, sway: 11, type: 'star', maxOpacity: 0.82 },
  { x: 0.91, size: 11, duration: 7800, initialProgress: 0.79, sway: -11, type: 'star', maxOpacity: 0.8 },
];

function SnowflakeIcon({ size }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Line
        x1="12"
        y1="2"
        x2="12"
        y2="22"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Line
        x1="3.3"
        y1="7"
        x2="20.7"
        y2="17"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Line
        x1="20.7"
        y1="7"
        x2="3.3"
        y2="17"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function SnowDot({ size }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 10 10">
      <Circle cx="5" cy="5" r="4.3" fill="#FFFFFF" />
    </Svg>
  );
}

export default function SnowfallBackground() {
  const { width, height } = useWindowDimensions();
  const [anims] = useState(() =>
    FLAKES.map((flake) => new Animated.Value(flake.initialProgress))
  );

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const cleanups = FLAKES.map((flake, idx) => {
      const anim = anims[idx];
      let stopped = false;
      let currentAnim = null;

      const startFullLoop = () => {
        if (stopped) {
          return;
        }
        anim.setValue(0);
        currentAnim = Animated.loop(
          Animated.timing(anim, {
            toValue: 1,
            duration: flake.duration,
            easing: Easing.linear,
            useNativeDriver,
          })
        );
        currentAnim.start();
      };

      anim.setValue(flake.initialProgress);
      const remainingDuration = Math.max(
        100,
        Math.round(flake.duration * (1 - flake.initialProgress))
      );
      currentAnim = Animated.timing(anim, {
        toValue: 1,
        duration: remainingDuration,
        easing: Easing.linear,
        useNativeDriver,
      });
      currentAnim.start(({ finished }) => {
        if (finished && !stopped) {
          startFullLoop();
        }
      });

      return () => {
        stopped = true;
        if (currentAnim) {
          currentAnim.stop();
        }
      };
    });

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [anims]);

  return (
    <View style={styles.container} pointerEvents="none">
      {FLAKES.map((flake, idx) => {
        const progress = anims[idx];

        const translateY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [-flake.size - 12, height + flake.size],
        });

        const translateX = progress.interpolate({
          inputRange: [0, 0.25, 0.5, 0.75, 1],
          outputRange: [0, flake.sway, 0, -flake.sway * 0.75, flake.sway * 0.4],
        });

        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', flake.sway > 0 ? '240deg' : '-240deg'],
        });

        const opacity = progress.interpolate({
          inputRange: [0, 0.06, 0.85, 1],
          outputRange: [0, flake.maxOpacity, flake.maxOpacity * 0.85, 0],
        });

        return (
          <Animated.View
            key={idx}
            style={[
              styles.flake,
              {
                left: Math.round(flake.x * width),
                top: 0,
                width: flake.size,
                height: flake.size,
                opacity,
                transform: [{ translateY }, { translateX }, { rotate }],
              },
            ]}
          >
            {flake.type === 'star' ? (
              <SnowflakeIcon size={flake.size} />
            ) : (
              <SnowDot size={flake.size} />
            )}
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  flake: {
    position: 'absolute',
  },
});
