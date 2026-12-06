import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import ChristmasTree from '../components/ChristmasTree';
import ConfettiBurst from '../components/ConfettiBurst';
import ProgressBar from '../components/ProgressBar';
import SnowfallBackground from '../components/SnowfallBackground';
import StarfieldBackground from '../components/StarfieldBackground';

const MAX_TAPS = 4;

function GiftIcon({ size = 22, color = '#4A0714' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3"
        y="9"
        width="18"
        height="4"
        rx="1.2"
        stroke={color}
        strokeWidth="1.9"
      />
      <Path
        d="M5 13V19.5C5 20.3 5.7 21 6.5 21H17.5C18.3 21 19 20.3 19 19.5V13"
        stroke={color}
        strokeWidth="1.9"
      />
      <Path d="M12 9V21" stroke={color} strokeWidth="1.9" />
      <Path
        d="M12 9H8.6C7.4 9 6.5 8.1 6.5 6.9C6.5 5.7 7.4 4.8 8.6 4.8C10.5 4.8 12 7 12 9Z"
        stroke={color}
        strokeWidth="1.8"
      />
      <Path
        d="M12 9H15.4C16.6 9 17.5 8.1 17.5 6.9C17.5 5.7 16.6 4.8 15.4 4.8C13.5 4.8 12 7 12 9Z"
        stroke={color}
        strokeWidth="1.8"
      />
    </Svg>
  );
}

function FlourishLeft() {
  return (
    <Svg width={44} height={22} viewBox="0 0 44 22" fill="none">
      <Path
        d="M42 12C33 12 28 5 18 7C10 8.5 6 15 2 13"
        stroke="#FFF8F0"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.88"
      />
    </Svg>
  );
}

function FlourishRight() {
  return (
    <Svg width={44} height={22} viewBox="0 0 44 22" fill="none">
      <Path
        d="M2 12C11 12 16 5 26 7C34 8.5 38 15 42 13"
        stroke="#FFF8F0"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.88"
      />
    </Svg>
  );
}

export default function NavidadScreen() {
  const { height: screenHeight } = useWindowDimensions();
  const [taps, setTaps] = useState(0);
  const [showGiftPanel, setShowGiftPanel] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [progressFade] = useState(() => new Animated.Value(1));
  const [giftFade] = useState(() => new Animated.Value(0));
  const [giftSlide] = useState(() => new Animated.Value(18));
  const [screenOpacity] = useState(() => new Animated.Value(1));
  const [screenScale] = useState(() => new Animated.Value(1));

  // Al volver desde el calendario, reinicia la pantalla desde cero (árbol apagado, 0 de 4)
  useFocusEffect(
    useCallback(() => {
      setTaps(0);
      setShowGiftPanel(false);
      setIsTransitioning(false);
      progressFade.setValue(1);
      giftFade.setValue(0);
      giftSlide.setValue(18);
      screenScale.setValue(0.96);
      Animated.parallel([
        Animated.timing(screenOpacity, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(screenScale, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, [progressFade, giftFade, giftSlide, screenOpacity, screenScale])
  );

  const showConfetti = taps >= MAX_TAPS;
  const percentage = Math.round((taps / MAX_TAPS) * 100);
  const treeWidth = Math.min(255, Math.max(195, Math.round(screenHeight * 0.3)));

  useEffect(() => {
    if (taps < MAX_TAPS) {
      return;
    }

    // Transición suave al mensaje final y botón "Mi Regalo" igual que en el video
    const timer = setTimeout(() => {
      setShowGiftPanel(true);
      Animated.parallel([
        Animated.timing(progressFade, {
          toValue: 0,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.timing(giftFade, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(giftSlide, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ]).start();
    }, 1800);

    return () => clearTimeout(timer);
  }, [taps, progressFade, giftFade, giftSlide]);

  const handleTreePress = () => {
    if (taps >= MAX_TAPS) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
      return;
    }

    const next = taps + 1;
    setTaps(next);

    if (next === MAX_TAPS) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => { }
      );
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => { });
    }
  };

  const handleOpenGift = () => {
    if (isTransitioning) {
      return;
    }
    setIsTransitioning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => { });

    Animated.parallel([
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 340,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(screenScale, {
        toValue: 1.08,
        duration: 340,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.push('/regalo');
    });
  };

  const handleReset = () => {
    setTaps(0);
    setShowGiftPanel(false);
    progressFade.setValue(1);
    giftFade.setValue(0);
    giftSlide.setValue(18);
  };

  return (
    <LinearGradient
      colors={['#8F1F1B', '#881C19', '#7D1715']}
      style={styles.root}
    >
      <StarfieldBackground />
      <SnowfallBackground />
      <ConfettiBurst active={showConfetti} />

      <SafeAreaView style={styles.safeArea}>
        <Animated.View
          style={[
            styles.sceneContent,
            {
              opacity: screenOpacity,
              transform: [{ scale: screenScale }],
            },
          ]}
        >
          {/* Encabezado caligráfico */}
          <View style={styles.headerBlock}>
            <Text style={styles.scriptTitle}>{'\u00A0Feliz\u00A0'}</Text>
            <View style={styles.scriptSecondRow}>
              <FlourishLeft />
              <Text style={[styles.scriptTitle, styles.scriptSecondLine]}>
                {'\u00A0Navidad\u00A0'}
              </Text>
              <FlourishRight />
            </View>
            <Text style={styles.nameTitle}>Para Tomás</Text>
          </View>

          {/* Árbol interactivo central */}
          <View style={styles.treeSection}>
            <ChristmasTree
              level={taps}
              onPress={handleTreePress}
              width={treeWidth}
            />
          </View>

          {/* Zona inferior: barra de progreso -> mensaje y botón Mi Regalo */}
          <View style={styles.bottomSection}>
            {/* Bloque de progreso (se desvanece tras el 4to toque) */}
            <Animated.View
              pointerEvents={showGiftPanel ? 'none' : 'auto'}
              style={[styles.progressContainer, { opacity: progressFade }]}
            >
              <ProgressBar progress={taps / MAX_TAPS} />
              <Text style={styles.progressStatus}>
                {percentage}% encendido - {taps} de {MAX_TAPS}
              </Text>
              <Text style={styles.tapHint}>toca 4 veces para encenderlo</Text>
            </Animated.View>

            {/* Bloque final: dedicatoria + botón Mi Regalo */}
            <Animated.View
              pointerEvents={showGiftPanel ? 'auto' : 'none'}
              style={[
                styles.giftContainer,
                {
                  opacity: giftFade,
                  transform: [{ translateY: giftSlide }],
                },
              ]}
            >
              <Text style={styles.loveMessage}>24 días de mi cariño para ti</Text>
              <Text style={styles.loveSub}>ti amu</Text>

              <Pressable
                onPress={handleOpenGift}
                style={({ pressed }) => [
                  styles.giftButton,
                  pressed && styles.giftButtonPressed,
                ]}
              >
                <GiftIcon size={22} color="#4A0714" />
                <Text style={styles.giftButtonText}>Mi Regalo</Text>
              </Pressable>

              <Pressable onPress={handleReset} style={styles.replayLink}>
                <Text style={styles.replayText}>volver a encender</Text>
              </Pressable>
            </Animated.View>
          </View>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  sceneContent: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerBlock: {
    alignItems: 'center',
    marginTop: 4,
  },
  scriptTitle: {
    fontFamily: 'GreatVibes',
    fontSize: 54,
    lineHeight: 74,
    paddingHorizontal: 8,
    paddingVertical: 4,
    includeFontPadding: true,
    color: '#FFFDF8',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.22)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  scriptSecondRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
  },
  scriptSecondLine: {
    marginHorizontal: -10,
  },
  nameTitle: {
    fontFamily: 'Chewy',
    fontSize: 38,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 0,
    letterSpacing: 0.6,
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  treeSection: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSection: {
    width: '100%',
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    position: 'absolute',
    width: '100%',
    alignItems: 'center',
    gap: 10,
  },
  progressStatus: {
    color: '#FFF5EB',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
    marginTop: 4,
  },
  tapHint: {
    fontFamily: 'Chewy',
    color: '#FFFFFF',
    fontSize: 22,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  giftContainer: {
    position: 'absolute',
    width: '100%',
    alignItems: 'center',
  },
  loveMessage: {
    fontFamily: 'Chewy',
    color: '#FFFFFF',
    fontSize: 22,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  loveSub: {
    fontFamily: 'Chewy',
    color: '#FFFFFF',
    fontSize: 22,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 16,
  },
  giftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FA1142',
    paddingVertical: 13,
    paddingHorizontal: 38,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
  },
  giftButtonPressed: {
    backgroundColor: '#D90B36',
    transform: [{ scale: 0.96 }],
  },
  giftButtonText: {
    color: '#4A0714',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  replayLink: {
    marginTop: 12,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  replayText: {
    color: 'rgba(255, 240, 224, 0.72)',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
});
