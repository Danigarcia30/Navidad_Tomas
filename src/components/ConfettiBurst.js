import { useEffect, useMemo, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const CONFETTI_COLORS = [
  '#FFD42A',
  '#FF4D6D',
  '#38BDF8',
  '#4ADE80',
  '#FB923C',
  '#F472B6',
  '#FFF8DC',
  '#A78BFA',
];

const PIECE_COUNT = 54;

function buildPieces() {
  const pieces = [];
  for (let i = 0; i < PIECE_COUNT; i++) {
    const fromLeft = i % 2 === 0;
    const wave = i >= PIECE_COUNT / 2 ? 1 : 0;
    // Ángulo hacia afuera desde ambos costados del árbol
    const spreadX = (fromLeft ? -1 : 1) * (45 + ((i * 29) % 145));
    const liftY = -(60 + ((i * 23) % 130));
    const fallY = 140 + ((i * 37) % 180);
    const spinTurns = (fromLeft ? -1 : 1) * (2 + (i % 4));
    const isCircle = i % 4 === 0;
    const width = isCircle ? 7 : 7 + (i % 6);
    const height = isCircle ? 7 : 4 + (i % 4);

    pieces.push({
      id: i,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      startX: SCREEN_WIDTH * (fromLeft ? 0.38 : 0.62),
      startY: SCREEN_HEIGHT * 0.44 + ((i * 11) % 36) - 18,
      spreadX,
      liftY,
      fallY,
      spinTurns,
      width,
      height,
      isCircle,
      delay: wave * 420 + (i % 7) * 45,
      duration: 1550 + (i % 5) * 180,
    });
  }
  return pieces;
}

export default function ConfettiBurst({ active }) {
  const pieces = useMemo(() => buildPieces(), []);
  const [anims] = useState(() => pieces.map(() => new Animated.Value(0)));

  useEffect(() => {
    if (!active) {
      anims.forEach((a) => a.setValue(0));
      return;
    }

    const animations = pieces.map((piece, idx) => {
      anims[idx].setValue(0);
      return Animated.sequence([
        Animated.delay(piece.delay),
        Animated.timing(anims[idx], {
          toValue: 1,
          duration: piece.duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);
    });

    const parallel = Animated.parallel(animations);
    parallel.start();

    return () => parallel.stop();
  }, [active, anims, pieces]);

  if (!active) {
    return null;
  }

  return (
    <View style={styles.overlay} pointerEvents="none">
      {pieces.map((piece, idx) => {
        const progress = anims[idx];

        const translateX = progress.interpolate({
          inputRange: [0, 0.35, 1],
          outputRange: [0, piece.spreadX * 0.78, piece.spreadX * 1.15],
        });

        const translateY = progress.interpolate({
          inputRange: [0, 0.28, 1],
          outputRange: [0, piece.liftY, piece.fallY],
        });

        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${piece.spinTurns * 360}deg`],
        });

        const opacity = progress.interpolate({
          inputRange: [0, 0.08, 0.75, 1],
          outputRange: [0, 1, 1, 0],
        });

        const scale = progress.interpolate({
          inputRange: [0, 0.12, 0.85, 1],
          outputRange: [0.3, 1.1, 1, 0.7],
        });

        return (
          <Animated.View
            key={piece.id}
            style={[
              styles.piece,
              {
                left: piece.startX,
                top: piece.startY,
                width: piece.width,
                height: piece.height,
                borderRadius: piece.isCircle ? 99 : 2,
                backgroundColor: piece.color,
                opacity,
                transform: [
                  { translateX },
                  { translateY },
                  { rotate },
                  { scale },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
  piece: {
    position: 'absolute',
  },
});
