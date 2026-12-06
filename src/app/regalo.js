import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CalendarDayCard from '../components/CalendarDayCard';
import Day6LetterModal from '../components/Day6LetterModal';
import Day7AudioModal from '../components/Day7AudioModal';
import Day8PhotoModal from '../components/Day8PhotoModal';
import Day9GameModal from '../components/Day9GameModal';
import Day10HopeModal from '../components/Day10HopeModal';
import Day11PrizeModal from '../components/Day11PrizeModal';
import Day12AudioModal from '../components/Day12AudioModal';
import Day13MessageModal from '../components/Day13MessageModal';
import Day14GameModal from '../components/Day14GameModal';
import Day15TicketModal from '../components/Day15TicketModal';
import Day16BibleModal from '../components/Day16BibleModal';
import Day17AlarmModal from '../components/Day17AlarmModal';
import Day18SteamModal from '../components/Day18SteamModal';
import Day19AudioModal from '../components/Day19AudioModal';
import Day20QuizModal from '../components/Day20QuizModal';
import Day21GoodMorningModal from '../components/Day21GoodMorningModal';
import Day21PhotoModal from '../components/Day21PhotoModal';
import Day23AdventureModal from '../components/Day23AdventureModal';
import Day24PhotoModal from '../components/Day24PhotoModal';
import Day25ChristmasModal from '../components/Day25ChristmasModal';
import SnowflakesHeader from '../components/SnowflakesHeader';

// Del 6 al 25 de diciembre (primeras 4 filas: 6–21 igual que el video, deslizando hasta el 25)
const CALENDAR_DAYS = Array.from({ length: 20 }, (_, idx) => idx + 6);

// Temporalmente en true para abrir cualquier día sin esperar la fecha real
const UNLOCK_ALL_FOR_PREVIEW = true;

const CUSTOM_MODAL_DAYS = new Set([
  6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25,
]);

function getInitialDecemberDay() {
  const now = new Date();
  // En diciembre real (mes 11 en JS), usa el día actual del teléfono
  if (now.getMonth() === 11 && now.getDate() >= 6) {
    return { day: now.getDate(), isSimulated: false };
  }
  // Antes del 6 de diciembre, arranca simulando el 6 de diciembre para poder probar el desbloqueo del #6
  return { day: 6, isSimulated: true };
}

export default function RegaloScreen() {
  const { width: screenWidth } = useWindowDimensions();
  const initialDate = getInitialDecemberDay();

  const [activeDecDay, setActiveDecDay] = useState(initialDate.day);
  const [isSimulatedDate, setIsSimulatedDate] = useState(initialDate.isSimulated);
  const [unlockedDays, setUnlockedDays] = useState({});
  const [selectedGiftDay, setSelectedGiftDay] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastOpacity] = useState(() => new Animated.Value(0));

  // Animación de entrada escalonada al llegar desde el árbol
  const [headerOpacity] = useState(() => new Animated.Value(0));
  const [headerShiftY] = useState(() => new Animated.Value(-20));
  const [goldLineScaleX] = useState(() => new Animated.Value(0));
  const [gridOpacity] = useState(() => new Animated.Value(0));
  const [gridShiftY] = useState(() => new Animated.Value(28));
  const [gridScale] = useState(() => new Animated.Value(0.95));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(headerShiftY, {
        toValue: 0,
        duration: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(130),
        Animated.timing(goldLineScaleX, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(160),
        Animated.parallel([
          Animated.timing(gridOpacity, {
            toValue: 1,
            duration: 480,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(gridShiftY, {
            toValue: 0,
            duration: 520,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(gridScale, {
            toValue: 1,
            friction: 7,
            tension: 70,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  }, [
    headerOpacity,
    headerShiftY,
    goldLineScaleX,
    gridOpacity,
    gridShiftY,
    gridScale,
  ]);

  // 4 columnas exactas con márgenes equilibrados
  const horizontalPadding = 18;
  const gridGap = 10;
  const cardSize = Math.floor(
    (screenWidth - horizontalPadding * 2 - gridGap * 3) / 4
  );

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    toastOpacity.setValue(0);
    Animated.timing(toastOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }).start(() => setToastMessage(''));
    }, 2100);

    return () => clearTimeout(timer);
  }, [toastMessage, toastOpacity]);

  const handleUnlock = (day) => {
    setUnlockedDays((prev) => ({ ...prev, [day]: true }));
  };

  const handleLockedPress = (day) => {
    setToastMessage(`Disponible el ${day} de diciembre`);
  };

  const handleOpenGift = (day) => {
    setSelectedGiftDay(day);
  };

  const handleStepPreviewDay = (delta) => {
    setIsSimulatedDate(true);
    setActiveDecDay((prev) => {
      const next = Math.max(5, Math.min(25, prev + delta));
      // Si retrocede la fecha de prueba, vuelve a bloquear días futuros
      if (next < prev) {
        setUnlockedDays((curr) => {
          const filtered = {};
          Object.keys(curr).forEach((k) => {
            if (Number(k) <= next) {
              filtered[k] = true;
            }
          });
          return filtered;
        });
      }
      return next;
    });
  };

  const handleResetDemo = () => {
    setUnlockedDays({});
    setActiveDecDay(6);
    setIsSimulatedDate(true);
  };

  return (
    <LinearGradient
      colors={['#940E0E', '#870B0B', '#770808']}
      style={styles.root}
    >
      <SnowflakesHeader />

      <SafeAreaView style={styles.safeArea}>
        {/* Botón sutil para regresar al árbol */}
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver al árbol de Navidad"
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
        >
          <Ionicons name="chevron-back" size={22} color="#FFFDF8" />
        </Pressable>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: horizontalPadding },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Encabezado caligráfico Feliz Navidad */}
          <Animated.View
            style={[
              styles.header,
              {
                opacity: headerOpacity,
                transform: [{ translateY: headerShiftY }],
              },
            ]}
          >
            <Text style={styles.scriptTitle}>{'\u00A0Feliz\u00A0'}</Text>
            <Text style={[styles.scriptTitle, styles.scriptSecond]}>
              {'\u00A0Navidad\u00A0'}
            </Text>

            {/* Línea dorada brillante que se despliega desde el centro */}
            <Animated.View
              style={[
                styles.goldLineWrapper,
                { transform: [{ scaleX: goldLineScaleX }] },
              ]}
            >
              <LinearGradient
                colors={[
                  'rgba(255, 224, 102, 0)',
                  '#FACC15',
                  '#FFF8C9',
                  '#FACC15',
                  'rgba(255, 224, 102, 0)',
                ]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.goldLine}
              />
            </Animated.View>

            <Text style={styles.subtitle}>Calendario de Tomy</Text>
          </Animated.View>

          {/* Cuadrícula de 4 columnas */}
          <Animated.View
            style={[
              styles.grid,
              {
                gap: gridGap,
                opacity: gridOpacity,
                transform: [{ translateY: gridShiftY }, { scale: gridScale }],
              },
            ]}
          >
            {CALENDAR_DAYS.map((day) => {
              const isDateReached =
                UNLOCK_ALL_FOR_PREVIEW || activeDecDay >= day;
              const isUnlocked =
                UNLOCK_ALL_FOR_PREVIEW || Boolean(unlockedDays[day]);

              return (
                <CalendarDayCard
                  key={day}
                  day={day}
                  cardSize={cardSize}
                  isDateReached={isDateReached}
                  isUnlocked={isUnlocked}
                  onUnlock={handleUnlock}
                  onOpenGift={handleOpenGift}
                  onLockedPress={handleLockedPress}
                />
              );
            })}
          </Animated.View>

          {/* Barra discreta al final para probar fechas antes de diciembre */}
          {isSimulatedDate && (
            <View style={styles.previewBar}>
              <Text style={styles.previewText}>
                Vista prueba: {activeDecDay} de dic
              </Text>
              <View style={styles.previewActions}>
                <Pressable
                  onPress={() => handleStepPreviewDay(-1)}
                  style={styles.previewChip}
                >
                  <Text style={styles.previewChipText}>-1 día</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleStepPreviewDay(1)}
                  style={styles.previewChip}
                >
                  <Text style={styles.previewChipText}>+1 día</Text>
                </Pressable>
                <Pressable
                  onPress={handleResetDemo}
                  style={styles.previewChip}
                >
                  <Text style={styles.previewChipText}>Reiniciar</Text>
                </Pressable>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Aviso flotante cuando toca un regalo de fecha futura */}
        {Boolean(toastMessage) && (
          <Animated.View
            pointerEvents="none"
            style={[styles.toast, { opacity: toastOpacity }]}
          >
            <Ionicons name="lock-closed" size={16} color="#FDE047" />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </Animated.View>
        )}

        {/* Modal especial de carta animada para el día 6 */}
        <Day6LetterModal
          visible={selectedGiftDay === 6}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de reproductor de audio para el día 7 */}
        <Day7AudioModal
          visible={selectedGiftDay === 7}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de recuerdo fotográfico para el día 8 */}
        <Day8PhotoModal
          visible={selectedGiftDay === 8}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de juego interactivo para el día 9 */}
        <Day9GameModal
          visible={selectedGiftDay === 9}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de frase de esperanza para el día 10 */}
        <Day10HopeModal
          visible={selectedGiftDay === 10}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de premio (platanito) para el día 11 */}
        <Day11PrizeModal
          visible={selectedGiftDay === 11}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de audio matutino para el día 12 */}
        <Day12AudioModal
          visible={selectedGiftDay === 12}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial con diseño mejorado para el día 13 */}
        <Day13MessageModal
          visible={selectedGiftDay === 13}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de juego interactivo para el día 14 */}
        <Day14GameModal
          visible={selectedGiftDay === 14}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de ticket del deseo para el día 15 */}
        <Day15TicketModal
          visible={selectedGiftDay === 15}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de cita bíblica para el día 16 */}
        <Day16BibleModal
          visible={selectedGiftDay === 16}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de alarma urgente para el día 17 */}
        <Day17AlarmModal
          visible={selectedGiftDay === 17}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de noche de Steam para el día 18 */}
        <Day18SteamModal
          visible={selectedGiftDay === 18}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de canción para el día 19 */}
        <Day19AudioModal
          visible={selectedGiftDay === 19}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de cuestionario para el día 20 */}
        <Day20QuizModal
          visible={selectedGiftDay === 20}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de foto de lunes para el día 21 */}
        <Day21PhotoModal
          visible={selectedGiftDay === 21}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de buenos días para el día 22 */}
        <Day21GoodMorningModal
          visible={selectedGiftDay === 22}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de aventura para el día 23 */}
        <Day23AdventureModal
          visible={selectedGiftDay === 23}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de meme Nochebuena para el día 24 */}
        <Day24PhotoModal
          visible={selectedGiftDay === 24}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal especial de Navidad para el día 25 */}
        <Day25ChristmasModal
          visible={selectedGiftDay === 25}
          onClose={() => setSelectedGiftDay(null)}
        />

        {/* Modal al abrir un regalo desbloqueado (otros días) */}
        <Modal
          visible={
            selectedGiftDay !== null && !CUSTOM_MODAL_DAYS.has(selectedGiftDay)
          }
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedGiftDay(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalIconBadge}>
                <Ionicons name="gift" size={32} color="#FACC15" />
              </View>
              <Text style={styles.modalTitle}>
                Regalo del {selectedGiftDay} de diciembre
              </Text>
              <Text style={styles.modalBody}>
                ¡Sorpresa desbloqueada para Tomy! Aquí podrás mostrar el
                mensaje, foto o detalle especial de este día.
              </Text>
              <Pressable
                onPress={() => setSelectedGiftDay(null)}
                style={({ pressed }) => [
                  styles.modalButton,
                  pressed && styles.modalButtonPressed,
                ]}
              >
                <Text style={styles.modalButtonText}>Cerrar</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 14,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.38)',
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 34,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 22,
  },
  scriptTitle: {
    width: '100%',
    fontFamily: 'GreatVibes',
    fontSize: 60,
    lineHeight: 82,
    paddingVertical: 4,
    includeFontPadding: true,
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.22)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  scriptSecond: {
    marginTop: -26,
  },
  goldLineWrapper: {
    width: '84%',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 14,
  },
  goldLine: {
    width: '100%',
    height: 3.5,
    borderRadius: 99,
  },
  subtitle: {
    fontFamily: 'Chewy',
    fontSize: 28,
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.4,
    textShadowColor: 'rgba(0, 0, 0, 0.22)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  previewBar: {
    marginTop: 22,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    alignItems: 'center',
    gap: 8,
  },
  previewText: {
    color: 'rgba(255, 245, 230, 0.85)',
    fontSize: 12,
    fontWeight: '600',
  },
  previewActions: {
    flexDirection: 'row',
    gap: 8,
  },
  previewChip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  previewChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  toast: {
    position: 'absolute',
    bottom: 26,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(32, 6, 6, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.4)',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
  },
  toastText: {
    color: '#FFFDF8',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.62)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 24,
    backgroundColor: '#961212',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 204, 21, 0.55)',
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  modalIconBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontFamily: 'Chewy',
    fontSize: 23,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  modalBody: {
    color: '#FFEFE5',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  modalButton: {
    marginTop: 6,
    backgroundColor: '#FACC15',
    paddingVertical: 11,
    paddingHorizontal: 32,
    borderRadius: 999,
  },
  modalButtonPressed: {
    backgroundColor: '#EAB308',
    transform: [{ scale: 0.97 }],
  },
  modalButtonText: {
    color: '#4A0714',
    fontSize: 16,
    fontWeight: '800',
  },
});
