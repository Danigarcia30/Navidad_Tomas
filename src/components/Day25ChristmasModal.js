import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

const CHRISTMAS_MESSAGE =
  'Feliz Navidad!! Te amo mucho, Dios nos bendice si dejamos que nazca en nuestro corazón';

export default function Day25ChristmasModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      {visible ? <Day25ChristmasContent onClose={onClose} /> : null}
    </Modal>
  );
}

function Day25ChristmasContent({ onClose }) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(344, screenWidth - 36);

  const [overlayOpacity] = useState(() => new Animated.Value(0));
  const [cardScale] = useState(() => new Animated.Value(0.84));
  const [cardShiftY] = useState(() => new Animated.Value(26));
  const [starPulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );

    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        friction: 6.5,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(cardShiftY, {
        toValue: 0,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(starPulse, {
          toValue: 1.12,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(starPulse, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    return () => pulseLoop.stop();
  }, [overlayOpacity, cardScale, cardShiftY, starPulse]);

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      <Animated.View
        style={[
          styles.card,
          {
            width: cardWidth,
            transform: [{ translateY: cardShiftY }, { scale: cardScale }],
          },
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

        <View style={styles.iconsCluster}>
          <Animated.View
            style={[styles.iconBadge, { transform: [{ scale: starPulse }] }]}
          >
            <Ionicons name="star" size={34} color="#FACC15" />
          </Animated.View>
          <View style={styles.miniBadge}>
            <Ionicons name="heart" size={14} color="#881337" />
          </View>
        </View>

        <Text style={styles.dayLabel}>25 de diciembre • Navidad</Text>
        <Text style={styles.title}>¡Feliz Navidad!</Text>

        <View style={styles.messageBox}>
          <View style={styles.starsRow}>
            <Ionicons name="sparkles" size={16} color="#D97706" />
            <Ionicons name="heart" size={18} color="#B91C1C" />
            <Ionicons name="sparkles" size={16} color="#D97706" />
          </View>

          <Text style={styles.mainMessage}>{CHRISTMAS_MESSAGE}</Text>
        </View>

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
    backgroundColor: 'rgba(18, 4, 8, 0.84)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  card: {
    borderRadius: 28,
    backgroundColor: '#8E1010',
    borderWidth: 2,
    borderColor: '#FACC15',
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#FACC15',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 22,
    elevation: 16,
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
  iconsCluster: {
    position: 'relative',
    marginBottom: 14,
  },
  iconBadge: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: 'rgba(250, 204, 21, 0.18)',
    borderWidth: 2,
    borderColor: '#FACC15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBadge: {
    position: 'absolute',
    bottom: -2,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FACC15',
    borderWidth: 2,
    borderColor: '#8E1010',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontFamily: 'GreatVibes',
    fontSize: 44,
    lineHeight: 52,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 14,
  },
  messageBox: {
    width: '100%',
    backgroundColor: '#FFFDF6',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E7D1AD',
    paddingVertical: 20,
    paddingHorizontal: 18,
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mainMessage: {
    fontFamily: 'Chewy',
    fontSize: 20,
    lineHeight: 28,
    color: '#881337',
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: '#FACC15',
    paddingVertical: 12,
    paddingHorizontal: 38,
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
