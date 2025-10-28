import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFitnessData } from '@/hooks/useFitnessData';
import { useFocusEffect } from '@react-navigation/native';

export default function WorkoutScreen() {
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const { addWorkout, reloadData, getTodayWorkouts } = useFitnessData();


  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchData = async () => {
        await reloadData();
      };

      fetchData();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const workoutsData = [
    {
      id: 1,
      title: 'Жеңіл кардио',
      duration: '20 мин',
      difficulty: 'Бастауыш',
      calories: 150,
      image: '🏃',
      description: 'Жеңіл кардио жаттығулары жүрек-қан тамырлары жүйесін нығайтады',
      exercises: ['Жүгіру - 5 мин', 'Атланғы - 5 мин', 'Велосипед - 5 мин', 'Секіру - 5 мин']
    },
    {
      id: 2,
      title: 'Күш жаттығулары',
      duration: '30 мин',
      difficulty: 'Орташа',
      calories: 250,
      image: '💪',
      description: 'Бұлшықеттерді нығайтатын негізгі жаттығулар',
      exercises: ['Приседания - 3x15', 'Отжимания - 3x12', 'Планка - 3x1мин', 'Бурпи - 3x10']
    },
    {
      id: 3,
      title: 'Йога',
      duration: '25 мин',
      difficulty: 'Бастауыш',
      calories: 120,
      image: '🧘',
      description: 'Иық пен арқа бұлшықеттерін сергітетін йога комплексі',
      exercises: ['Сурья намаскар - 5 цикл', 'Дереза тұрған асаналар - 10 мин', 'Отырған асаналар - 10 мин']
    },
  ];

  const startWorkout = (workout) => {
    setSelectedWorkout(workout);
    setModalVisible(true);
  };

  const completeWorkout = async (workout) => {
    try {
      const success = await addWorkout({
        title: workout.title,
        duration: workout.duration,
        calories: workout.calories,
        type: workout.difficulty
      });

      if (success) {
        setModalVisible(false);
        // ПЕРЕЗАГРУЖАЕМ ДАННЫЕ ЧТОБЫ ОБНОВИТЬ СТАТИСТИКУ
        await reloadData();
        Alert.alert(
          'Табысты!',
          `${workout.title} жаттығуы аяқталды! ${workout.calories} калория жанды.`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Қате', 'Жаттығуды сақтау кезінде қате пайда болды');
      }
    } catch (error) {
      console.log('Error completing workout:', error);
      Alert.alert('Қате', 'Жаттығуды сақтау кезінде қате пайда болды');
    }
  };

  // Используем функцию из хука для сегодняшних тренировок
  const todayWorkouts = getTodayWorkouts();

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Жаттығу бағдарламалары</Text>
        <Text style={styles.headerSubtitle}>
          Бүгін {todayWorkouts.length} жаттығу аяқталды
        </Text>
      </View>

      {workoutsData.map((workout) => (
        <TouchableOpacity
          key={workout.id}
          style={styles.workoutCard}
          onPress={() => startWorkout(workout)}
        >
          <View style={styles.workoutHeader}>
            <Text style={styles.workoutIcon}>{workout.image}</Text>
            <View style={styles.workoutInfo}>
              <Text style={styles.workoutTitle}>{workout.title}</Text>
              <Text style={styles.workoutDescription}>{workout.description}</Text>
            </View>
          </View>

          <View style={styles.workoutDetails}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Уақыты</Text>
              <Text style={styles.detailValue}>{workout.duration}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Қиындығы</Text>
              <Text style={[styles.detailValue, styles[workout.difficulty]]}>
                {workout.difficulty}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Калория</Text>
              <Text style={styles.detailValue}>{workout.calories}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => startWorkout(workout)}
          >
            <Text style={styles.startButtonText}>Бастау</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}

      {/* Модальное окно тренировки */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        statusBarTranslucent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <SafeAreaView style={styles.modalContent}>
            {selectedWorkout && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedWorkout.title}</Text>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.closeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.modalBody}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.modalBodyContent}
                >
                  <Text style={styles.modalDescription}>
                    {selectedWorkout.description}
                  </Text>

                  <Text style={styles.exercisesTitle}>Жаттығулар тізімі:</Text>
                  {selectedWorkout.exercises.map((exercise, index) => (
                    <View key={index} style={styles.exerciseItem}>
                      <Text style={styles.exerciseNumber}>{index + 1}</Text>
                      <Text style={styles.exerciseText}>{exercise}</Text>
                    </View>
                  ))}

                  <View style={styles.workoutInfoCard}>
                    <Text style={styles.workoutInfoTitle}>Жаттығу ақпараты:</Text>
                    <View style={styles.workoutInfoDetails}>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Ұзақтығы:</Text>
                        <Text style={styles.infoValue}>{selectedWorkout.duration}</Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Қиындығы:</Text>
                        <Text style={[styles.infoValue, styles[selectedWorkout.difficulty]]}>
                          {selectedWorkout.difficulty}
                        </Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Жанатын калория:</Text>
                        <Text style={styles.infoValue}>{selectedWorkout.calories} кал</Text>
                      </View>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.startWorkoutButton}
                    onPress={() => completeWorkout(selectedWorkout)}
                  >
                    <Text style={styles.startWorkoutButtonText}>
                      Жаттығуды аяқтау (+{selectedWorkout.calories} кал)
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </>
            )}
          </SafeAreaView>
        </View>
      </Modal>
    </ScrollView>
  );
}

// Стили с небольшими добавлениями
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    flexGrow: 1,
    paddingBottom: 20,
    marginTop: -20,
    minHeight: '100%',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
  },
  workoutCard: {
    backgroundColor: 'white',
    margin: 15,
    marginBottom: 10,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  workoutIcon: {
    fontSize: 40,
    marginRight: 15,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  workoutDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  workoutDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  Бастауыш: {
    color: '#4CAF50',
  },
  Орташа: {
    color: '#FF9800',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  startButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    minHeight: '50%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666',
  },
  modalBody: {
    flex: 1,
    padding: 20,
  },
  modalBodyContent: {
    paddingBottom: 30, // ← Добавил отступ внизу контента
  },
  modalDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  exercisesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  exerciseNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4CAF50',
    color: 'white',
    textAlign: 'center',
    lineHeight: 24,
    marginRight: 15,
    fontWeight: 'bold',
  },
  exerciseText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  workoutInfoCard: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
    marginBottom: 10,
  },
  workoutInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  workoutInfoDetails: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  startWorkoutButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
  },
  startWorkoutButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});