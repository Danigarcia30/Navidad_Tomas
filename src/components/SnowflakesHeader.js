import { useEffect, useState } from 'react';
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

const SNOWFLAKES = [
  { x: 0.04, y: 0.015, size: 18, group: 0 },
  { x: 0.22, y: 0.025, size: 12, group: 1 },
  { x: 0.78, y: 0.02, size: 13, group: 2 },
  { x: 0.91, y: 0.015, size: 19, group: 0 },
  { x: 0.08, y: 0.085, size: 14, group: 2 },
  { x: 0.87, y: 0.095, size: 15, group: 1 },
  { x: 0.16, y: 0.145, size: 10, group: 0 },
  { x: 0.82, y: 0.155, size: 11, group: 2 },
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

export default function SnowflakesHeader() {
  const { width, height } = useWindowDimensions();
  const [g0] = useState(() => new Animated.Value(0.45));
  const [g1] = useState(() => new Animated.Value(0.95));
  const [g2] = useState(() => new Animated.Value(0.7));

  useEffect(() => {
    const twinkle = (val, duration, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0.3,
            duration,
            useNativeDriver: true,
          }),
        ])
      );

    const l0 = twinkle(g0, 1600, 0);
    const l1 = twinkle(g1, 2000, 450);
    const l2 = twinkle(g2, 1800, 900);

    l0.start();
    l1.start();
    l2.start();

    return () => {
      l0.stop();
      l1.stop();
      l2.stop();
    };
  }, [g0, g1, g2]);

  const groups = [g0, g1, g2];

  return (
    <View style={styles.container} pointerEvents="none">
      {SNOWFLAKES.map((flake, idx) => (
        <Animated.View
          key={idx}
          style={[
            styles.flake,
            {
              left: Math.round(flake.x * width),
              top: Math.round(flake.y * height),
              width: flake.size,
              height: flake.size,
              opacity: groups[flake.group],
            },
          ]}
        >
          <SnowflakeIcon size={flake.size} />
        </Animated.View>
      ))}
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
