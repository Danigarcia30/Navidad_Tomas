import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

const BASE_WIDTH = 280;
const BASE_HEIGHT = 320;
const BULB_STAGGER_MS = 150;

// 16 luces ubicadas estrictamente dentro del follaje verde del árbol (4 niveles)
const BULBS = [
  // Nivel 1 (base) - toque 1 (25%)
  { id: 'b1', cx: 78, cy: 238, level: 1 },
  { id: 'b2', cx: 109, cy: 230, level: 1 },
  { id: 'b3', cx: 140, cy: 237, level: 1 },
  { id: 'b4', cx: 171, cy: 229, level: 1 },
  { id: 'b5', cx: 198, cy: 238, level: 1 },

  // Nivel 2 - toque 2 (50%)
  { id: 'b6', cx: 92, cy: 194, level: 2 },
  { id: 'b7', cx: 124, cy: 186, level: 2 },
  { id: 'b8', cx: 156, cy: 194, level: 2 },
  { id: 'b9', cx: 184, cy: 188, level: 2 },

  // Nivel 3 - toque 3 (75%)
  { id: 'b10', cx: 106, cy: 150, level: 3 },
  { id: 'b11', cx: 132, cy: 142, level: 3 },
  { id: 'b12', cx: 156, cy: 150, level: 3 },
  { id: 'b13', cx: 172, cy: 142, level: 3 },

  // Nivel 4 (cima) - toque 4 (100%)
  { id: 'b14', cx: 122, cy: 108, level: 4 },
  { id: 'b15', cx: 156, cy: 106, level: 4 },
  { id: 'b16', cx: 140, cy: 84, level: 4 },
];

export default function ChristmasTree({ level, onPress, width = 250 }) {
  const height = Math.round((width * BASE_HEIGHT) / BASE_WIDTH);
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const targetLitCount = BULBS.filter((bulb) => bulb.level <= level).length;
  const [litCount, setLitCount] = useState(targetLitCount);
  const [prevLevel, setPrevLevel] = useState(level);

  if (level !== prevLevel) {
    setPrevLevel(level);
    if (level === 0) {
      setLitCount(0);
    }
  }

  useEffect(() => {
    if (level === 0 || litCount >= targetLitCount) {
      return;
    }

    const delay = litCount === 0 ? 0 : BULB_STAGGER_MS;
    const timer = setTimeout(() => {
      setLitCount((prev) => Math.min(prev + 1, targetLitCount));
    }, delay);

    return () => clearTimeout(timer);
  }, [level, litCount, targetLitCount]);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.94,
        duration: 85,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();

    if (onPress) {
      onPress();
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel="Árbol de Navidad, toca para encender las luces"
      style={styles.wrapper}
    >
      <Animated.View
        style={{
          width,
          height,
          transform: [{ scale: scaleAnim }],
        }}
      >
        <Svg width={width} height={height} viewBox="0 0 280 320">
          <Defs>
            {/* Sombra suave debajo del árbol */}
            <RadialGradient id="groundShadow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#3B0806" stopOpacity="0.62" />
              <Stop offset="70%" stopColor="#3B0806" stopOpacity="0.25" />
              <Stop offset="100%" stopColor="#3B0806" stopOpacity="0" />
            </RadialGradient>

            {/* Tronco */}
            <LinearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#864A21" />
              <Stop offset="50%" stopColor="#A8602D" />
              <Stop offset="100%" stopColor="#8F4F24" />
            </LinearGradient>

            {/* Halo cálido para luces encendidas */}
            <RadialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <Stop offset="34%" stopColor="#FFF59D" stopOpacity="0.95" />
              <Stop offset="68%" stopColor="#FFD54F" stopOpacity="0.45" />
              <Stop offset="100%" stopColor="#FFB300" stopOpacity="0" />
            </RadialGradient>

            {/* Halo de la estrella superior */}
            <RadialGradient id="starGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFF59D" stopOpacity="0.95" />
              <Stop offset="55%" stopColor="#FFD54F" stopOpacity="0.45" />
              <Stop offset="100%" stopColor="#FFD54F" stopOpacity="0" />
            </RadialGradient>
          </Defs>

          {/* Sombra elíptica en la base */}
          <Ellipse cx="140" cy="296" rx="112" ry="18" fill="url(#groundShadow)" />

          {/* Tronco redondeado */}
          <Rect
            x="119"
            y="246"
            width="42"
            height="48"
            rx="10"
            fill="url(#trunkGrad)"
          />
          <Rect
            x="119"
            y="246"
            width="42"
            height="14"
            fill="#5C3012"
            opacity="0.35"
          />

          {/* Nivel 1 (inferior) */}
          <Polygon points="140,168 38,254 140,254" fill="#1D8323" />
          <Polygon points="140,168 242,254 140,254" fill="#2CB12F" />
          <Polygon
            points="68,205 212,205 204,213 76,213"
            fill="#0F4D13"
            opacity="0.22"
          />

          {/* Nivel 2 */}
          <Polygon points="140,126 54,207 140,207" fill="#208D26" />
          <Polygon points="140,126 226,207 140,207" fill="#32BC34" />
          <Polygon
            points="84,161 196,161 188,169 92,169"
            fill="#0F4D13"
            opacity="0.22"
          />

          {/* Nivel 3 */}
          <Polygon points="140,86 72,163 140,163" fill="#239629" />
          <Polygon points="140,86 208,163 140,163" fill="#37C439" />
          <Polygon
            points="100,119 180,119 173,127 107,127"
            fill="#0F4D13"
            opacity="0.22"
          />

          {/* Nivel 4 (copa) */}
          <Polygon points="140,46 92,121 140,121" fill="#26A02D" />
          <Polygon points="140,46 188,121 140,121" fill="#3CCD3E" />

          {/* Brillo detrás de la estrella */}
          {level > 0 && (
            <Circle
              cx="140"
              cy="34"
              r={level === 4 ? 36 : 24}
              fill="url(#starGlow)"
              opacity={level === 4 ? 0.95 : 0.45}
            />
          )}

          {/* Estrella dorada superior */}
          <Path
            d="M140 12 L146.2 25.2 L160.8 27 L150 37 L152.9 51.4 L140 44.2 L127.1 51.4 L130 37 L119.2 27 L133.8 25.2 Z"
            fill="#FFD42A"
            stroke="#FFF176"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Todas las luces (apagadas y encendidas) en el mismo SVG del árbol */}
          {BULBS.map((bulb, index) => {
            const isLit = index < litCount;
            if (!isLit) {
              return (
                <Circle
                  key={bulb.id}
                  cx={bulb.cx}
                  cy={bulb.cy}
                  r="7.5"
                  fill="#145A18"
                  opacity="0.9"
                />
              );
            }

            return (
              <G key={bulb.id}>
                <Circle
                  cx={bulb.cx}
                  cy={bulb.cy}
                  r="19"
                  fill="url(#bulbGlow)"
                />
                <Circle cx={bulb.cx} cy={bulb.cy} r="6.5" fill="#FFFDE7" />
              </G>
            );
          })}
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
