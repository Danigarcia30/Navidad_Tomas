import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { shareCardPhoto } from '../utils/shareCardPhoto';

function CuteBananaSvg({ size = 84 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96">
      <Defs>
        <LinearGradient id="bananaGrad" x1="15%" y1="10%" x2="85%" y2="90%">
          <Stop offset="0%" stopColor="#FEF08A" />
          <Stop offset="55%" stopColor="#FACC15" />
          <Stop offset="100%" stopColor="#EAB308" />
        </LinearGradient>
      </Defs>

      {/* Cuerpo del platanito */}
      <Path
        d="M66 16 C73 18, 76 26, 74 36 C71 54, 57 71, 37 77 C24 81, 16 76, 15 70 C14 66, 18 63, 24 62 C39 59, 53 45, 58 26 C59 20, 62 15, 66 16 Z"
        fill="url(#bananaGrad)"
        stroke="#B45309"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Tallito superior */}
      <Path
        d="M64 16 C65 11, 68 9, 71 10 C70 14, 68 17, 66 18 Z"
        fill="#92400E"
      />

      {/* Puntita inferior */}
      <Circle cx="16.5" cy="70.5" r="2.6" fill="#92400E" />

      {/* Brillo */}
      <Path
        d="M64 29 C60 45, 48 59, 31 66"
        fill="none"
        stroke="rgba(255, 255, 255, 0.55)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Carita tierna */}
      <Circle cx="46" cy="50" r="2.2" fill="#78350F" />
      <Circle cx="56" cy="43" r="2.2" fill="#78350F" />
      <Path
        d="M49 52 Q53 55 56 50"
        fill="none"
        stroke="#78350F"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Moñito rojo navideño */}
      <Path
        d="M62 24 C55 18, 52 24, 58 27 Z"
        fill="#DC2626"
        stroke="#991B1B"
        strokeWidth="1.2"
      />
      <Path
        d="M62 24 C69 18, 72 24, 66 27 Z"
        fill="#EF4444"
        stroke="#991B1B"
        strokeWidth="1.2"
      />
      <Circle cx="62" cy="25" r="2.5" fill="#FDE047" />
    </Svg>
  );
}

export default function Day11PrizeModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      {visible ? <Day11PrizeContent onClose={onClose} /> : null}
    </Modal>
  );
}

function Day11PrizeContent({ onClose }) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(340, screenWidth - 40);

  const voucherRef = useRef(null);
  const [claimed, setClaimed] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState('');
  const [overlayOpacity] = useState(() => new Animated.Value(0));
  const [cardScale] = useState(() => new Animated.Value(0.86));
  const [bananaBounce] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }),
    ]).start();

    const bounceLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bananaBounce, {
          toValue: -6,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bananaBounce, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    bounceLoop.start();

    return () => bounceLoop.stop();
  }, [overlayOpacity, cardScale, bananaBounce]);

  const handleClaim = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );
    setClaimed(true);
  };

  const handleSharePhoto = async () => {
    if (isSharing) {
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setShareError('');
    setIsSharing(true);

    const result = await shareCardPhoto(
      voucherRef,
      'Enviar vale por WhatsApp'
    );
    if (!result.ok) {
      setShareError(result.error);
    }
    setIsSharing(false);
  };

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      <Animated.View
        style={[
          styles.card,
          { width: cardWidth, transform: [{ scale: cardScale }] },
        ]}
      >
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
          style={({ pressed }) => [
            styles.topCloseBtn,
            pressed && styles.topCloseBtnPressed,
          ]}
        >
          <Ionicons name="close" size={20} color="#FFFDF8" />
        </Pressable>

        {/* Área capturable como foto para compartir por WhatsApp */}
        <View
          ref={voucherRef}
          collapsable={false}
          style={styles.captureArea}
        >
          <Animated.View
            style={[
              styles.bananaBadge,
              { transform: [{ translateY: bananaBounce }] },
            ]}
          >
            <CuteBananaSvg size={82} />
          </Animated.View>

          <Text style={styles.dayLabel}>Regalo del 11 de diciembre</Text>
          <Text style={styles.title}>¡Reclama tu premio!</Text>

          <View style={styles.voucherBox}>
            <Text style={styles.voucherHeader}>VALE POR UN REGALITO</Text>
            <View style={styles.voucherDivider} />
            <Text style={styles.voucherPrize}>Un platanito especial</Text>
            <Text style={styles.voucherNote}>
              Muéstrale este vale a tu persona favorita para recibir tu premio
              en persona.
            </Text>
          </View>
        </View>

        {!claimed ? (
          <Pressable
            onPress={handleClaim}
            style={({ pressed }) => [
              styles.claimButton,
              pressed && styles.claimButtonPressed,
            ]}
          >
            <Ionicons name="gift" size={18} color="#4A0714" />
            <Text style={styles.claimButtonText}>Reclamar premio</Text>
          </Pressable>
        ) : (
          <View style={styles.claimedBanner}>
            <Ionicons name="checkmark-circle" size={20} color="#FDE047" />
            <Text style={styles.claimedText}>
              ¡Vale activado! Ya puedes reclamarlo
            </Text>
          </View>
        )}

        <Pressable
          onPress={handleSharePhoto}
          disabled={isSharing}
          accessibilityRole="button"
          accessibilityLabel="Compartir foto del reclamo por WhatsApp"
          style={({ pressed }) => [
            styles.whatsappButton,
            pressed && styles.whatsappButtonPressed,
          ]}
        >
          {isSharing ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons name="logo-whatsapp" size={20} color="#FFFFFF" />
          )}
          <Text style={styles.whatsappButtonText}>
            {isSharing ? 'Generando foto...' : 'Compartir por WhatsApp'}
          </Text>
        </Pressable>

        {Boolean(shareError) && (
          <Text style={styles.shareErrorText}>{shareError}</Text>
        )}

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
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 4, 8, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 26,
    backgroundColor: '#8E1010',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 204, 21, 0.55)',
    paddingVertical: 24,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.42,
    shadowRadius: 20,
    elevation: 14,
  },
  captureArea: {
    width: '100%',
    backgroundColor: '#8E1010',
    borderRadius: 20,
    paddingTop: 6,
    paddingBottom: 2,
    alignItems: 'center',
  },
  topCloseBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCloseBtnPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
  },
  bananaBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 204, 21, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  dayLabel: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontFamily: 'GreatVibes',
    fontSize: 38,
    lineHeight: 46,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 14,
  },
  voucherBox: {
    width: '100%',
    backgroundColor: '#FFFDF6',
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#EAB308',
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 18,
  },
  voucherHeader: {
    color: '#991B1B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  voucherDivider: {
    width: '60%',
    height: 1,
    backgroundColor: '#EFE0C6',
    marginVertical: 8,
  },
  voucherPrize: {
    fontFamily: 'Chewy',
    fontSize: 22,
    color: '#78350F',
    textAlign: 'center',
    marginBottom: 6,
  },
  voucherNote: {
    color: '#5C4338',
    fontSize: 13.5,
    lineHeight: 19,
    textAlign: 'center',
  },
  claimButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FACC15',
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 999,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  claimButtonPressed: {
    backgroundColor: '#EAB308',
    transform: [{ scale: 0.97 }],
  },
  claimButtonText: {
    color: '#4A0714',
    fontSize: 16,
    fontWeight: '800',
  },
  claimedBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(250, 204, 21, 0.55)',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 999,
    marginBottom: 10,
  },
  claimedText: {
    color: '#FFFDF8',
    fontSize: 14,
    fontWeight: '700',
  },
  whatsappButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#25D366',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 999,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  whatsappButtonPressed: {
    backgroundColor: '#1EBE5D',
    transform: [{ scale: 0.97 }],
  },
  whatsappButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  shareErrorText: {
    color: '#FCA5A5',
    fontSize: 12.5,
    textAlign: 'center',
    marginBottom: 8,
  },
  closeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingVertical: 10,
    paddingHorizontal: 32,
    borderRadius: 999,
  },
  closeButtonPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
  },
  closeButtonText: {
    color: '#FFFDF8',
    fontSize: 15,
    fontWeight: '700',
  },
});
