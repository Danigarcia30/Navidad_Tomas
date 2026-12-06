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

const BIBLE_VERSE =
  'El amor es paciente, es bondadoso, no tiene envidia, no es jactancioso, no se envanece... no guarda rencor... Todo lo sufre, todo lo cree, todo lo espera, todo lo soporta.';
const BIBLE_REFERENCE = '1 Corintios 13, 4-7';

export default function Day16BibleModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      {visible ? <Day16BibleContent onClose={onClose} /> : null}
    </Modal>
  );
}

function Day16BibleContent({ onClose }) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(340, screenWidth - 40);

  const [overlayOpacity] = useState(() => new Animated.Value(0));
  const [cardScale] = useState(() => new Animated.Value(0.88));
  const [cardShiftY] = useState(() => new Animated.Value(24));
  const [glowPulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 280,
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

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1.08,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    return () => pulseLoop.stop();
  }, [overlayOpacity, cardScale, cardShiftY, glowPulse]);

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

        <Animated.View
          style={[styles.iconBadge, { transform: [{ scale: glowPulse }] }]}
        >
          <Ionicons name="book" size={30} color="#FACC15" />
        </Animated.View>

        <Text style={styles.dayLabel}>Regalo del 16 de diciembre</Text>
        <Text style={styles.title}>Cita bíblica</Text>

        <View style={styles.verseBox}>
          <Text style={styles.quoteMarkOpen}>«</Text>
          <Text style={styles.verseText}>{BIBLE_VERSE}</Text>
          <Text style={styles.quoteMarkClose}>»</Text>

          <View style={styles.divider} />

          <View style={styles.referencePill}>
            <Ionicons name="heart" size={13} color="#991B1B" />
            <Text style={styles.referenceText}>{BIBLE_REFERENCE}</Text>
            <Ionicons name="heart" size={13} color="#991B1B" />
          </View>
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
  iconBadge: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 204, 21, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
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
  verseBox: {
    width: '100%',
    backgroundColor: '#FFFDF6',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E7D1AD',
    paddingVertical: 18,
    paddingHorizontal: 18,
    alignItems: 'center',
    marginBottom: 18,
  },
  quoteMarkOpen: {
    alignSelf: 'flex-start',
    fontSize: 24,
    lineHeight: 24,
    fontWeight: '800',
    color: '#B91C1C',
    marginBottom: 2,
  },
  verseText: {
    color: '#3F2E26',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  quoteMarkClose: {
    alignSelf: 'flex-end',
    fontSize: 24,
    lineHeight: 24,
    fontWeight: '800',
    color: '#B91C1C',
    marginTop: 2,
  },
  divider: {
    width: '65%',
    height: 1.5,
    backgroundColor: '#EFE0C6',
    marginVertical: 12,
  },
  referencePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  referenceText: {
    color: '#78350F',
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.4,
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
