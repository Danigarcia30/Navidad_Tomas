import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, Stop } from 'react-native-svg';

const ENVELOPE_WIDTH = 284;
const ENVELOPE_HEIGHT = 186;
const FLAP_HEIGHT = 104;
const GREETING_TEXT = 'Feliz Navidad Mi amor...';
const BODY_TEXT = 'Éste es el primer día de muchos regalos porque';

function HeartWaxSeal({ size = 58 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="waxBase" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#DC2626" />
          <Stop offset="55%" stopColor="#B91C1C" />
          <Stop offset="100%" stopColor="#7F1D1D" />
        </LinearGradient>
        <LinearGradient id="heartFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FF4D5A" />
          <Stop offset="60%" stopColor="#DC2626" />
          <Stop offset="100%" stopColor="#991B1B" />
        </LinearGradient>
      </Defs>

      {/* Sello de cera irregular */}
      <Circle cx="32" cy="32" r="27" fill="url(#waxBase)" />
      <Circle
        cx="32"
        cy="32"
        r="22.5"
        fill="none"
        stroke="rgba(255, 220, 220, 0.28)"
        strokeWidth="1.5"
      />

      {/* Corazón rojo en relieve */}
      <Path
        d="M32 45.5 C32 45.5 17 36.2 17 25.8 C17 20.6 21 17 25.6 17 C28.5 17 30.8 18.5 32 20.6 C33.2 18.5 35.5 17 38.4 17 C43 17 47 20.6 47 25.8 C47 36.2 32 45.5 32 45.5 Z"
        fill="url(#heartFill)"
        stroke="#7F1D1D"
        strokeWidth="1.2"
      />

      {/* Brillo sutil en el corazón */}
      <Path
        d="M21.5 24.5 C21.5 21.8 23.5 20.2 25.8 20.2"
        fill="none"
        stroke="rgba(255, 255, 255, 0.55)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function Day6LetterModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      {visible ? <Day6LetterContent onClose={onClose} /> : null}
    </Modal>
  );
}

function Day6LetterContent({ onClose }) {
  const { width: screenWidth } = useWindowDimensions();
  const letterWidth = Math.min(330, screenWidth - 40);

  const [hasOpened, setHasOpened] = useState(false);
  const [showCenterLetter, setShowCenterLetter] = useState(false);
  const [typedGreetingCount, setTypedGreetingCount] = useState(0);
  const [typedBodyCount, setTypedBodyCount] = useState(0);
  const [showBug, setShowBug] = useState(false);

  // Valores animados del sobre, solapa, sello y hoja
  const [containerOpacity] = useState(() => new Animated.Value(0));
  const [envelopeOpacity] = useState(() => new Animated.Value(1));
  const [envelopeScale] = useState(() => new Animated.Value(0.92));
  const [envelopeShiftY] = useState(() => new Animated.Value(0));

  const [flapProgress] = useState(() => new Animated.Value(0)); // 0 = cerrado, 1 = abierto
  const [sealScale] = useState(() => new Animated.Value(1));
  const [sealOpacity] = useState(() => new Animated.Value(1));
  const [promptPulse] = useState(() => new Animated.Value(1));

  // Hoja saliendo del sobre
  const [sheetPeekOpacity] = useState(() => new Animated.Value(0));
  const [sheetPeekY] = useState(() => new Animated.Value(30));

  // Hoja centrada final
  const [centerLetterOpacity] = useState(() => new Animated.Value(0));
  const [centerLetterScale] = useState(() => new Animated.Value(0.76));
  const [centerLetterY] = useState(() => new Animated.Value(50));
  const [closeBtnOpacity] = useState(() => new Animated.Value(0));

  // Efecto bug/glitch
  const [glitchJitterX] = useState(() => new Animated.Value(0));
  const [glitchOpacity] = useState(() => new Animated.Value(1));

  const [flapBehind, setFlapBehind] = useState(false);

  // Animación de entrada al abrir el modal
  useEffect(() => {
    Animated.parallel([
      Animated.timing(containerOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.spring(envelopeScale, {
        toValue: 1,
        friction: 7,
        tension: 70,
        useNativeDriver: true,
      }),
    ]).start();
  }, [containerOpacity, envelopeScale]);

  // Pulso suave de invitación "Toca para abrir la carta" mientras está cerrada
  useEffect(() => {
    if (hasOpened) {
      promptPulse.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(promptPulse, {
          toValue: 1.06,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(promptPulse, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [hasOpened, promptPulse]);

  // Efecto máquina de escribir letra por letra y lanzamiento del error al terminar "porque"
  useEffect(() => {
    if (!showCenterLetter) {
      return;
    }

    let cancelled = false;
    let greetingIdx = 0;
    let bodyIdx = 0;
    let timeoutId = null;

    const typeNextBodyChar = () => {
      if (cancelled) {
        return;
      }
      bodyIdx += 1;
      setTypedBodyCount(bodyIdx);

      if (bodyIdx < BODY_TEXT.length) {
        timeoutId = setTimeout(typeNextBodyChar, 60);
      } else {
        // Justo al terminar la frase en "porque", lanza el error
        timeoutId = setTimeout(() => {
          if (cancelled) {
            return;
          }
          setShowBug(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
            () => {}
          );
          Animated.timing(closeBtnOpacity, {
            toValue: 1,
            duration: 320,
            useNativeDriver: true,
          }).start();
        }, 260);
      }
    };

    const typeNextGreetingChar = () => {
      if (cancelled) {
        return;
      }
      greetingIdx += 1;
      setTypedGreetingCount(greetingIdx);

      if (greetingIdx < GREETING_TEXT.length) {
        timeoutId = setTimeout(typeNextGreetingChar, 65);
      } else {
        timeoutId = setTimeout(typeNextBodyChar, 320);
      }
    };

    timeoutId = setTimeout(typeNextGreetingChar, 340);

    return () => {
      cancelled = true;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [showCenterLetter, closeBtnOpacity]);

  // Loop de glitch cuando aparece el mensaje de error
  useEffect(() => {
    if (!showBug) {
      return;
    }

    const glitchLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(900),
        Animated.timing(glitchJitterX, {
          toValue: -4,
          duration: 45,
          useNativeDriver: true,
        }),
        Animated.timing(glitchJitterX, {
          toValue: 5,
          duration: 45,
          useNativeDriver: true,
        }),
        Animated.timing(glitchJitterX, {
          toValue: -3,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(glitchJitterX, {
          toValue: 0,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(glitchOpacity, {
          toValue: 0.45,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(glitchOpacity, {
          toValue: 1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.delay(700),
      ])
    );

    glitchLoop.start();
    return () => glitchLoop.stop();
  }, [showBug, glitchJitterX, glitchOpacity]);

  const handleOpenEnvelope = () => {
    if (hasOpened) {
      return;
    }

    setHasOpened(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

    // Listener para pasar la solapa detrás de la hoja a mitad del giro
    const listenerId = flapProgress.addListener(({ value }) => {
      if (value >= 0.5) {
        setFlapBehind(true);
        flapProgress.removeListener(listenerId);
      }
    });

    Animated.sequence([
      // 1. El sello de corazón se rompe/desvanece y se abre la solapa superior
      Animated.parallel([
        Animated.timing(sealScale, {
          toValue: 1.25,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(sealOpacity, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(flapProgress, {
          toValue: 1,
          duration: 560,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),

      // 2. Aparece la hoja adentro y comienza a salir hacia arriba
      Animated.parallel([
        Animated.timing(sheetPeekOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(sheetPeekY, {
          toValue: -95,
          duration: 540,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),

      // 3. El sobre desaparece hacia abajo mientras la hoja toma el protagonismo
      Animated.parallel([
        Animated.timing(envelopeOpacity, {
          toValue: 0,
          duration: 360,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(envelopeShiftY, {
          toValue: 65,
          duration: 360,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(envelopeScale, {
          toValue: 0.86,
          duration: 360,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      // 4. La hoja se posiciona en el centro con el mensaje
      setShowCenterLetter(true);
      Animated.parallel([
        Animated.timing(centerLetterOpacity, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.spring(centerLetterScale, {
          toValue: 1,
          friction: 7,
          tension: 65,
          useNativeDriver: true,
        }),
        Animated.timing(centerLetterY, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  // Rotación de la solapa superior sobre su borde superior
  const flapRotateX = flapProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: containerOpacity }]}>
        {/* Botón X discreto arriba a la derecha */}
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar carta"
          style={({ pressed }) => [
            styles.topCloseBtn,
            pressed && styles.topCloseBtnPressed,
          ]}
        >
          <Ionicons name="close" size={22} color="#FFFDF8" />
        </Pressable>

        {/* FASE 1-3: Sobre cerrado -> abre arriba -> sale hoja -> sobre desaparece */}
        {!showCenterLetter && (
          <View style={styles.stageContainer}>
            <Pressable
              onPress={handleOpenEnvelope}
              disabled={hasOpened}
              accessibilityRole="button"
              accessibilityLabel="Toca para abrir la carta"
            >
              <Animated.View
                style={[
                  styles.envelopeWrapper,
                  {
                    opacity: envelopeOpacity,
                    transform: [
                      { translateY: envelopeShiftY },
                      { scale: envelopeScale },
                    ],
                  },
                ]}
              >
                {/* Fondo interior del sobre */}
                <View style={styles.envelopeBack} />

                {/* Hoja saliendo desde adentro del sobre */}
                <Animated.View
                  style={[
                    styles.peekingSheet,
                    {
                      opacity: sheetPeekOpacity,
                      transform: [{ translateY: sheetPeekY }],
                    },
                  ]}
                >
                  <View style={styles.peekingLineShort} />
                  <View style={styles.peekingLine} />
                  <View style={styles.peekingLine} />
                </Animated.View>

                {/* Solapa superior (se abre hacia arriba) */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.topFlapContainer,
                    { zIndex: flapBehind ? 1 : 4 },
                    {
                      transform: [
                        { perspective: 900 },
                        { translateY: FLAP_HEIGHT / 2 },
                        { rotateX: flapRotateX },
                        { translateY: -FLAP_HEIGHT / 2 },
                      ],
                    },
                  ]}
                >
                  <Svg
                    width={ENVELOPE_WIDTH}
                    height={FLAP_HEIGHT}
                    viewBox={`0 0 ${ENVELOPE_WIDTH} ${FLAP_HEIGHT}`}
                  >
                    <Polygon
                      points={`0,0 ${ENVELOPE_WIDTH},0 ${ENVELOPE_WIDTH / 2},${FLAP_HEIGHT}`}
                      fill={flapBehind ? '#E9D3B4' : '#FBF0DD'}
                      stroke="#DFC5A0"
                      strokeWidth="1.5"
                    />
                  </Svg>
                </Animated.View>

                {/* Bolsillo frontal del sobre (tapa la parte inferior de la hoja) */}
                <View pointerEvents="none" style={styles.envelopeFrontPocket}>
                  <Svg
                    width={ENVELOPE_WIDTH}
                    height={ENVELOPE_HEIGHT}
                    viewBox={`0 0 ${ENVELOPE_WIDTH} ${ENVELOPE_HEIGHT}`}
                  >
                    {/* Solapa izquierda */}
                    <Polygon
                      points={`0,0 0,${ENVELOPE_HEIGHT} ${ENVELOPE_WIDTH / 2},${ENVELOPE_HEIGHT * 0.56}`}
                      fill="#F3E2C7"
                      stroke="#DFC5A0"
                      strokeWidth="1.2"
                    />
                    {/* Solapa derecha */}
                    <Polygon
                      points={`${ENVELOPE_WIDTH},0 ${ENVELOPE_WIDTH},${ENVELOPE_HEIGHT} ${ENVELOPE_WIDTH / 2},${ENVELOPE_HEIGHT * 0.56}`}
                      fill="#EFE0C6"
                      stroke="#DFC5A0"
                      strokeWidth="1.2"
                    />
                    {/* Solapa inferior */}
                    <Polygon
                      points={`0,${ENVELOPE_HEIGHT} ${ENVELOPE_WIDTH},${ENVELOPE_HEIGHT} ${ENVELOPE_WIDTH / 2},${ENVELOPE_HEIGHT * 0.48}`}
                      fill="#FAF0DF"
                      stroke="#DFC5A0"
                      strokeWidth="1.4"
                    />
                  </Svg>
                </View>

                {/* Sello de cera en forma de corazón rojo */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.waxSealContainer,
                    {
                      opacity: sealOpacity,
                      transform: [{ scale: sealScale }],
                    },
                  ]}
                >
                  <HeartWaxSeal size={60} />
                </Animated.View>
              </Animated.View>
            </Pressable>

            {/* Mensaje: Toca para abrir la carta */}
            {!hasOpened && (
              <Animated.View
                style={[
                  styles.tapPromptBox,
                  { transform: [{ scale: promptPulse }] },
                ]}
              >
                <Ionicons name="hand-left-outline" size={18} color="#FDE047" />
                <Text style={styles.tapPromptText}>
                  Toca para abrir la carta
                </Text>
              </Animated.View>
            )}
          </View>
        )}

        {/* FASE 4: Hoja centrada con el mensaje + Bug */}
        {showCenterLetter && (
          <Animated.View
            style={[
              styles.centerLetterWrapper,
              {
                width: letterWidth,
                opacity: centerLetterOpacity,
                transform: [
                  { translateY: centerLetterY },
                  { scale: centerLetterScale },
                ],
              },
            ]}
          >
            <View style={styles.letterPaper}>
              {/* Detalle decorativo superior */}
              <View style={styles.letterHeaderDecor}>
                <Ionicons name="heart" size={18} color="#C81E1E" />
                <Text style={styles.letterDateTag}>6 de diciembre</Text>
                <Ionicons name="heart" size={18} color="#C81E1E" />
              </View>

              <View style={styles.letterDivider} />

              {/* Mensaje principal (letra por letra) */}
              <Text style={styles.letterGreeting}>
                {GREETING_TEXT.slice(0, typedGreetingCount)}
              </Text>

              <View style={styles.letterBodyContainer}>
                <Text style={styles.letterBody}>
                  {BODY_TEXT.slice(0, typedBodyCount)}
                  {typedGreetingCount >= GREETING_TEXT.length &&
                    !showBug &&
                    typedBodyCount < BODY_TEXT.length && (
                      <Text style={styles.typingCursor}>|</Text>
                    )}
                </Text>

                {showBug && (
                  <Animated.View
                    style={[
                      styles.glitchBox,
                      {
                        opacity: glitchOpacity,
                        transform: [{ translateX: glitchJitterX }],
                      },
                    ]}
                  >
                    <Text style={styles.glitchTextShadow}>
                      ERROR ERROR ERROR $$%%%&
                    </Text>
                    <Text style={styles.glitchText}>
                      ERROR ERROR ERROR $$%%%&
                    </Text>
                  </Animated.View>
                )}
              </View>

              {showBug && (
                <Text style={styles.glitchCodeHint}>
                  [SYS_ERR_0x1225: MESSAGE_CORRUPTED]
                </Text>
              )}
            </View>

            <Animated.View style={{ opacity: closeBtnOpacity }}>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.closeButton,
                  pressed && styles.closeButtonPressed,
                ]}
              >
                <Text style={styles.closeButtonText}>Cerrar</Text>
              </Pressable>
            </Animated.View>
          </Animated.View>
        )}
      </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 4, 8, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  topCloseBtn: {
    position: 'absolute',
    top: 48,
    right: 20,
    zIndex: 20,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCloseBtnPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  stageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  envelopeWrapper: {
    width: ENVELOPE_WIDTH,
    height: ENVELOPE_HEIGHT,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.38,
    shadowRadius: 18,
    elevation: 12,
  },
  envelopeBack: {
    position: 'absolute',
    inset: 0,
    backgroundColor: '#E5CFAF',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#D6B98E',
  },
  peekingSheet: {
    position: 'absolute',
    width: ENVELOPE_WIDTH - 32,
    height: ENVELOPE_HEIGHT - 22,
    backgroundColor: '#FFFDF7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EADBC3',
    padding: 18,
    gap: 10,
    zIndex: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  peekingLineShort: {
    width: '55%',
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E8D5BA',
  },
  peekingLine: {
    width: '88%',
    height: 7,
    borderRadius: 4,
    backgroundColor: '#F1E4D1',
  },
  topFlapContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: ENVELOPE_WIDTH,
    height: FLAP_HEIGHT,
  },
  envelopeFrontPocket: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: ENVELOPE_WIDTH,
    height: ENVELOPE_HEIGHT,
    zIndex: 3,
    overflow: 'hidden',
    borderRadius: 10,
  },
  waxSealContainer: {
    position: 'absolute',
    top: FLAP_HEIGHT - 32,
    zIndex: 5,
    shadowColor: '#450A0A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 6,
  },
  tapPromptBox: {
    marginTop: 26,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.45)',
  },
  tapPromptText: {
    color: '#FFFDF8',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  centerLetterWrapper: {
    alignItems: 'center',
    gap: 18,
  },
  letterPaper: {
    width: '100%',
    backgroundColor: '#FFFDF6',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E7D1AD',
    paddingVertical: 26,
    paddingHorizontal: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.36,
    shadowRadius: 20,
    elevation: 14,
  },
  letterHeaderDecor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  letterDateTag: {
    fontFamily: 'Chewy',
    fontSize: 17,
    color: '#991B1B',
    letterSpacing: 0.5,
  },
  letterDivider: {
    height: 1.5,
    backgroundColor: '#EFE0C6',
    marginVertical: 14,
  },
  letterGreeting: {
    fontFamily: 'GreatVibes',
    fontSize: 38,
    lineHeight: 48,
    minHeight: 48,
    color: '#881337',
    textAlign: 'center',
    marginBottom: 14,
  },
  letterBodyContainer: {
    alignItems: 'center',
    gap: 10,
  },
  letterBody: {
    fontSize: 18,
    lineHeight: 26,
    color: '#3F2E26',
    textAlign: 'center',
    fontWeight: '500',
    minHeight: 52,
  },
  typingCursor: {
    color: '#991B1B',
    fontWeight: '700',
  },
  glitchBox: {
    position: 'relative',
    backgroundColor: '#18090C',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  glitchTextShadow: {
    position: 'absolute',
    top: 7,
    left: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 15,
    fontWeight: '800',
    color: '#22D3EE',
    opacity: 0.7,
    letterSpacing: 0.8,
  },
  glitchText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 15,
    fontWeight: '800',
    color: '#F87171',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  glitchCodeHint: {
    marginTop: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
    letterSpacing: 0.6,
  },
  closeButton: {
    backgroundColor: '#FACC15',
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  closeButtonPressed: {
    backgroundColor: '#EAB308',
    transform: [{ scale: 0.97 }],
  },
  closeButtonText: {
    color: '#4A0714',
    fontSize: 16,
    fontWeight: '800',
  },
});
