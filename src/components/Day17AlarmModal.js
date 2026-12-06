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

export default function Day17AlarmModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      {visible ? <Day17AlarmContent onClose={onClose} /> : null}
    </Modal>
  );
}

function Day17AlarmContent({ onClose }) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(340, screenWidth - 40);

  const [overlayOpacity] = useState(() => new Animated.Value(0));
  const [cardScale] = useState(() => new Animated.Value(0.86));
  const [alarmRing] = useState(() => new Animated.Value(0));
  const [sirenFlash] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
      () => {}
    );

    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        friction: 6.5,
        tension: 75,
        useNativeDriver: true,
      }),
    ]).start();

    // Movimiento continuo de alarma sonando (sacudida rápida + pausa breve)
    const ringLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(alarmRing, {
          toValue: -1,
          duration: 60,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(alarmRing, {
          toValue: 1,
          duration: 60,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(alarmRing, {
          toValue: -1,
          duration: 60,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(alarmRing, {
          toValue: 1,
          duration: 60,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(alarmRing, {
          toValue: -0.6,
          duration: 55,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(alarmRing, {
          toValue: 0,
          duration: 55,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.delay(450),
      ])
    );

    // Parpadeo de sirena en la insignia URGENTE
    const flashLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sirenFlash, {
          toValue: 0.45,
          duration: 380,
          useNativeDriver: true,
        }),
        Animated.timing(sirenFlash, {
          toValue: 1,
          duration: 380,
          useNativeDriver: true,
        }),
      ])
    );

    ringLoop.start();
    flashLoop.start();

    return () => {
      ringLoop.stop();
      flashLoop.stop();
    };
  }, [overlayOpacity, cardScale, alarmRing, sirenFlash]);

  const alarmRotate = alarmRing.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-16deg', '16deg'],
  });

  const alarmTranslateX = alarmRing.interpolate({
    inputRange: [-1, 1],
    outputRange: [-4, 4],
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      <Animated.View
        style={[
          styles.card,
          {
            width: cardWidth,
            transform: [{ scale: cardScale }],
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

        {/* Elemento de alarma en movimiento */}
        <Animated.View
          style={[
            styles.alarmBadge,
            {
              transform: [
                { translateX: alarmTranslateX },
                { rotate: alarmRotate },
              ],
            },
          ]}
        >
          <Ionicons name="alarm" size={44} color="#FACC15" />
        </Animated.View>

        <Text style={styles.dayLabel}>Regalo del 17 de diciembre</Text>

        {/* Etiqueta URGENTE parpadeante */}
        <Animated.View style={[styles.urgentPill, { opacity: sirenFlash }]}>
          <Ionicons name="warning" size={16} color="#FFFFFF" />
          <Text style={styles.urgentText}>URGENTE</Text>
          <Ionicons name="warning" size={16} color="#FFFFFF" />
        </Animated.View>

        {/* Reporte principal */}
        <View style={styles.reportBox}>
          <Text style={styles.reportText}>
            Se reporta que hoy cumple un día más siendo el mejor novio
          </Text>
          <View style={styles.reportFooterRow}>
            <Ionicons name="heart" size={15} color="#DC2626" />
            <Text style={styles.reportSub}>
              Nivel de amor: 100% confirmado
            </Text>
            <Ionicons name="heart" size={15} color="#DC2626" />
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
    borderWidth: 2,
    borderColor: '#FACC15',
    paddingVertical: 26,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.44,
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
  alarmBadge: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#450A0A',
    borderWidth: 2,
    borderColor: '#FACC15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#FACC15',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  dayLabel: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  urgentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#DC2626',
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
    paddingVertical: 6,
    paddingHorizontal: 18,
    borderRadius: 999,
    marginBottom: 16,
  },
  urgentText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.8,
  },
  reportBox: {
    width: '100%',
    backgroundColor: '#FFFDF6',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E7D1AD',
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  reportText: {
    fontFamily: 'Chewy',
    fontSize: 21,
    lineHeight: 28,
    color: '#7F1D1D',
    textAlign: 'center',
  },
  reportFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reportSub: {
    color: '#5C4338',
    fontSize: 13,
    fontWeight: '700',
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
