import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

export default function GameGiftModal({
  visible,
  onClose,
  gameUrl,
  dayLabel,
  title,
  subtitle,
  iconName = 'game-controller',
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {visible ? (
        <GameGiftContent
          onClose={onClose}
          gameUrl={gameUrl}
          dayLabel={dayLabel}
          title={title}
          subtitle={subtitle}
          iconName={iconName}
        />
      ) : null}
    </Modal>
  );
}

function GameGiftContent({
  onClose,
  gameUrl,
  dayLabel,
  title,
  subtitle,
  iconName,
}) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(340, screenWidth - 40);

  const [showGame, setShowGame] = useState(false);

  const handleOpenGame = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setShowGame(true);
  };

  if (showGame) {
    return (
      <SafeAreaView style={styles.webViewRoot}>
        <View style={styles.webViewHeader}>
          <Pressable
            onPress={() => setShowGame(false)}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={({ pressed }) => [
              styles.headerBtn,
              pressed && styles.headerBtnPressed,
            ]}
          >
            <Ionicons name="arrow-back" size={20} color="#FFFDF8" />
            <Text style={styles.headerBtnText}>Volver</Text>
          </Pressable>

          <Text numberOfLines={1} style={styles.webViewTitle}>
            {title}
          </Text>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            style={({ pressed }) => [
              styles.headerCloseBtn,
              pressed && styles.headerBtnPressed,
            ]}
          >
            <Ionicons name="close" size={20} color="#FFFDF8" />
          </Pressable>
        </View>

        <View style={styles.webViewContainer}>
          <WebView
            source={{ uri: gameUrl }}
            style={styles.webView}
            javaScriptEnabled
            domStorageEnabled
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#FACC15" />
                <Text style={styles.loadingText}>Cargando juego...</Text>
              </View>
            )}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.overlay}>
      <View style={[styles.card, { width: cardWidth }]}>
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

        <View style={styles.iconBadge}>
          <Ionicons name={iconName} size={34} color="#FACC15" />
        </View>

        <Text style={styles.dayLabel}>{dayLabel}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <Pressable
          onPress={handleOpenGame}
          accessibilityRole="button"
          accessibilityLabel={`Jugar ${title} dentro de la app`}
          style={({ pressed }) => [
            styles.playButton,
            pressed && styles.playButtonPressed,
          ]}
        >
          <Ionicons name="play-circle" size={22} color="#4A0714" />
          <Text style={styles.playButtonText}>Jugar aquí</Text>
        </Pressable>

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
    paddingVertical: 26,
    paddingHorizontal: 22,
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
    zIndex: 10,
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
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 204, 21, 0.5)',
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
    fontSize: 40,
    lineHeight: 48,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    color: '#FFEFE5',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  playButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FACC15',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 999,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
  },
  playButtonPressed: {
    backgroundColor: '#EAB308',
    transform: [{ scale: 0.97 }],
  },
  playButtonText: {
    color: '#4A0714',
    fontSize: 16,
    fontWeight: '800',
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
  webViewRoot: {
    flex: 1,
    backgroundColor: '#770808',
  },
  webViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#8E1010',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(250, 204, 21, 0.35)',
    gap: 10,
  },
  headerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  headerBtnPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  headerBtnText: {
    color: '#FFFDF8',
    fontSize: 14,
    fontWeight: '700',
  },
  webViewTitle: {
    flex: 1,
    fontFamily: 'Chewy',
    fontSize: 19,
    color: '#FACC15',
    textAlign: 'center',
  },
  headerCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#5B0808',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    color: '#FFFDF8',
    fontSize: 15,
    fontWeight: '600',
  },
});
