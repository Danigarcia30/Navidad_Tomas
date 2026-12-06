import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { shareCardPhoto } from '../utils/shareCardPhoto';

const QUESTIONS = [
  '¿Cuál es el mejor juego que has jugado?',
  '¿Qué es algo que siempre quisiste tener de niño y nunca te compraron?',
  '¿Cuál es tu canción favorita?',
  '¿Cuál es el mejor cumplido que te han hecho en tu vida?',
  '¿Qué superpoder o habilidad de un personaje ficticio te gustaría tener en la vida real?',
];

export default function Day20QuizModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {visible ? <Day20QuizContent onClose={onClose} /> : null}
    </Modal>
  );
}

function Day20QuizContent({ onClose }) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(350, screenWidth - 32);
  const summaryCardRef = useRef(null);

  const [answers, setAnswers] = useState(() => QUESTIONS.map(() => ''));
  const [showSummary, setShowSummary] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState('');

  const handleChangeAnswer = (index, text) => {
    setValidationError('');
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = text;
      return next;
    });
  };

  const handlePreviewSummary = () => {
    const hasEmpty = answers.some((a) => a.trim().length === 0);
    if (hasEmpty) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
        () => {}
      );
      setValidationError('Responde las 5 preguntas antes de continuar.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );
    setValidationError('');
    setShowSummary(true);
  };

  const handleSharePhoto = async () => {
    if (isSharing) {
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setShareError('');
    setIsSharing(true);

    const result = await shareCardPhoto(
      summaryCardRef,
      'Enviar cuestionario por WhatsApp'
    );
    if (!result.ok) {
      setShareError(result.error);
    }
    setIsSharing(false);
  };

  if (showSummary) {
    return (
      <SafeAreaView style={styles.summaryRoot}>
        <ScrollView
          contentContainerStyle={styles.summaryScroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Tarjeta capturable con todas las preguntas y respuestas */}
          <View
            ref={summaryCardRef}
            collapsable={false}
            style={[styles.captureCard, { width: cardWidth }]}
          >
            <View style={styles.summaryHeader}>
              <Ionicons name="sparkles" size={18} color="#FACC15" />
              <Text style={styles.summaryDayTag}>20 de diciembre</Text>
              <Ionicons name="sparkles" size={18} color="#FACC15" />
            </View>

            <Text style={styles.summaryTitle}>Mini Cuestionario</Text>

            <View style={styles.summaryList}>
              {QUESTIONS.map((q, idx) => (
                <View key={idx} style={styles.summaryItem}>
                  <Text style={styles.summaryQuestion}>
                    {idx + 1}. {q}
                  </Text>
                  <Text style={styles.summaryAnswer}>
                    {answers[idx].trim()}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.summaryActions, { width: cardWidth }]}>
            <Pressable
              onPress={handleSharePhoto}
              disabled={isSharing}
              accessibilityRole="button"
              accessibilityLabel="Compartir foto del cuestionario por WhatsApp"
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
                {isSharing ? 'Generando foto...' : 'Enviar foto por WhatsApp'}
              </Text>
            </Pressable>

            {Boolean(shareError) && (
              <Text style={styles.errorText}>{shareError}</Text>
            )}

            <View style={styles.secondaryRow}>
              <Pressable
                onPress={() => setShowSummary(false)}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.secondaryButtonPressed,
                ]}
              >
                <Ionicons name="pencil" size={16} color="#FFFDF8" />
                <Text style={styles.secondaryButtonText}>Editar</Text>
              </Pressable>

              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.secondaryButtonPressed,
                ]}
              >
                <Text style={styles.secondaryButtonText}>Cerrar</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.formRoot}>
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.formHeader}>
          <View>
            <Text style={styles.dayLabel}>Regalo del 20 de diciembre</Text>
            <Text style={styles.formTitle}>Mini Cuestionario</Text>
          </View>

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
        </View>

        <ScrollView
          contentContainerStyle={styles.formScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {QUESTIONS.map((question, idx) => (
            <View key={idx} style={styles.questionCard}>
              <Text style={styles.questionText}>
                {idx + 1}. {question}
              </Text>
              <TextInput
                value={answers[idx]}
                onChangeText={(text) => handleChangeAnswer(idx, text)}
                placeholder="Escribe tu respuesta aquí..."
                placeholderTextColor="#A88E7B"
                multiline
                style={styles.input}
                textAlignVertical="top"
              />
            </View>
          ))}

          {Boolean(validationError) && (
            <Text style={styles.validationText}>{validationError}</Text>
          )}

          <Pressable
            onPress={handlePreviewSummary}
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.submitButtonPressed,
            ]}
          >
            <Ionicons name="camera" size={20} color="#4A0714" />
            <Text style={styles.submitButtonText}>
              Generar tarjeta para WhatsApp
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  formRoot: {
    flex: 1,
    backgroundColor: '#7A0A0A',
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(250, 204, 21, 0.3)',
  },
  dayLabel: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  formTitle: {
    fontFamily: 'GreatVibes',
    fontSize: 34,
    lineHeight: 42,
    color: '#FFFFFF',
  },
  topCloseBtn: {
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
  formScroll: {
    padding: 18,
    paddingBottom: 34,
    gap: 14,
  },
  questionCard: {
    backgroundColor: '#FFFDF6',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E7D1AD',
    padding: 14,
    gap: 8,
  },
  questionText: {
    color: '#7F1D1D',
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#FDF6E7',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DFC5A0',
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 56,
    color: '#3F2E26',
    fontSize: 14.5,
    lineHeight: 20,
  },
  validationText: {
    color: '#FDE047',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  submitButton: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FACC15',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonPressed: {
    backgroundColor: '#EAB308',
    transform: [{ scale: 0.98 }],
  },
  submitButtonText: {
    color: '#4A0714',
    fontSize: 16,
    fontWeight: '800',
  },
  summaryRoot: {
    flex: 1,
    backgroundColor: 'rgba(18, 4, 8, 0.92)',
  },
  summaryScroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 16,
  },
  captureCard: {
    backgroundColor: '#8E1010',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#FACC15',
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  summaryDayTag: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  summaryTitle: {
    fontFamily: 'GreatVibes',
    fontSize: 34,
    lineHeight: 42,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  summaryList: {
    width: '100%',
    gap: 8,
  },
  summaryItem: {
    backgroundColor: '#FFFDF6',
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E7D1AD',
    gap: 3,
  },
  summaryQuestion: {
    color: '#991B1B',
    fontSize: 12.5,
    fontWeight: '800',
    lineHeight: 17,
  },
  summaryAnswer: {
    color: '#3F2E26',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
  summaryActions: {
    gap: 10,
    alignItems: 'center',
  },
  whatsappButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#25D366',
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 999,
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
    fontSize: 15.5,
    fontWeight: '800',
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 13,
    textAlign: 'center',
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 999,
  },
  secondaryButtonPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
  },
  secondaryButtonText: {
    color: '#FFFDF8',
    fontSize: 14.5,
    fontWeight: '700',
  },
});
