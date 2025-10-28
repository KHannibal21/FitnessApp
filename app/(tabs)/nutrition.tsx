import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Switch,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFitnessData } from '@/hooks/useFitnessData';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Meal = {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
  completed: boolean;
};

type NutritionPlan = {
  id: string;
  title: string;
  description: string;
  dailyCalories: number;
  meals: Meal[];
};


export default function NutritionScreen() {
  const { water, addWater, reloadData, todayMeals } = useFitnessData();
  const [selectedPlan, setSelectedPlan] = useState<NutritionPlan | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [calorieGoal, setCalorieGoal] = useState(2000);
  const [reminders, setReminders] = useState(true);
  const [displayMeals, setDisplayMeals] = useState<Meal[]>([]);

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

  useEffect(() => {
    if (todayMeals && todayMeals.length > 0) {
      setDisplayMeals(todayMeals);
    } else {
      // Если todayMeals пустые - используем первый план по умолчанию
      setDisplayMeals([...nutritionPlans[0].meals]);
    }
  }, [todayMeals]);

  useEffect(() => {
    loadSettings();
  }, []);

  const nutritionPlans: NutritionPlan[] = [
    {
      id: '1',
      title: 'Салмақ жоғалту',
      description: 'Төмен калориялы тамақтану жоспары',
      dailyCalories: 1500,
      meals: [
        { id: '1', name: 'Таңғы ас', calories: 300, protein: 20, carbs: 35, fat: 8, time: '08:00', completed: false },
        { id: '2', name: 'Түскі ас', calories: 400, protein: 25, carbs: 45, fat: 12, time: '13:00', completed: false },
        { id: '3', name: 'Қосымша тамақ', calories: 300, protein: 15, carbs: 30, fat: 10, time: '16:00', completed: false },
        { id: '4', name: 'Кешкі ас', calories: 500, protein: 30, carbs: 40, fat: 15, time: '19:00', completed: false },
      ]
    },
    {
      id: '2',
      title: 'Бұлшықет қосу',
      description: 'Жоғары протеинді жоспар',
      dailyCalories: 2500,
      meals: [
        { id: '1', name: 'Таңғы ас', calories: 500, protein: 35, carbs: 50, fat: 15, time: '08:00', completed: false },
        { id: '2', name: 'Ас аралық', calories: 400, protein: 25, carbs: 35, fat: 12, time: '11:00', completed: false },
        { id: '3', name: 'Түскі ас', calories: 600, protein: 40, carbs: 60, fat: 18, time: '13:00', completed: false },
        { id: '4', name: 'Ас аралық', calories: 300, protein: 20, carbs: 25, fat: 10, time: '16:00', completed: false },
        { id: '5', name: 'Кешкі ас', calories: 700, protein: 45, carbs: 55, fat: 20, time: '19:00', completed: false },
      ]
    },
    {
      id: '3',
      title: 'Денсаулықты сақтау',
      description: 'Теңгерімді тамақтану',
      dailyCalories: 2000,
      meals: [
        { id: '1', name: 'Таңғы ас', calories: 400, protein: 25, carbs: 45, fat: 12, time: '08:00', completed: false },
        { id: '2', name: 'Ас аралық', calories: 250, protein: 15, carbs: 25, fat: 8, time: '11:00', completed: false },
        { id: '3', name: 'Түскі ас', calories: 500, protein: 30, carbs: 50, fat: 15, time: '13:00', completed: false },
        { id: '4', name: 'Ас аралық', calories: 250, protein: 15, carbs: 25, fat: 8, time: '16:00', completed: false },
        { id: '5', name: 'Кешкі ас', calories: 600, protein: 35, carbs: 45, fat: 18, time: '19:00', completed: false },
      ]
    }
  ];

  const loadSettings = async () => {
    try {
      const savedCalorieGoal = await AsyncStorage.getItem('calorieGoal');
      const savedReminders = await AsyncStorage.getItem('reminders');

      if (savedCalorieGoal) setCalorieGoal(parseInt(savedCalorieGoal));
      if (savedReminders) setReminders(JSON.parse(savedReminders));
    } catch (error) {
      console.log('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem('calorieGoal', calorieGoal.toString());
      await AsyncStorage.setItem('reminders', JSON.stringify(reminders));
      Alert.alert('Сақталды', 'Баптаулар сәтті сақталды');
    } catch (error) {
      Alert.alert('Қате', 'Баптауларды сақтау кезінде қате пайда болды');
    }
  };

  // Функция переключения выполнения приема пищи
  const toggleMealCompletion = async (mealId: string) => {
    try {
      const updatedMeals = displayMeals.map(meal =>
        meal.id === mealId ? { ...meal, completed: !meal.completed } : meal
      );

      // Сохраняем в AsyncStorage
      await AsyncStorage.setItem('todayMeals', JSON.stringify(updatedMeals));
      // Обновляем локальное состояние
      setDisplayMeals(updatedMeals);
      // Обновляем данные через хук
      await reloadData();
    } catch (error) {
      console.log('Error toggling meal completion:', error);
    }
  };

  // Функция выбора плана питания
  const selectPlan = async (plan: NutritionPlan) => {
    try {
      const planMeals = [...plan.meals];

      // УСТАНАВЛИВАЕМ НОВУЮ ЦЕЛЬ КАЛОРИЙ ИЗ ПЛАНА
      setCalorieGoal(plan.dailyCalories);

      // Сохраняем новую цель в настройки
      await AsyncStorage.setItem('calorieGoal', plan.dailyCalories.toString());

      await AsyncStorage.setItem('todayMeals', JSON.stringify(planMeals));
      setDisplayMeals(planMeals);
      await reloadData();
      setModalVisible(false);
      Alert.alert('Таңдалды', `${plan.title} жоспары белсендірілді. Калория мақсаты ${plan.dailyCalories} болды.`);
    } catch (error) {
      console.log('Error selecting plan:', error);
      Alert.alert('Қате', 'Жоспарды таңдау кезінде қате пайда болды');
    }
  };

  const viewPlanDetails = (plan: NutritionPlan) => {
    setSelectedPlan(plan);
    setModalVisible(true);
  };

  const totalCaloriesConsumed = displayMeals
    .filter(meal => meal.completed)
    .reduce((sum, meal) => sum + meal.calories, 0);

  const progressPercentage = Math.min((totalCaloriesConsumed / calorieGoal) * 100, 100);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Тамақтану жоспары</Text>
        <Text style={styles.headerSubtitle}>
          {totalCaloriesConsumed} / {calorieGoal} калория
        </Text>
      </View>

      {/* Прогресс калорий */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Калория прогрессі</Text>
        <View style={styles.calorieProgress}>
          <View style={styles.calorieInfo}>
            <Text style={styles.calorieAmount}>{totalCaloriesConsumed}</Text>
            <Text style={styles.calorieGoal}>Мақсат: {calorieGoal} кал</Text>
          </View>
          <Text style={styles.caloriePercentage}>{Math.round(progressPercentage)}%</Text>
        </View>
        <View style={styles.calorieProgressBar}>
          <View style={[styles.calorieProgressFill, { width: `${progressPercentage}%` }]} />
        </View>
      </View>

      {/* Водный трекер */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Су ішу</Text>
        <View style={styles.waterTracker}>
          <View style={styles.waterInfo}>
            <Text style={styles.waterAmount}>{water} мл</Text>
            <Text style={styles.waterGoal}>Мақсат: 2000 мл</Text>
          </View>
          <TouchableOpacity style={styles.waterButton} onPress={() => addWater()}>
            <Text style={styles.waterButtonText}>+ 250 мл</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.waterProgress}>
          <View style={[styles.waterProgressFill, { width: `${(water / 2000) * 100}%` }]} />
        </View>
      </View>

      {/* Сегодняшние приемы пищи - используем displayMeals */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Бүгінгі тамақтану</Text>
        <View style={styles.mealsContainer}>
          {displayMeals.map((meal) => (
            <TouchableOpacity
              key={meal.id}
              style={[styles.mealCard, meal.completed && styles.mealCardCompleted]}
              onPress={() => toggleMealCompletion(meal.id)}
            >
              <View style={styles.mealHeader}>
                <Text style={styles.mealName}>{meal.name}</Text>
                <Text style={styles.mealTime}>{meal.time}</Text>
              </View>
              <View style={styles.mealDetails}>
                <Text style={styles.mealCalories}>{meal.calories} кал</Text>
                <View style={styles.macros}>
                  <Text style={styles.macro}>П: {meal.protein}g</Text>
                  <Text style={styles.macro}>К: {meal.carbs}g</Text>
                  <Text style={styles.macro}>М: {meal.fat}g</Text>
                </View>
              </View>
              <View style={[styles.mealCheck, meal.completed && styles.mealCheckCompleted]}>
                <Text style={styles.mealCheckText}>{meal.completed ? '✓' : ''}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Планы питания */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Тамақтану жоспарлары</Text>
        {nutritionPlans.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            style={styles.planCard}
            onPress={() => viewPlanDetails(plan)}
          >
            <View style={styles.planInfo}>
              <Text style={styles.planTitle}>{plan.title}</Text>
              <Text style={styles.planDescription}>{plan.description}</Text>
              <Text style={styles.planCalories}>Күніне {plan.dailyCalories} калория</Text>
            </View>
            <View style={styles.planArrow}>
              <Text style={styles.planArrowText}>›</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Модальное окно плана питания */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        statusBarTranslucent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <SafeAreaView style={styles.modalContent}>
            {selectedPlan && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedPlan.title}</Text>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.closeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.modalBody}
                  contentContainerStyle={styles.modalBodyContent}
                  showsVerticalScrollIndicator={false}
                >
                  <Text style={styles.modalDescription}>
                    {selectedPlan.description}
                  </Text>

                  <Text style={styles.mealsTitle}>Тағамдар тізімі:</Text>
                  {selectedPlan.meals.map((meal) => (
                    <View key={meal.id} style={styles.mealDetailCard}>
                      <View style={styles.mealDetailHeader}>
                        <Text style={styles.mealDetailName}>{meal.name}</Text>
                        <Text style={styles.mealDetailTime}>{meal.time}</Text>
                      </View>
                      <Text style={styles.mealDetailCalories}>
                        {meal.calories} калория
                      </Text>
                      <View style={styles.mealDetailMacros}>
                        <View style={styles.macroDetail}>
                          <Text style={styles.macroLabel}>Протеин</Text>
                          <Text style={styles.macroValue}>{meal.protein}g</Text>
                        </View>
                        <View style={styles.macroDetail}>
                          <Text style={styles.macroLabel}>Көмірсу</Text>
                          <Text style={styles.macroValue}>{meal.carbs}g</Text>
                        </View>
                        <View style={styles.macroDetail}>
                          <Text style={styles.macroLabel}>Май</Text>
                          <Text style={styles.macroValue}>{meal.fat}g</Text>
                        </View>
                      </View>
                    </View>
                  ))}

                  <TouchableOpacity
                    style={styles.selectPlanButton}
                    onPress={() => selectPlan(selectedPlan)}
                  >
                    <Text style={styles.selectPlanButtonText}>Осы жоспарды таңдау</Text>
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
    marginBottom: 15,
  },
  waterTracker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  waterInfo: {
    flex: 1,
  },
  waterAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  waterGoal: {
    fontSize: 14,
    color: '#666',
  },
  waterButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  waterButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  waterProgress: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  waterProgressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  mealsContainer: {
    gap: 10,
  },
  mealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
  },
  mealHeader: {
    flex: 1,
  },
  mealName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  mealTime: {
    fontSize: 14,
    color: '#666',
  },
  mealDetails: {
    alignItems: 'flex-end',
    marginRight: 15,
  },
  mealCalories: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  macros: {
    flexDirection: 'row',
    gap: 8,
  },
  macro: {
    fontSize: 12,
    color: '#666',
  },
  mealCheck: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealCheckText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  planInfo: {
    flex: 1,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  planDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  planCalories: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  planArrow: {
    padding: 5,
  },
  planArrowText: {
    fontSize: 20,
    color: '#666',
  },
  settings: {
    gap: 25,
  },
  calorieSetting: {
    gap: 15,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  calorieDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    backgroundColor: '#f8f8f8',
    padding: 20,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  calorieValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  calorieUnit: {
    fontSize: 16,
    color: '#666',
    marginLeft: 5,
  },
  calorieMainButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  calorieMainButton: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  calorieMainButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  calorieButtonSubtext: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  calorieAdjustButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  calorieAdjustButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  calorieAdjustButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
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
    maxHeight: '90%', // ← Изменил с height на maxHeight
    minHeight: '60%', // ← Добавил минимальную высоту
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
    paddingBottom: 40, // ← Увеличил отступ снизу
  },
  modalDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  mealsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  mealDetailCard: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  mealDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  mealDetailName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  mealDetailTime: {
    fontSize: 14,
    color: '#666',
  },
  mealDetailCalories: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  mealDetailMacros: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroDetail: {
    alignItems: 'center',
  },
  macroLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  macroValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  selectPlanButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    margin: 20,
    marginBottom: 30, // ← Добавил дополнительный отступ
  },
  selectPlanButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  calorieProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  calorieInfo: {
    flex: 1,
  },
  calorieAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  calorieGoal: {
    fontSize: 14,
    color: '#666',
  },
  caloriePercentage: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  calorieProgressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  calorieProgressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  mealCardCompleted: {
    backgroundColor: '#E8F5E8',
  },
  mealCheckCompleted: {
    backgroundColor: '#4CAF50',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});