import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

function GiftBoxSvg({ size, muted = false }) {
  const boxMain = muted ? '#6E5A5A' : '#DC1E24';
  const boxSide = muted ? '#5C4B4B' : '#B5141A';
  const lidTop = muted ? '#7A6464' : '#EE2B31';
  const lidShade = muted ? '#524242' : '#9B0F14';
  const ribbon = muted ? '#564747' : '#FACC15';
  const ribbonShade = muted ? '#463A3A' : '#EAB308';
  const bowLight = muted ? '#695757' : '#FDE047';

  return (
    <Svg width={size} height={size} viewBox="0 0 80 80">
      {/* Lazo superior (moño dorado o gris) */}
      <Path
        d="M40 24 C32 10, 18 12, 22 22 C24 27, 34 27, 40 26 Z"
        fill={bowLight}
        stroke={ribbonShade}
        strokeWidth="1.2"
      />
      <Path
        d="M40 24 C48 10, 62 12, 58 22 C56 27, 46 27, 40 26 Z"
        fill={ribbon}
        stroke={ribbonShade}
        strokeWidth="1.2"
      />
      <Circle cx="40" cy="24" r="4.5" fill={bowLight} />

      {/* Cuerpo inferior de la caja */}
      <Rect x="14" y="34" width="52" height="36" rx="4" fill={boxMain} />
      <Rect x="40" y="34" width="26" height="36" rx="4" fill={boxSide} opacity="0.45" />

      {/* Cinta vertical en el cuerpo */}
      <Rect x="34.5" y="34" width="11" height="36" fill={ribbon} />
      <Rect x="40" y="34" width="5.5" height="36" fill={ribbonShade} opacity="0.35" />

      {/* Sombra debajo de la tapa */}
      <Rect x="14" y="34" width="52" height="5" fill={lidShade} opacity="0.45" />

      {/* Tapa de la caja */}
      <Rect x="10" y="23" width="60" height="13" rx="3.5" fill={lidTop} />
      <Rect x="34.5" y="23" width="11" height="13" fill={bowLight} />
    </Svg>
  );
}

function PadlockSvg({ size, open = false }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="goldBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFF08A" />
          <Stop offset="45%" stopColor="#FACC15" />
          <Stop offset="100%" stopColor="#CA8A04" />
        </LinearGradient>
        <LinearGradient id="metalArc" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#E5E7EB" />
          <Stop offset="50%" stopColor="#FFFFFF" />
          <Stop offset="100%" stopColor="#9CA3AF" />
        </LinearGradient>
      </Defs>

      {/* Arco metálico superior (se levanta y gira al abrirse) */}
      <G
        transform={
          open
            ? 'translate(4, -7) rotate(24 44 26)'
            : 'translate(0, 0)'
        }
      >
        <Path
          d="M21 29 V19 C21 12.2 25.8 7.5 32 7.5 C38.2 7.5 43 12.2 43 19 V29"
          fill="none"
          stroke="url(#metalArc)"
          strokeWidth="6.2"
          strokeLinecap="round"
        />
      </G>

      {/* Cuerpo dorado del candado */}
      <Rect
        x="14"
        y="27"
        width="36"
        height="29"
        rx="7.5"
        fill="url(#goldBody)"
        stroke="#B45309"
        strokeWidth="1.2"
      />

      {/* Brillo superior izquierdo */}
      <Rect
        x="18"
        y="31"
        width="10"
        height="19"
        rx="4"
        fill="#FFFFFF"
        opacity="0.28"
      />

      {/* Cerradura sutil */}
      <Circle cx="32" cy="40" r="3.1" fill="#92400E" opacity="0.78" />
      <Rect
        x="30.5"
        y="41.5"
        width="3"
        height="6.5"
        rx="1.2"
        fill="#92400E"
        opacity="0.78"
      />
    </Svg>
  );
}

const SPARKLES = [
  { dx: -22, dy: -22, color: '#FFF08A' },
  { dx: 24, dy: -20, color: '#FFFFFF' },
  { dx: -25, dy: 6, color: '#FACC15' },
  { dx: 26, dy: 8, color: '#FDE047' },
  { dx: 0, dy: -28, color: '#FFFFFF' },
  { dx: 0, dy: 24, color: '#FACC15' },
];

export default function CalendarDayCard({
  day,
  isDateReached,
  isUnlocked,
  onUnlock,
  onOpenGift,
  onLockedPress,
  cardSize,
}) {
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [shackleOpen, setShackleOpen] = useState(false);

  const [shakeX] = useState(() => new Animated.Value(0));
  const [lockScale] = useState(() => new Animated.Value(1));
  const [lockOpacity] = useState(() => new Animated.Value(isUnlocked ? 0 : 1));
  const [lockShiftY] = useState(() => new Animated.Value(0));
  const [lockRotate] = useState(() => new Animated.Value(0));

  const [giftScale] = useState(() => new Animated.Value(isUnlocked ? 1 : 0.72));
  const [giftOpacity] = useState(() => new Animated.Value(isUnlocked ? 1 : 0));
  const [giftJumpY] = useState(() => new Animated.Value(0));
  const [giftRotate] = useState(() => new Animated.Value(0));
  const [sparkleProgress] = useState(() => new Animated.Value(0));
  const [readyPulse] = useState(() => new Animated.Value(1));

  // Sincroniza valores animados si cambia el estado desbloqueado (ej. al reiniciar vista prueba)
  useEffect(() => {
    if (isUnlocked) {
      lockOpacity.setValue(0);
      giftOpacity.setValue(1);
      giftScale.setValue(1);
      giftJumpY.setValue(0);
      giftRotate.setValue(0);
    } else if (!isUnlocking) {
      lockOpacity.setValue(1);
      lockScale.setValue(1);
      lockShiftY.setValue(0);
      lockRotate.setValue(0);
      giftOpacity.setValue(0);
      giftScale.setValue(0.72);
      giftJumpY.setValue(0);
      giftRotate.setValue(0);
    }
  }, [
    isUnlocked,
    isUnlocking,
    lockOpacity,
    lockScale,
    lockShiftY,
    lockRotate,
    giftOpacity,
    giftScale,
    giftJumpY,
    giftRotate,
  ]);

  // Pulso suave para indicar qué candado ya se puede abrir hoy
  useEffect(() => {
    if (!isDateReached || isUnlocked || isUnlocking) {
      readyPulse.setValue(1);
      return;
    }

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(readyPulse, {
          toValue: 1.07,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(readyPulse, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [isDateReached, isUnlocked, isUnlocking, readyPulse]);

  // Cada 3 segundos: el regalito da un saltito, rota rápido de lado a lado y vuelve a su lugar
  useEffect(() => {
    if (!isUnlocked || isUnlocking) {
      giftJumpY.setValue(0);
      giftRotate.setValue(0);
      return;
    }

    const giftLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(3000),
        // Pequeña anticipación antes de saltar
        Animated.parallel([
          Animated.timing(giftScale, {
            toValue: 0.92,
            duration: 70,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(giftJumpY, {
            toValue: 2,
            duration: 70,
            useNativeDriver: true,
          }),
        ]),
        // Saltito hacia arriba + sacudida rápida en rotación de lado a lado
        Animated.parallel([
          Animated.sequence([
            Animated.timing(giftJumpY, {
              toValue: -11,
              duration: 130,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.delay(190),
            Animated.spring(giftJumpY, {
              toValue: 0,
              friction: 5,
              tension: 150,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(giftScale, {
              toValue: 1.08,
              duration: 120,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.delay(180),
            Animated.spring(giftScale, {
              toValue: 1,
              friction: 5,
              tension: 140,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.delay(50),
            Animated.timing(giftRotate, { toValue: -1, duration: 55, useNativeDriver: true }),
            Animated.timing(giftRotate, { toValue: 1, duration: 60, useNativeDriver: true }),
            Animated.timing(giftRotate, { toValue: -0.8, duration: 55, useNativeDriver: true }),
            Animated.timing(giftRotate, { toValue: 0.75, duration: 55, useNativeDriver: true }),
            Animated.timing(giftRotate, { toValue: -0.35, duration: 50, useNativeDriver: true }),
            Animated.timing(giftRotate, { toValue: 0, duration: 55, useNativeDriver: true }),
          ]),
        ]),
      ])
    );

    giftLoop.start();
    return () => giftLoop.stop();
  }, [isUnlocked, isUnlocking, giftScale, giftJumpY, giftRotate]);

  const runLockedShake = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
      () => {}
    );
    Animated.sequence([
      Animated.timing(shakeX, { toValue: -7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -5, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 5, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 0, duration: 45, useNativeDriver: true }),
    ]).start();

    if (onLockedPress) {
      onLockedPress(day);
    }
  };

  const runUnlockAnimation = () => {
    if (isUnlocking) {
      return;
    }
    setIsUnlocking(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

    // Paso 1: El candado se agita brevemente
    Animated.sequence([
      Animated.timing(lockRotate, { toValue: -1, duration: 75, useNativeDriver: true }),
      Animated.timing(lockRotate, { toValue: 1, duration: 75, useNativeDriver: true }),
      Animated.timing(lockRotate, { toValue: -0.6, duration: 65, useNativeDriver: true }),
      Animated.timing(lockRotate, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start(() => {
      // Paso 2: Se abre el arco superior del candado
      setShackleOpen(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      sparkleProgress.setValue(0);

      // Paso 3: Candado sube y se desvanece + destellos + aparece el regalo rojo
      Animated.parallel([
        Animated.timing(lockShiftY, {
          toValue: -14,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(lockScale, {
          toValue: 1.25,
          duration: 360,
          useNativeDriver: true,
        }),
        Animated.timing(lockOpacity, {
          toValue: 0,
          duration: 340,
          useNativeDriver: true,
        }),
        Animated.timing(sparkleProgress, {
          toValue: 1,
          duration: 560,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(140),
          Animated.parallel([
            Animated.timing(giftOpacity, {
              toValue: 1,
              duration: 240,
              useNativeDriver: true,
            }),
            Animated.spring(giftScale, {
              toValue: 1,
              friction: 4.5,
              tension: 120,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]).start(() => {
        setShackleOpen(false);
        setIsUnlocking(false);
        if (onUnlock) {
          onUnlock(day);
        }
      });
    });
  };

  const handlePress = () => {
    if (isUnlocked) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      Animated.sequence([
        Animated.timing(giftScale, {
          toValue: 0.9,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.spring(giftScale, {
          toValue: 1,
          friction: 4,
          tension: 130,
          useNativeDriver: true,
        }),
      ]).start();
      if (onOpenGift) {
        onOpenGift(day);
      }
      return;
    }

    if (!isDateReached) {
      runLockedShake();
      return;
    }

    runUnlockAnimation();
  };

  const lockRotateDeg = lockRotate.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-12deg', '0deg', '12deg'],
  });

  const giftRotateDeg = giftRotate.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-14deg', '0deg', '14deg'],
  });

  const giftSize = Math.round(cardSize * 0.66);
  const lockSize = Math.round(cardSize * 0.56);
  const isAvailableNow = isDateReached && !isUnlocked;

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Regalo del día ${day} de diciembre`}
      style={[
        styles.card,
        {
          width: cardSize,
          height: cardSize,
        },
        isAvailableNow && styles.cardReady,
        isUnlocked && styles.cardUnlocked,
      ]}
    >
      <Text
        style={[
          styles.dayLabel,
          isUnlocked || isAvailableNow ? styles.dayLabelActive : styles.dayLabelLocked,
        ]}
      >
        {day}
      </Text>

      <View
        style={[
          styles.iconStage,
          { width: giftSize, height: giftSize },
        ]}
      >
        {/* Regalo en gris (siempre de fondo mientras no esté desbloqueado) */}
        {!isUnlocked && (
          <View
            style={[
              styles.centeredLayer,
              { width: giftSize, height: giftSize },
            ]}
          >
            <GiftBoxSvg size={giftSize} muted />
          </View>
        )}

        {/* Regalo rojo y dorado (aparece al desbloquear) */}
        {(isUnlocked || isUnlocking) && (
          <Animated.View
            style={[
              styles.centeredLayer,
              {
                width: giftSize,
                height: giftSize,
                opacity: giftOpacity,
                transform: [
                  { translateY: giftJumpY },
                  { rotate: giftRotateDeg },
                  { scale: giftScale },
                ],
              },
            ]}
          >
            <GiftBoxSvg size={giftSize} muted={false} />
          </Animated.View>
        )}

        {/* Candado dorado sobre la caja gris */}
        {!isUnlocked && (
          <Animated.View
            style={[
              styles.centeredLayer,
              {
                width: lockSize,
                height: lockSize,
                opacity: lockOpacity,
                transform: [
                  { translateX: shakeX },
                  { translateY: lockShiftY },
                  { rotate: lockRotateDeg },
                  { scale: isAvailableNow && !isUnlocking ? readyPulse : lockScale },
                ],
              },
            ]}
          >
            <PadlockSvg size={lockSize} open={shackleOpen} />
          </Animated.View>
        )}

        {/* Destellos dorados al desbloquear */}
        {isUnlocking &&
          SPARKLES.map((sp, i) => {
            const tx = sparkleProgress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, sp.dx],
            });
            const ty = sparkleProgress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, sp.dy],
            });
            const op = sparkleProgress.interpolate({
              inputRange: [0, 0.25, 1],
              outputRange: [0, 1, 0],
            });
            return (
              <Animated.View
                key={i}
                pointerEvents="none"
                style={[
                  styles.sparkleDot,
                  {
                    backgroundColor: sp.color,
                    opacity: op,
                    transform: [{ translateX: tx }, { translateY: ty }],
                  },
                ]}
              />
            );
          })}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 5,
    paddingBottom: 6,
  },
  cardReady: {
    backgroundColor: 'rgba(255, 240, 210, 0.28)',
    borderColor: 'rgba(255, 224, 102, 0.72)',
    borderWidth: 1.5,
  },
  cardUnlocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
    borderColor: 'rgba(255, 232, 145, 0.45)',
  },
  dayLabel: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 18,
  },
  dayLabelLocked: {
    color: 'rgba(255, 255, 255, 0.56)',
  },
  dayLabelActive: {
    color: '#FFFFFF',
  },
  iconStage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkleDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
