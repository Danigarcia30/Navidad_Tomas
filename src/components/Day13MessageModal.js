import { Ionicons } from '@expo/vector-icons';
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

export default function Day13MessageModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      {visible ? <Day13MessageContent onClose={onClose} /> : null}
    </Modal>
  );
}

function Day13MessageContent({ onClose }) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(340, screenWidth - 40);

  const [overlayOpacity] = useState(() => new Animated.Value(0));
  const [cardScale] = useState(() => new Animated.Value(0.86));
  const [cardShiftY] = useState(() => new Animated.Value(24));
  const [heartBeat] = useState(() => new Animated.Value(1));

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
      Animated.timing(cardShiftY, {
        toValue: 0,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const beatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(heartBeat, {
          toValue: 1.14,
          duration: 420,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(heartBeat, {
          toValue: 1,
          duration: 420,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(900),
      ])
    );
    beatLoop.start();

    return () => beatLoop.stop();
  }, [overlayOpacity, cardScale, cardShiftY, heartBeat]);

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

        {/* Ícono principal con latido suave */}
        <View style={styles.iconsCluster}>
          <Animated.View
            style={[
              styles.iconBadge,
              { transform: [{ scale: heartBeat }] },
            ]}
          >
            <Ionicons name="heart" size={30} color="#FACC15" />
          </Animated.View>
          <View style={styles.miniBadge}>
            <Ionicons name="briefcase" size={16} color="#4A0714" />
          </View>
        </View>

        <Text style={styles.dayLabel}>Regalo del 13 de diciembre</Text>
        <Text style={styles.title}>¡El mejor regalo!</Text>

        {/* Tarjeta destacada del mensaje */}
        <View style={styles.messageBox}>
          <View style={styles.messageRow}>
            <View style={styles.pillTag}>
              <Ionicons name="heart" size={14} color="#C81E1E" />
              <Text style={styles.pillText}>Ver a tu novia</Text>
            </View>
            <Text style={styles.plusSign}>+</Text>
            <View style={styles.pillTag}>
              <Ionicons name="briefcase" size={14} color="#B45309" />
              <Text style={styles.pillText}>A chambear</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.mainMessage}>
            El mejor regalo: día de ver a tu novia y a chambear
          </Text>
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
    paddingVertical: 26,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.42,
    shadowRadius: 20,
    elevation: 14,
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
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 204, 21, 0.55)',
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
  messageBox: {
    width: '100%',
    backgroundColor: '#FFFDF6',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E7D1AD',
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 18,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  pillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  pillText: {
    color: '#78350F',
    fontSize: 12.5,
    fontWeight: '700',
  },
  plusSign: {
    color: '#991B1B',
    fontSize: 15,
    fontWeight: '800',
  },
  divider: {
    width: '70%',
    height: 1.5,
    backgroundColor: '#EFE0C6',
    marginVertical: 12,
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
    paddingVertical: 11,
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
