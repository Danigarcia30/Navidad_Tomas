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
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { shareCardPhoto } from '../utils/shareCardPhoto';

function GoldenTicketSvg({ width = 264, height = 148 }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 280 156">
      <Defs>
        <LinearGradient id="ticketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FEF08A" />
          <Stop offset="50%" stopColor="#FACC15" />
          <Stop offset="100%" stopColor="#D97706" />
        </LinearGradient>
      </Defs>

      {/* Cuerpo del ticket con muescas laterales */}
      <Path
        d="M16 8 H264 A8 8 0 0 1 272 16 V58 A18 18 0 0 0 272 98 V140 A8 8 0 0 1 264 148 H16 A8 8 0 0 1 8 140 V98 A18 18 0 0 0 8 58 V16 A8 8 0 0 1 16 8 Z"
        fill="url(#ticketGrad)"
        stroke="#92400E"
        strokeWidth="2.5"
      />

      {/* Borde interior punteado */}
      <Rect
        x="22"
        y="18"
        width="236"
        height="120"
        rx="8"
        fill="none"
        stroke="#92400E"
        strokeWidth="1.5"
        strokeDasharray="6 4"
        opacity="0.65"
      />

      {/* Línea divisoria vertical del talón */}
      <Line
        x1="204"
        y1="20"
        x2="204"
        y2="136"
        stroke="#92400E"
        strokeWidth="1.6"
        strokeDasharray="5 4"
        opacity="0.7"
      />

      {/* Estrella central izquierda */}
      <Path
        d="M112 38 L119 52 L134 54 L123 65 L126 80 L112 73 L98 80 L101 65 L90 54 L105 52 Z"
        fill="#991B1B"
        stroke="#FFFBEB"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Estrellitas decorativas */}
      <Circle cx="52" cy="44" r="3.5" fill="#991B1B" opacity="0.75" />
      <Circle cx="172" cy="44" r="3.5" fill="#991B1B" opacity="0.75" />
      <Circle cx="52" cy="112" r="3.5" fill="#991B1B" opacity="0.75" />
      <Circle cx="172" cy="112" r="3.5" fill="#991B1B" opacity="0.75" />

      {/* Corazón en el talón derecho */}
      <Path
        d="M238 88 C238 88 224 79 224 69.5 C224 64.5 227.8 61 232 61 C234.8 61 236.8 62.5 238 64.5 C239.2 62.5 241.2 61 244 61 C248.2 61 252 64.5 252 69.5 C252 79 238 88 238 88 Z"
        fill="#B91C1C"
      />
    </Svg>
  );
}

export default function Day15TicketModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      {visible ? <Day15TicketContent onClose={onClose} /> : null}
    </Modal>
  );
}

function Day15TicketContent({ onClose }) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(340, screenWidth - 40);
  const captureRefView = useRef(null);

  const [revealed, setRevealed] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState('');

  const [overlayOpacity] = useState(() => new Animated.Value(0));
  const [ticketScale] = useState(() => new Animated.Value(0.86));
  const [ticketPulse] = useState(() => new Animated.Value(1));
  const [revealScale] = useState(() => new Animated.Value(0.8));
  const [revealOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.spring(ticketScale, {
        toValue: 1,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }),
    ]).start();
  }, [overlayOpacity, ticketScale]);

  useEffect(() => {
    if (revealed) {
      ticketPulse.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ticketPulse, {
          toValue: 1.04,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(ticketPulse, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [revealed, ticketPulse]);

  const handlePressTicket = () => {
    if (revealed) {
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );
    setRevealed(true);

    Animated.parallel([
      Animated.timing(revealOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(revealScale, {
        toValue: 1,
        friction: 6.5,
        tension: 70,
        useNativeDriver: true,
      }),
    ]).start();
  };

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
      captureRefView,
      'Enviar Ticket del deseo por WhatsApp'
    );
    if (!result.ok) {
      setShareError(result.error);
    }
    setIsSharing(false);
  };

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
        style={({ pressed }) => [
          styles.topCloseBtn,
          pressed && styles.topCloseBtnPressed,
        ]}
      >
        <Ionicons name="close" size={22} color="#FFFDF8" />
      </Pressable>

      {!revealed ? (
        <View style={styles.stageContainer}>
          <Text style={styles.dayLabel}>Regalo del 15 de diciembre</Text>

          <Pressable
            onPress={handlePressTicket}
            accessibilityRole="button"
            accessibilityLabel="Toca el ticket para abrirlo"
          >
            <Animated.View
              style={[
                styles.ticketWrapper,
                {
                  transform: [{ scale: ticketScale }, { scale: ticketPulse }],
                },
              ]}
            >
              <GoldenTicketSvg width={276} height={154} />
              <View pointerEvents="none" style={styles.ticketTextOverlay}>
                <Text style={styles.ticketLabel}>TICKET ESPECIAL</Text>
              </View>
            </Animated.View>
          </Pressable>

          <View style={styles.tapHintBox}>
            <Ionicons name="hand-left-outline" size={18} color="#FDE047" />
            <Text style={styles.tapHintText}>Toca el ticket</Text>
          </View>
        </View>
      ) : (
        <Animated.View
          style={[
            styles.card,
            {
              width: cardWidth,
              opacity: revealOpacity,
              transform: [{ scale: revealScale }],
            },
          ]}
        >
          <View
            ref={captureRefView}
            collapsable={false}
            style={styles.captureArea}
          >
            <View style={styles.miniTicketWrap}>
              <GoldenTicketSvg width={180} height={100} />
            </View>

            <Text style={styles.dayLabel}>Regalo del 15 de diciembre</Text>
            <Text style={styles.title}>Ticket del deseo</Text>

            <View style={styles.wishBox}>
              <Text style={styles.wishText}>Hoy decides qué haremos</Text>
              <View style={styles.wishSubRow}>
                <Ionicons name="sparkles" size={15} color="#B45309" />
                <Text style={styles.wishSubText}>
                  Tú eliges el plan completo de hoy
                </Text>
                <Ionicons name="sparkles" size={15} color="#B45309" />
              </View>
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
              <Ionicons name="ticket" size={18} color="#4A0714" />
              <Text style={styles.claimButtonText}>Reclamar</Text>
            </Pressable>
          ) : (
            <View style={styles.claimedBanner}>
              <Ionicons name="checkmark-circle" size={20} color="#FDE047" />
              <Text style={styles.claimedText}>
                ¡Ticket activado! Ya puedes reclamarlo
              </Text>
            </View>
          )}

          <Pressable
            onPress={handleSharePhoto}
            disabled={isSharing}
            accessibilityRole="button"
            accessibilityLabel="Compartir foto del ticket por WhatsApp"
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
      )}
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
    gap: 18,
  },
  ticketWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 12,
  },
  ticketTextOverlay: {
    position: 'absolute',
    bottom: 26,
    left: 22,
    width: 176,
    alignItems: 'center',
  },
  ticketLabel: {
    color: '#78350F',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  tapHintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.45)',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
  },
  tapHintText: {
    color: '#FFFDF8',
    fontSize: 15,
    fontWeight: '700',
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
    paddingTop: 4,
    alignItems: 'center',
  },
  miniTicketWrap: {
    marginBottom: 10,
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
    fontSize: 40,
    lineHeight: 48,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 14,
  },
  wishBox: {
    width: '100%',
    backgroundColor: '#FFFDF6',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E7D1AD',
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  wishText: {
    fontFamily: 'Chewy',
    fontSize: 22,
    lineHeight: 28,
    color: '#881337',
    textAlign: 'center',
  },
  wishSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  wishSubText: {
    color: '#5C4338',
    fontSize: 13,
    fontWeight: '600',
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
