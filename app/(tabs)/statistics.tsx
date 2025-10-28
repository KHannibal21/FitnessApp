import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Alert
} from 'react-native';
import { useFitnessData } from '@/hooks/useFitnessData';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function StatisticsScreen() {
  const {
    steps,
    water,
    workouts,
    calories,
    resetAllData,
    reloadData,
    weeklyHistory,
    allWorkoutsHistory, // ← ДОБАВИЛ для истории тренировок
    weeklyCalories, // ← ДОБАВИЛ для калорий за неделю
    getTodayWorkouts // ← ДОБАВИЛ
  } = useFitnessData();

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

  // Используем weeklyHistory из хука
  const weeklyData = weeklyHistory;
  const maxSteps = Math.max(...weeklyData.map(item => item.steps), 1);

  // Статистика за 7 дней (из истории)
  const totalWorkoutsLast7Days = allWorkoutsHistory.length;
  const totalCaloriesLast7Days = weeklyCalories;

  // Сегодняшние тренировки из хука
  const todayWorkouts = getTodayWorkouts();

  // Достижения считаются от сегодняшних данных (не из истории)
  const goalAchievement = Math.round((steps / 5000) * 100);
  const waterAchievement = Math.round((water / 2000) * 100);

  // Функция для сброса данных
  const handleResetData = () => {
    Alert.alert(
      'Деректерді қалпына келтіру',
      'Барлық деректер жойылады. Жалғастырасыз ба?',
      [
        { text: 'Болдырмау', style: 'cancel' },
        {
          text: 'Иә, жою',
          style: 'destructive',
          onPress: () => {
            resetAllData();
            Alert.alert('Сәтті', 'Барлық деректер қалпына келтірілді');
          }
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Статистика</Text>
        <Text style={styles.headerSubtitle}>Соңғы 7 күндегі белсенділігіңіз</Text>
      </View>

      {/* Основная статистика */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Бүгінгі көрсеткіштер</Text>
        <View style={styles.mainStats}>
          <View style={styles.mainStatItem}>
            <Text style={styles.mainStatValue}>{steps.toLocaleString()}</Text>
            <Text style={styles.mainStatLabel}>Қадамдар</Text>
            <Text style={styles.mainStatSubLabel}>
              {goalAchievement}% мақсатқа
            </Text>
          </View>
          <View style={styles.mainStatItem}>
            <Text style={styles.mainStatValue}>{water} мл</Text>
            <Text style={styles.mainStatLabel}>Су</Text>
            <Text style={styles.mainStatSubLabel}>
              {waterAchievement}% мақсатқа
            </Text>
          </View>
          <View style={styles.mainStatItem}>
            <Text style={styles.mainStatValue}>{todayWorkouts.length}</Text>
            <Text style={styles.mainStatLabel}>Жаттығу</Text>
            <Text style={styles.mainStatSubLabel}>Бүгін</Text>
          </View>
        </View>
      </View>

      {/* Steps Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Қадамдар статистикасы</Text>
        <View style={styles.chartContainer}>
          {weeklyData.map((item, index) => (
            <View key={index} style={styles.chartColumn}>
              <View style={styles.chartBarContainer}>
                <View
                  style={[
                    styles.chartBar,
                    {
                      height: `${(item.steps / Math.max(maxSteps, 1)) * 80}%`,
                      backgroundColor: item.isToday ? '#4CAF50' : '#81C784'
                    }
                  ]}
                />
              </View>
              <Text style={[
                styles.chartLabel,
                item.isToday && styles.todayLabel
              ]}>
                {item.day}
              </Text>
              <Text style={styles.chartValue}>
                {item.steps > 1000 ? `${Math.round(item.steps/1000)}к` : item.steps}
              </Text>
            </View>
          ))}
        </View>
        <Text style={styles.chartNote}>
          * Соңғы 7 күндегі қадамдар көрсетілген
        </Text>
      </View>

      {/* Workout Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Жаттығу статистикасы</Text>
        <View style={styles.workoutStats}>
          {weeklyData.map((item, index) => (
            <View key={index} style={styles.workoutDay}>
              <Text style={[
                styles.workoutDayLabel,
                item.isToday && styles.todayLabel
              ]}>
                {item.day}
              </Text>
              <View style={styles.workoutDots}>
                {[...Array(3)].map((_, dotIndex) => (
                  <View
                    key={dotIndex}
                    style={[
                      styles.workoutDot,
                      dotIndex < item.workouts && styles.workoutDotActive
                    ]}
                  />
                ))}
              </View>
              <Text style={styles.workoutCount}>{item.workouts}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Summary Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Соңғы 7 күндегі жиынтық</Text>
        <View style={styles.summaryGrid}>
          {/* Тренировки за 7 дней */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{totalWorkoutsLast7Days}</Text>
            <Text style={styles.summaryLabel}>Жаттығу саны</Text>
          </View>

          {/* Калории за 7 дней - ИСПРАВЛЕНО */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {weeklyData.reduce((total, day) => total + (day.calories || 0), 0)}
            </Text>
            <Text style={styles.summaryLabel}>Жеңілген калория</Text>
          </View>

          {/* Шаги за 7 дней */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {weeklyData.reduce((total, day) => total + (day.steps || 0), 0).toLocaleString()}
            </Text>
            <Text style={styles.summaryLabel}>Қадамдар</Text>
          </View>

          {/* Вода за 7 дней */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {Math.round(weeklyData.reduce((total, day) => total + (day.water || 0), 0) / 1000)}л
            </Text>
            <Text style={styles.summaryLabel}>Су ішілді</Text>
          </View>
        </View>
      </View>

      {/* Достижения */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Күнделікті жетістіктер</Text>
        <Text style={styles.achievementsNote}>
          * Жетістіктер әр күні таңертең нөлге қайтарылады
        </Text>
        <View style={styles.achievements}>
          <View style={[styles.achievement, steps >= 5000 && styles.achievementCompleted]}>
            <Text style={styles.achievementIcon}>👣</Text>
            <View style={styles.achievementInfo}>
              <Text style={styles.achievementTitle}>5,000 қадам</Text>
              <Text style={styles.achievementDescription}>Күніне 5к қадам жасау</Text>
            </View>
            <Text style={styles.achievementStatus}>
              {steps >= 5000 ? '✅' : `${steps}/5000`}
            </Text>
          </View>

          <View style={[styles.achievement, water >= 2000 && styles.achievementCompleted]}>
            <Text style={styles.achievementIcon}>💧</Text>
            <View style={styles.achievementInfo}>
              <Text style={styles.achievementTitle}>2 литр су</Text>
              <Text style={styles.achievementDescription}>Күніне 2л су ішу</Text>
            </View>
            <Text style={styles.achievementStatus}>
              {water >= 2000 ? '✅' : `${water}/2000`}
            </Text>
          </View>

          <View style={[styles.achievement, todayWorkouts.length >= 3 && styles.achievementCompleted]}>
            <Text style={styles.achievementIcon}>💪</Text>
            <View style={styles.achievementInfo}>
              <Text style={styles.achievementTitle}>3 жаттығу</Text>
              <Text style={styles.achievementDescription}>Күніне 3 жаттығу</Text>
            </View>
            <Text style={styles.achievementStatus}>
              {todayWorkouts.length >= 3 ? '✅' : `${todayWorkouts.length}/3`}
            </Text>
          </View>
        </View>
      </View>

      {/* Кнопка сброса данных */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Баптаулар</Text>
        <TouchableOpacity style={styles.resetButton} onPress={handleResetData}>
          <Text style={styles.resetButtonText}>Барлық деректерді қалпына келтіру</Text>
        </TouchableOpacity>
        <Text style={styles.resetWarning}>
          Барлық қадамдар, су, жаттығулар және калориялар жойылады
        </Text>
      </View>
    </ScrollView>
  );
}

// Стили с небольшими добавлениями
const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: -20,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    flexGrow: 1,
    paddingBottom: 20,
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
  section: {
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  mainStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mainStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  mainStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  mainStatLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  mainStatSubLabel: {
    fontSize: 12,
    color: '#666',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 200,
  },
  chartColumn: {
    alignItems: 'center',
    flex: 1,
  },
  chartBarContainer: {
    height: 150,
    justifyContent: 'flex-end',
    marginBottom: 10,
  },
  chartBar: {
    width: 20,
    borderRadius: 10,
    minHeight: 10,
  },
  chartLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  todayLabel: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  chartValue: {
    fontSize: 10,
    color: '#999',
  },
  chartNote: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  workoutStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  workoutDay: {
    alignItems: 'center',
  },
  workoutDayLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10,
  },
  workoutDots: {
    flexDirection: 'column',
    gap: 4,
    marginBottom: 5,
  },
  workoutDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
  },
  workoutDotActive: {
    backgroundColor: '#4CAF50',
  },
  workoutCount: {
    fontSize: 12,
    color: '#666',
    fontWeight: 'bold',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryCard: {
    width: '48%',
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  achievements: {
    gap: 10,
    marginTop: 10,
  },
  achievementsNote: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 10,
    textAlign: 'center',
  },
  achievement: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    opacity: 0.6,
  },
  achievementCompleted: {
    backgroundColor: '#E8F5E8',
    opacity: 1,
  },
  achievementIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  achievementDescription: {
    fontSize: 12,
    color: '#666',
  },
  achievementStatus: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  resetButton: {
    backgroundColor: '#ff4444',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  resetButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resetWarning: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 16,
  },
});