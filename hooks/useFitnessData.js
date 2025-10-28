import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useFitnessData = () => {
  const [steps, setSteps] = useState(0);
  const [water, setWater] = useState(0);
  const [workouts, setWorkouts] = useState([]);
  const [calories, setCalories] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [todayMeals, setTodayMeals] = useState([]);
  const [dailyHistory, setDailyHistory] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const manageDailyData = async () => {
      try {
        const today = new Date().toDateString();
        const lastReset = await AsyncStorage.getItem('lastResetDate');

        console.log('🔄 Checking daily reset...', { lastReset, today });

        if (lastReset !== today) {
          console.log('🔄 New day detected! Managing data...');

          if (lastReset) {
            await saveDailyHistory(lastReset);
          }

          await cleanupOldHistory();

          // СБРАСЫВАЕМ ДАННЫЕ КАЖДЫЙ ДЕНЬ
          const todayWorkouts = workouts.filter(workout => {
            const workoutDate = new Date(workout.date).toDateString();
            return workoutDate === today;
          });

          // 🔴 ИСПРАВЛЕНИЕ: Сбрасываем только галочки в todayMeals
          const savedTodayMeals = await AsyncStorage.getItem('todayMeals');
          let resetMeals = [];

          if (savedTodayMeals) {
            const currentMeals = JSON.parse(savedTodayMeals);
            // Сбрасываем только completed: false, сохраняем структуру плана
            resetMeals = currentMeals.map(meal => ({
              ...meal,
              completed: false
            }));
          }

          await Promise.all([
            AsyncStorage.setItem('water', '0'),
            AsyncStorage.setItem('steps', '0'),
            AsyncStorage.setItem('todayMeals', JSON.stringify(resetMeals)), // ← Сохраняем план БЕЗ галочек
            AsyncStorage.setItem('workouts', JSON.stringify(todayWorkouts)),
            AsyncStorage.setItem('calories', '0'),
            AsyncStorage.setItem('lastResetDate', today)
          ]);

          setWater(0);
          setSteps(0);
          setTodayMeals(resetMeals); // ← Обновляем состояние
          setWorkouts(todayWorkouts);
          setCalories(0);

          console.log('✅ Daily data reset completed for:', today);
        }
      } catch (error) {
        console.log('❌ Error in daily reset:', error);
      }
    };

    manageDailyData();
    const interval = setInterval(manageDailyData, 60000);
    return () => clearInterval(interval);
  }, [steps, water, workouts, calories]);

  // СОХРАНЕНИЕ СЕГОДНЯШНИХ ДАННЫХ В ИСТОРИЮ ПРИ ИХ ИЗМЕНЕНИИ
  useEffect(() => {
    const saveTodayToHistory = async () => {
      try {
        const today = new Date().toDateString();
        await updateTodayInHistory(today);
      } catch (error) {
        console.log('❌ Error saving today to history:', error);
      }
    };

    // Сохраняем сегодняшние данные в историю при изменении
    if (!isLoading) {
      saveTodayToHistory();
    }
  }, [steps, water, workouts, calories, isLoading]);

  const updateTodayInHistory = async (date) => {
    try {
      const savedHistory = await AsyncStorage.getItem('dailyHistory');
      const history = savedHistory ? JSON.parse(savedHistory) : [];

      // Находим сегодняшние тренировки
      const todayWorkouts = workouts.filter(workout => {
        const workoutDate = new Date(workout.date).toDateString();
        return workoutDate === date;
      });

      const todayData = {
        date: date,
        steps: steps,
        water: water,
        workouts: todayWorkouts.length,
        calories: calories,
        workoutDetails: todayWorkouts
      };

      // Удаляем старые данные за сегодня (если есть) и добавляем новые
      const filteredHistory = history.filter(item => item.date !== date);
      const updatedHistory = [todayData, ...filteredHistory];

      await AsyncStorage.setItem('dailyHistory', JSON.stringify(updatedHistory));
      setDailyHistory(updatedHistory);

      console.log('💾 Today data saved to history:', date, 'Steps:', steps, 'Workouts:', todayWorkouts.length);
    } catch (error) {
      console.log('❌ Error updating today in history:', error);
    }
  };

  const saveDailyHistory = async (date) => {
  try {
    console.log('💾 Saving history for date:', date);

    // 🔴 ИСПРАВЛЕНИЕ: Загружаем СВЕЖИЕ данные из AsyncStorage
    const [
      savedWater,
      savedSteps,
      savedCalories,
      savedWorkouts
    ] = await Promise.all([
      AsyncStorage.getItem('water'),
      AsyncStorage.getItem('steps'),
      AsyncStorage.getItem('calories'),
      AsyncStorage.getItem('workouts')
    ]);

    const waterValue = savedWater ? parseInt(savedWater) : 0;
    const stepsValue = savedSteps ? parseInt(savedSteps) : 0;
    const caloriesValue = savedCalories ? parseInt(savedCalories) : 0;
    const allWorkouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];

    // Находим тренировки за указанную дату
    const dateWorkouts = allWorkouts.filter(workout => {
      const workoutDate = new Date(workout.date).toDateString();
      return workoutDate === date;
    });

    const savedHistory = await AsyncStorage.getItem('dailyHistory');
    const history = savedHistory ? JSON.parse(savedHistory) : [];

    const dailyData = {
      date: date,
      steps: stepsValue,          // ← Используем значения из хранилища
      water: waterValue,          // ← Используем значения из хранилища
      workouts: dateWorkouts.length,
      calories: caloriesValue,    // ← Используем значения из хранилища
      workoutDetails: dateWorkouts
    };

    const filteredHistory = history.filter(item => item.date !== date);
    const updatedHistory = [dailyData, ...filteredHistory];

    await AsyncStorage.setItem('dailyHistory', JSON.stringify(updatedHistory));
    setDailyHistory(updatedHistory);

    console.log('💾 History saved for:', date, {
      steps: stepsValue,
      water: waterValue,
      workouts: dateWorkouts.length,
      calories: caloriesValue
    });
  } catch (error) {
    console.log('❌ Error saving history:', error);
  }
};

  // Очистка истории старше 7 дней
  const cleanupOldHistory = async () => {
    try {
      const savedHistory = await AsyncStorage.getItem('dailyHistory');
      const savedWorkouts = await AsyncStorage.getItem('workouts');

      if (!savedHistory && !savedWorkouts) return;

      const history = savedHistory ? JSON.parse(savedHistory) : [];
      const allWorkouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Очищаем историю
      const filteredHistory = history.filter(item => {
        const itemDate = new Date(item.date);
        return itemDate >= sevenDaysAgo;
      });

      // 🔴 ДОБАВЛЯЕМ: Очищаем тренировки старше 7 дней
      const filteredWorkouts = allWorkouts.filter(workout => {
        const workoutDate = new Date(workout.date);
        return workoutDate >= sevenDaysAgo;
      });

      await Promise.all([
        AsyncStorage.setItem('dailyHistory', JSON.stringify(filteredHistory)),
        AsyncStorage.setItem('workouts', JSON.stringify(filteredWorkouts)) // ← Сохраняем очищенные тренировки
      ]);

      setDailyHistory(filteredHistory);
      setWorkouts(filteredWorkouts); // ← Обновляем состояние

      console.log('🧹 Cleaned old data:', {
        history: `${history.length} → ${filteredHistory.length}`,
        workouts: `${allWorkouts.length} → ${filteredWorkouts.length}`
      });
    } catch (error) {
      console.log('❌ Error cleaning history:', error);
    }
  };

  // Загрузка данных из хранилища
  const loadData = async () => {
    try {
      console.log('📥 Loading data from storage...');
      const [
        savedWater,
        savedWorkouts,
        savedCalories,
        savedSteps,
        savedTodayMeals,
        savedHistory
      ] = await Promise.all([
        AsyncStorage.getItem('water'),
        AsyncStorage.getItem('workouts'),
        AsyncStorage.getItem('calories'),
        AsyncStorage.getItem('steps'),
        AsyncStorage.getItem('todayMeals'),
        AsyncStorage.getItem('dailyHistory')
      ]);

      // Обновляем состояние
      if (savedWater) {
        const waterValue = parseInt(savedWater);
        setWater(isNaN(waterValue) ? 0 : waterValue);
      }

      if (savedSteps) {
        const stepsValue = parseInt(savedSteps);
        if (!isNaN(stepsValue)) {
          setSteps(stepsValue);
        }
      }

      if (savedTodayMeals) {
        try {
          const mealsData = JSON.parse(savedTodayMeals);
          setTodayMeals(Array.isArray(mealsData) ? mealsData : []);
        } catch (e) {
          console.log('Error parsing todayMeals:', e);
          setTodayMeals([]);
        }
      }

      if (savedWorkouts) {
        try {
          const workoutsData = JSON.parse(savedWorkouts);
          setWorkouts(Array.isArray(workoutsData) ? workoutsData : []);
        } catch (e) {
          console.log('Error parsing workouts:', e);
          setWorkouts([]);
        }
      }

      if (savedCalories) {
        const caloriesValue = parseInt(savedCalories);
        setCalories(isNaN(caloriesValue) ? 0 : caloriesValue);
      }

      if (savedHistory) {
        try {
          const historyData = JSON.parse(savedHistory);
          setDailyHistory(Array.isArray(historyData) ? historyData : []);
        } catch (e) {
          console.log('Error parsing history:', e);
          setDailyHistory([]);
        }
      }

    } catch (error) {
      console.log('❌ Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Получение истории за последние 7 дней
  const getWeeklyHistory = () => {
    const today = new Date();
    const weeklyData = [];

    // Создаем массив дней от понедельника до воскресенья
    const daysOrder = ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жс'];

    // Находим понедельник (начало недели)
    const monday = new Date(today);
    const dayOfWeek = today.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    monday.setDate(today.getDate() - diffToMonday);

    // Заполняем неделю с понедельника по воскресенье
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateString = date.toDateString();
      const isToday = dateString === today.toDateString();

      const historyItem = dailyHistory.find(item => item.date === dateString);

      weeklyData.push({
        date: dateString,
        day: daysOrder[i],
        steps: historyItem ? historyItem.steps : 0,
        workouts: historyItem ? historyItem.workouts : 0,
        water: historyItem ? historyItem.water : 0,
        calories: historyItem ? historyItem.calories : 0,
        workoutDetails: historyItem ? historyItem.workoutDetails : [],
        isToday: isToday
      });
    }

    return weeklyData;
  };

  // Получение общего количества калорий за 7 дней
  const getWeeklyCalories = () => {
    return dailyHistory.reduce((total, day) => total + (day.calories || 0), 0);
  };

  const getDayName = (date) => {
    const days = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'];
    return days[date.getDay()];
  };

  // Добавление шагов вручную
  const addSteps = async (stepCount = 1000) => {
    try {
      const newSteps = steps + stepCount;
      setSteps(newSteps);
      await AsyncStorage.setItem('steps', newSteps.toString());
    } catch (error) {
      console.log('Error saving steps:', error);
    }
  };

  // Сброс шагов
  const resetSteps = async () => {
    try {
      setSteps(0);
      await AsyncStorage.setItem('steps', '0');
      console.log('Steps reset to 0');
    } catch (error) {
      console.log('Error resetting steps:', error);
    }
  };

  // Сохранение воды
  const addWater = async (amount = 250) => {
    try {
      const newWater = water + amount;
      setWater(newWater);
      await AsyncStorage.setItem('water', newWater.toString());
    } catch (error) {
      console.log('Error saving water:', error);
    }
  };

  // Сброс воды
  const resetWater = async () => {
    try {
      setWater(0);
      await AsyncStorage.setItem('water', '0');
      console.log('Water reset to 0');
    } catch (error) {
      console.log('Error resetting water:', error);
    }
  };

  // Добавление тренировки
  const addWorkout = async (workout) => {
    try {
      const newWorkout = {
        id: Date.now().toString(),
        ...workout,
        date: new Date().toISOString(),
        completed: true
      };

      const newWorkouts = [...workouts, newWorkout];
      setWorkouts(newWorkouts);

      const newCalories = calories + (workout.calories || 0);
      setCalories(newCalories);

      await Promise.all([
        AsyncStorage.setItem('workouts', JSON.stringify(newWorkouts)),
        AsyncStorage.setItem('calories', newCalories.toString())
      ]);

      return true;
    } catch (error) {
      console.log('Error saving workout:', error);
      return false;
    }
  };

  // Сброс всех данных
  const resetAllData = async () => {
    try {
      // 🔴 ИСПРАВЛЕНИЕ: Сохраняем текущий план питания перед сбросом
      const savedTodayMeals = await AsyncStorage.getItem('todayMeals');
      let resetMeals = [];

      if (savedTodayMeals) {
        const currentMeals = JSON.parse(savedTodayMeals);
        // Сбрасываем только галочки, сохраняем план
        resetMeals = currentMeals.map(meal => ({
          ...meal,
          completed: false
        }));
      }

      setWater(0);
      setWorkouts([]);
      setCalories(0);
      setSteps(0);
      setTodayMeals(resetMeals); // ← Сохраняем план БЕЗ галочек
      setDailyHistory([]);

      await Promise.all([
        AsyncStorage.setItem('water', '0'),
        AsyncStorage.setItem('workouts', JSON.stringify([])),
        AsyncStorage.setItem('calories', '0'),
        AsyncStorage.setItem('steps', '0'),
        AsyncStorage.setItem('todayMeals', JSON.stringify(resetMeals)), // ← Сохраняем план БЕЗ галочек
        AsyncStorage.setItem('dailyHistory', JSON.stringify([])),
        AsyncStorage.setItem('lastResetDate', new Date().toDateString())
      ]);

      console.log('All data reset successfully (plan preserved)');
    } catch (error) {
      console.log('Error resetting data:', error);
    }
  };

  // Получение сегодняшних тренировок
  const getTodayWorkouts = () => {
    const today = new Date().toDateString();
    return workouts.filter(workout => {
      const workoutDate = new Date(workout.date).toDateString();
      return workoutDate === today;
    });
  };

  // Получение всех тренировок из истории (за 7 дней)
  const getAllWorkoutsFromHistory = () => {
    const allWorkouts = [];
    dailyHistory.forEach(day => {
      if (day.workoutDetails && day.workoutDetails.length > 0) {
        allWorkouts.push(...day.workoutDetails);
      }
    });
    return allWorkouts;
  };

  const reloadData = async () => {
    console.log('Reloading data from storage...');
    await loadData();
  };

  return {
    steps,
    water,
    workouts,
    calories,
    todayMeals,
    isLoading,
    weeklyHistory: getWeeklyHistory(),
    allWorkoutsHistory: getAllWorkoutsFromHistory(),
    weeklyCalories: getWeeklyCalories(),
    addSteps,
    addWater,
    addWorkout,
    resetSteps,
    resetWater,
    resetAllData,
    getTodayWorkouts,
    reloadData: loadData,
    refreshKey
  };
};