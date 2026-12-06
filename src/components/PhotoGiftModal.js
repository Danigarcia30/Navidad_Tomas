import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

export default function PhotoGiftModal({
  visible,
  onClose,
  photoSource,
  dayLabel,
  title,
  note,
  badgeIcon = 'camera',
  aspectRatio = 1.08,
  resizeMode = 'cover',
  accessibilityLabel,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      {visible ? (
        <PhotoGiftContent
          onClose={onClose}
          photoSource={photoSource}
          dayLabel={dayLabel}
          title={title}
          note={note}
          badgeIcon={badgeIcon}
          aspectRatio={aspectRatio}
          resizeMode={resizeMode}
          accessibilityLabel={accessibilityLabel}
        />
      ) : null}
    </Modal>
  );
}

function PhotoGiftContent({
  onClose,
  photoSource,
  dayLabel,
  title,
  note,
  badgeIcon,
  aspectRatio,
  resizeMode,
  accessibilityLabel,
}) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const cardWidth = Math.min(330, screenWidth - 40);
  const photoHeight = Math.min(cardWidth * aspectRatio, screenHeight * 0.48);

  const [overlayOpacity] = useState(() => new Animated.Value(0));
  const [polaroidScale] = useState(() => new Animated.Value(0.84));
  const [polaroidY] = useState(() => new Animated.Value(28));
  const [polaroidTilt] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.spring(polaroidScale, {
        toValue: 1,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(polaroidY, {
        toValue: 0,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(polaroidTilt, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [overlayOpacity, polaroidScale, polaroidY, polaroidTilt]);

  const rotate = polaroidTilt.interpolate({
    inputRange: [0, 1],
    outputRange: ['3deg', '-1.2deg'],
  });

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

      <View style={styles.contentWrapper}>
        <View style={styles.dayBadge}>
          <Ionicons name={badgeIcon} size={15} color="#FDE047" />
          <Text style={styles.dayBadgeText}>{dayLabel}</Text>
        </View>

        <Animated.View
          style={[
            styles.polaroidFrame,
            {
              width: cardWidth,
              transform: [
                { translateY: polaroidY },
                { scale: polaroidScale },
                { rotate },
              ],
            },
          ]}
        >
          <View style={[styles.photoContainer, { height: photoHeight }]}>
            <Image
              source={photoSource}
              style={styles.photo}
              resizeMode={resizeMode}
              accessibilityLabel={accessibilityLabel || title}
            />
          </View>

          <View style={styles.captionArea}>
            <Text style={styles.captionTitle}>{title}</Text>
            <View style={styles.captionSubRow}>
              <Ionicons name="heart" size={14} color="#C81E1E" />
              <Text style={styles.captionNote}>{note}</Text>
              <Ionicons name="heart" size={14} color="#C81E1E" />
            </View>
          </View>
        </Animated.View>

        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            styles.closeButton,
            pressed && styles.closeButtonPressed,
          ]}
        >
          <Text style={styles.closeButtonText}>Cerrar</Text>
        </Pressable>
      </View>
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
  contentWrapper: {
    alignItems: 'center',
    gap: 16,
  },
  dayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.45)',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  dayBadgeText: {
    color: '#FFFDF8',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  polaroidFrame: {
    backgroundColor: '#FFFDF7',
    borderRadius: 12,
    paddingTop: 14,
    paddingHorizontal: 14,
    paddingBottom: 20,
    borderWidth: 1,
    borderColor: '#EADBC3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.42,
    shadowRadius: 20,
    elevation: 14,
  },
  photoContainer: {
    width: '100%',
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#E5D6C0',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  captionArea: {
    marginTop: 14,
    alignItems: 'center',
    gap: 4,
  },
  captionTitle: {
    fontFamily: 'GreatVibes',
    fontSize: 34,
    lineHeight: 42,
    color: '#881337',
    textAlign: 'center',
  },
  captionSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  captionNote: {
    color: '#5C4338',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  closeButton: {
    marginTop: 4,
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
