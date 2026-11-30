import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

const FLAKES = [
  { x: 0.05, size: 15, duration: 5200, delay: 0, sway: 12, type: 'star', maxOpacity: 0.9 },
  { x: 0.12, size: 5, duration: 4300, delay: 900, sway: -10, type: 'dot', maxOpacity: 0.75 },
  { x: 0.19, size: 11, duration: 5900, delay: 2100, sway: 14, type: 'star', maxOpacity: 0.8 },
  { x: 0.27, size: 6, duration: 4600, delay: 400, sway: -8, type: 'dot', maxOpacity: 0.7 },
  { x: 0.35, size: 10, duration: 6300, delay: 3200, sway: 10, type: 'star', maxOpacity: 0.65 },
  { x: 0.43, size: 5, duration: 4800, delay: 1500, sway: -11, type: 'dot', maxOpacity: 0.6 },
  { x: 0.52, size: 12, duration: 5600, delay: 2700, sway: 9, type: 'star', maxOpacity: 0.65 },
  { x: 0.61, size: 5, duration: 4400, delay: 650, sway: -12, type: 'dot', maxOpacity: 0.7 },
  { x: 0.69, size: 11, duration: 6100, delay: 1900, sway: 13, type: 'star', maxOpacity: 0.75 },
  { x: 0.77, size: 6, duration: 4700, delay: 3400, sway: -9, type: 'dot', maxOpacity: 0.8 },
  { x: 0.84, size: 16, duration: 5400, delay: 1100, sway: 12, type: 'star', maxOpacity: 0.92 },
  { x: 0.92, size: 12, duration: 4900, delay: 2500, sway: -14, type: 'star', maxOpacity: 0.85 },
  { x: 0.09, size: 6, duration: 5100, delay: 2800, sway: 9, type: 'dot', maxOpacity: 0.75 },
  { x: 0.23, size: 13, duration: 5700, delay: 1300, sway: -12, type: 'star', maxOpacity: 0.85 },
  { x: 0.74, size: 14, duration: 5300, delay: 300, sway: 11, type: 'star', maxOpacity: 0.88 },
  { x: 0.89, size: 5, duration: 4200, delay: 1700, sway: -10, type: 'dot', maxOpacity: 0.75 },
  { x: 0.48, size: 6, duration: 5000, delay: 3900, sway: 10, type: 'dot', maxOpacity: 0.65 },
  { x: 0.95, size: 10, duration: 6000, delay: 750, sway: -8, type: 'star', maxOpacity: 0.8 },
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
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <Line
        x1="3.3"
        y1="7"
        x2="20.7"
        y2="17"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <Line
        x1="20.7"
        y1="7"
        x2="3.3"
        y2="17"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function SnowDot({ size }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 10 10">
      <Circle cx="5" cy="5" r="4.2" fill="#FFFFFF" />
    </Svg>
  );
}

export default function SnowflakesHeader() {
  const { width, height } = useWindowDimensions();
  const [anims] = useState(() => FLAKES.map(() => new Animated.Value(0)));

  // Limitado a la parte superior (encabezado) para no tapar ni opacar el calendario
  const snowBandHeight = Math.min(270, Math.round(height * 0.31));

  useEffect(() => {
    const loops = FLAKES.map((flake, idx) => {
      const anim = anims[idx];
      anim.setValue(0);

      const loop = Animated.sequence([
        Animated.delay(flake.delay),
        Animated.loop(
          Animated.timing(anim, {
            toValue: 1,
            duration: flake.duration,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
      ]);
      loop.start();
      return loop;
    });

    return () => {
      loops.forEach((l) => l.stop());
    };
  }, [anims]);

  return (
    <View
      style={[styles.container, { height: snowBandHeight }]}
      pointerEvents="none"
    >
      {FLAKES.map((flake, idx) => {
        const progress = anims[idx];

        const translateY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [-flake.size - 8, snowBandHeight],
        });

        const translateX = progress.interpolate({
          inputRange: [0, 0.25, 0.5, 0.75, 1],
          outputRange: [0, flake.sway, 0, -flake.sway * 0.7, flake.sway * 0.4],
        });

        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', flake.sway > 0 ? '180deg' : '-180deg'],
        });

        // Aparece suave arriba y se desvanece por completo antes de tocar el calendario
        const opacity = progress.interpolate({
          inputRange: [0, 0.12, 0.68, 0.92, 1],
          outputRange: [0, flake.maxOpacity, flake.maxOpacity * 0.85, 0.15, 0],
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
                transform: [
                  { translateY },
                  { translateX },
                  { rotate },
                ],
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  flake: {
    position: 'absolute',
  },
});
