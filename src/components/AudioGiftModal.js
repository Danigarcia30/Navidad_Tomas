import { Ionicons } from '@expo/vector-icons';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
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

// Alturas base para simular una onda de audio estética
const WAVEFORM_BARS = [
  0.32, 0.55, 0.42, 0.78, 0.92, 0.64, 0.48, 0.85, 0.98, 0.72, 0.4, 0.62,
  0.88, 0.52, 0.75, 0.95, 0.68, 0.44, 0.82, 0.58, 0.74, 0.46, 0.62, 0.36,
];

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export default function AudioGiftModal({
  visible,
  onClose,
  audioSource,
  dayLabel,
  title,
  subtitle,
  iconName = 'musical-notes',
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {visible ? (
        <AudioGiftContent
          onClose={onClose}
          audioSource={audioSource}
          dayLabel={dayLabel}
          title={title}
          subtitle={subtitle}
          iconName={iconName}
        />
      ) : null}
    </Modal>
  );
}

function AudioGiftContent({
  onClose,
  audioSource,
  dayLabel,
  title,
  subtitle,
  iconName,
}) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(340, screenWidth - 40);

  const player = useAudioPlayer(audioSource);
  const status = useAudioPlayerStatus(player);

  const [barAnim] = useState(() => new Animated.Value(0));
  const [discSpin] = useState(() => new Animated.Value(0));
  const [progressWidth, setProgressWidth] = useState(1);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  // Animación continua de las barras de audio y disco cuando está reproduciendo
  useEffect(() => {
    if (!status.playing) {
      barAnim.stopAnimation();
      discSpin.stopAnimation();
      return;
    }

    const waveLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(barAnim, {
          toValue: 1,
          duration: 380,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(barAnim, {
          toValue: 0,
          duration: 380,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const spinLoop = Animated.loop(
      Animated.timing(discSpin, {
        toValue: 1,
        duration: 4200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    waveLoop.start();
    spinLoop.start();

    return () => {
      waveLoop.stop();
      spinLoop.stop();
    };
  }, [status.playing, barAnim, discSpin]);

  const handleTogglePlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    if (status.playing) {
      player.pause();
      return;
    }

    if (status.duration > 0 && status.currentTime >= status.duration - 0.25) {
      player.seekTo(0);
    }
    player.play();
  };

  const handleRestart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    player.seekTo(0);
    if (!status.playing) {
      player.play();
    }
  };

  const handleSeekPress = (event) => {
    if (!status.duration || progressWidth <= 0) {
      return;
    }
    const touchX = event.nativeEvent.locationX;
    const ratio = Math.max(0, Math.min(1, touchX / progressWidth));
    player.seekTo(ratio * status.duration);
  };

  const progress =
    status.duration > 0
      ? Math.max(0, Math.min(1, status.currentTime / status.duration))
      : 0;

  const spinRotate = discSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.overlay}>
      <View style={[styles.card, { width: cardWidth }]}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar reproductor"
          style={({ pressed }) => [
            styles.topCloseBtn,
            pressed && styles.topCloseBtnPressed,
          ]}
        >
          <Ionicons name="close" size={20} color="#FFFDF8" />
        </Pressable>

        {/* Ícono giratorio */}
        <Animated.View
          style={[
            styles.discBadge,
            { transform: [{ rotate: spinRotate }] },
          ]}
        >
          <View style={styles.discInner}>
            <Ionicons name={iconName} size={30} color="#FACC15" />
          </View>
        </Animated.View>

        <Text style={styles.dayLabel}>{dayLabel}</Text>
        <Text style={styles.songTitle}>{title}</Text>
        <Text style={styles.songSubtitle}>{subtitle}</Text>

        {/* Visualización de onda de audio */}
        <View style={styles.audioBox}>
          <Pressable
            onPress={handleSeekPress}
            onLayout={(e) => setProgressWidth(e.nativeEvent.layout.width)}
            style={styles.waveformRow}
            accessibilityRole="adjustable"
            accessibilityLabel="Barra de progreso del audio"
          >
            {WAVEFORM_BARS.map((baseHeight, index) => {
              const barRatio = index / WAVEFORM_BARS.length;
              const isPlayed = barRatio <= progress;

              const animatedScaleY = barAnim.interpolate({
                inputRange: [0, 1],
                outputRange:
                  index % 2 === 0 ? [0.72, 1.15] : [1.12, 0.7],
              });

              return (
                <Animated.View
                  key={index}
                  style={[
                    styles.waveBar,
                    {
                      height: Math.round(baseHeight * 42),
                      backgroundColor: isPlayed
                        ? '#FACC15'
                        : 'rgba(255, 255, 255, 0.28)',
                      transform: status.playing
                        ? [{ scaleY: animatedScaleY }]
                        : [{ scaleY: 1 }],
                    },
                  ]}
                />
              );
            })}
          </Pressable>

          {/* Barra lineal de progreso + tiempos */}
          <Pressable
            onPress={handleSeekPress}
            style={styles.progressTrack}
          >
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round(progress * 100)}%` },
              ]}
            />
          </Pressable>

          <View style={styles.timeRow}>
            <Text style={styles.timeText}>
              {formatTime(status.currentTime)}
            </Text>
            <Text style={styles.timeText}>
              {formatTime(status.duration)}
            </Text>
          </View>

          {/* Controles Play / Pausa y Reiniciar */}
          <View style={styles.controlsRow}>
            <Pressable
              onPress={handleRestart}
              accessibilityRole="button"
              accessibilityLabel="Reiniciar audio"
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.secondaryBtnPressed,
              ]}
            >
              <Ionicons name="play-skip-back" size={20} color="#FFFDF8" />
            </Pressable>

            <Pressable
              onPress={handleTogglePlay}
              accessibilityRole="button"
              accessibilityLabel={
                status.playing ? 'Pausar audio' : 'Reproducir audio'
              }
              style={({ pressed }) => [
                styles.playButton,
                pressed && styles.playButtonPressed,
              ]}
            >
              <Ionicons
                name={status.playing ? 'pause' : 'play'}
                size={30}
                color="#4A0714"
                style={!status.playing ? styles.playIconOffset : null}
              />
            </Pressable>

            <View style={styles.controlSpacer} />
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 4, 8, 0.8)',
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
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.4,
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
  discBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#2B060B',
    borderWidth: 2,
    borderColor: 'rgba(250, 204, 21, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  discInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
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
  songTitle: {
    fontFamily: 'GreatVibes',
    fontSize: 38,
    lineHeight: 46,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  songSubtitle: {
    color: '#FFEFE5',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 18,
  },
  audioBox: {
    width: '100%',
    backgroundColor: 'rgba(25, 4, 8, 0.42)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingVertical: 16,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  waveformRow: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 3,
    marginBottom: 12,
  },
  waveBar: {
    flex: 1,
    borderRadius: 99,
  },
  progressTrack: {
    width: '100%',
    height: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FACC15',
    borderRadius: 99,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 12,
  },
  timeText: {
    color: 'rgba(255, 245, 230, 0.78)',
    fontSize: 12,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  secondaryBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  playButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#FACC15',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  playButtonPressed: {
    backgroundColor: '#EAB308',
    transform: [{ scale: 0.96 }],
  },
  playIconOffset: {
    marginLeft: 3,
  },
  controlSpacer: {
    width: 42,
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
