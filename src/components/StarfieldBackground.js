import { useEffect, useState } from 'react';
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

const STARS = [
  { x: 0.06, y: 0.04, size: 12, group: 0, type: 'star' },
  { x: 0.17, y: 0.08, size: 6, group: 1, type: 'dot' },
  { x: 0.29, y: 0.03, size: 10, group: 2, type: 'star' },
  { x: 0.52, y: 0.05, size: 6, group: 0, type: 'dot' },
  { x: 0.72, y: 0.04, size: 11, group: 1, type: 'star' },
  { x: 0.87, y: 0.07, size: 12, group: 2, type: 'star' },
  { x: 0.94, y: 0.03, size: 6, group: 0, type: 'dot' },
  { x: 0.05, y: 0.15, size: 12, group: 1, type: 'star' },
  { x: 0.14, y: 0.12, size: 6, group: 2, type: 'dot' },
  { x: 0.22, y: 0.19, size: 10, group: 0, type: 'star' },
  { x: 0.79, y: 0.14, size: 10, group: 1, type: 'star' },
  { x: 0.91, y: 0.16, size: 6, group: 2, type: 'dot' },
  { x: 0.08, y: 0.27, size: 9, group: 2, type: 'star' },
  { x: 0.18, y: 0.25, size: 6, group: 0, type: 'dot' },
  { x: 0.87, y: 0.25, size: 11, group: 0, type: 'star' },
  { x: 0.95, y: 0.30, size: 6, group: 1, type: 'dot' },
  { x: 0.04, y: 0.38, size: 10, group: 0, type: 'star' },
  { x: 0.14, y: 0.42, size: 6, group: 1, type: 'dot' },
  { x: 0.86, y: 0.39, size: 10, group: 2, type: 'star' },
  { x: 0.93, y: 0.44, size: 11, group: 0, type: 'star' },
  { x: 0.07, y: 0.53, size: 10, group: 1, type: 'star' },
  { x: 0.13, y: 0.58, size: 6, group: 2, type: 'dot' },
  { x: 0.88, y: 0.55, size: 10, group: 1, type: 'star' },
  { x: 0.95, y: 0.61, size: 6, group: 0, type: 'dot' },
  { x: 0.05, y: 0.69, size: 11, group: 2, type: 'star' },
  { x: 0.16, y: 0.73, size: 6, group: 0, type: 'dot' },
  { x: 0.83, y: 0.71, size: 9, group: 0, type: 'star' },
  { x: 0.92, y: 0.76, size: 11, group: 1, type: 'star' },
  { x: 0.08, y: 0.83, size: 9, group: 1, type: 'star' },
  { x: 0.22, y: 0.86, size: 6, group: 2, type: 'dot' },
  { x: 0.35, y: 0.90, size: 10, group: 0, type: 'star' },
  { x: 0.52, y: 0.94, size: 6, group: 1, type: 'dot' },
  { x: 0.67, y: 0.89, size: 10, group: 2, type: 'star' },
  { x: 0.81, y: 0.86, size: 11, group: 0, type: 'star' },
  { x: 0.93, y: 0.90, size: 6, group: 1, type: 'dot' },
  { x: 0.05, y: 0.94, size: 10, group: 2, type: 'star' },
  { x: 0.18, y: 0.96, size: 12, group: 0, type: 'star' },
  { x: 0.42, y: 0.97, size: 9, group: 1, type: 'star' },
  { x: 0.75, y: 0.96, size: 11, group: 2, type: 'star' },
  { x: 0.89, y: 0.95, size: 10, group: 0, type: 'star' },
];

function TinyStar({ size, color = '#FFF0BE' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2L14.9 8.6L22 9.3L16.6 14L18.2 21L12 17.3L5.8 21L7.4 14L2 9.3L9.1 8.6L12 2Z"
        fill={color}
      />
    </Svg>
  );
}

function TinyDot({ size, color = '#FFF6D6' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 10 10">
      <Circle cx="5" cy="5" r="4.2" fill={color} />
    </Svg>
  );
}

export default function StarfieldBackground() {
  const { width, height } = useWindowDimensions();
  const [anim0] = useState(() => new Animated.Value(0.45));
  const [anim1] = useState(() => new Animated.Value(0.95));
  const [anim2] = useState(() => new Animated.Value(0.68));

  useEffect(() => {
    const createTwinkle = (animValue, duration, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(animValue, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(animValue, {
            toValue: 0.3,
            duration,
            useNativeDriver: true,
          }),
        ])
      );

    const loop0 = createTwinkle(anim0, 1700, 0);
    const loop1 = createTwinkle(anim1, 2100, 500);
    const loop2 = createTwinkle(anim2, 1500, 950);

    loop0.start();
    loop1.start();
    loop2.start();

    return () => {
      loop0.stop();
      loop1.stop();
      loop2.stop();
    };
  }, [anim0, anim1, anim2]);

  const groups = [anim0, anim1, anim2];

  return (
    <View style={styles.container} pointerEvents="none">
      {STARS.map((star, index) => (
        <Animated.View
          key={index}
          style={[
            styles.starItem,
            {
              left: Math.round(star.x * width),
              top: Math.round(star.y * height),
              width: star.size,
              height: star.size,
              opacity: groups[star.group],
            },
          ]}
        >
          {star.type === 'star' ? (
            <TinyStar size={star.size} />
          ) : (
            <TinyDot size={star.size} />
          )}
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
  starItem: {
    position: 'absolute',
  },
});
