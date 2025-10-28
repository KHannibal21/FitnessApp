import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { Link } from 'expo-router';
import { useFitnessData } from '@/hooks/useFitnessData';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { steps, water, workouts, calories, addSteps, reloadData } = useFitnessData();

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

  const dailyTips = [
    'Күніне 8 стакан су ішіңіз',
    'Таңертеңгіні өткізіп жібермеңіз',
    'Күніне 30 минут жаттығу жасаңыз',
    'Ұйқы режімін сақтаңыз'
  ];

  const progressPercentage = Math.min((steps / 10000) * 100, 100);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Приветственная секция */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Сәлем, Қолданушы!</Text>
        <Text style={styles.motivation}>Бүгін сіздің денсаулығыңыз үшін жақсы күн!</Text>
      </View>

      {/* Шаги с кнопками */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Қадамдар</Text>
        <View style={styles.stepsContainer}>
          <View style={styles.stepsInfo}>
            <Text style={styles.stepsValue}>{steps.toLocaleString()}</Text>
            <Text style={styles.stepsGoal}>Мақсат: 10,000</Text>
          </View>
          <View style={styles.stepsButtons}>
            <TouchableOpacity
              style={styles.stepsButton}
              onPress={() => addSteps(1000)}
            >
              <Text style={styles.stepsButtonText}>+1000</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepsButton}
              onPress={() => addSteps(500)}
            >
              <Text style={styles.stepsButtonText}>+500</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepsButton}
              onPress={() => addSteps(100)}
            >
              <Text style={styles.stepsButtonText}>+100</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
        </View>
      </View>

      {/* Быстрая статистика */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Бүгінгі нәтижелер</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{water} мл</Text>
            <Text style={styles.statLabel}>Су</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{workouts.length}</Text>
            <Text style={styles.statLabel}>Жаттығу</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{calories}</Text>
            <Text style={styles.statLabel}>Калория</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round(steps / 1000)}к</Text>
            <Text style={styles.statLabel}>Қадам</Text>
          </View>
        </View>
      </View>

      {/* Советы дня */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Күннің кеңесі</Text>
        <View style={styles.tipsContainer}>
          {dailyTips.map((tip, index) => (
            <View key={index} style={styles.tipCard}>
              <Text style={styles.tipIcon}>💡</Text>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      </View>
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
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  motivation: {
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
    marginBottom: 15,
    color: '#333',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: (width - 60) / 2,
    height: 100,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  actionIcon: {
    fontSize: 30,
    marginBottom: 8,
  },
  actionTitle: {
    color: 'black',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 14,
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  stepsInfo: {
    flex: 1,
  },
  stepsValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  stepsGoal: {
    fontSize: 16,
    color: '#666',
  },
  stepsButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  stepsButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
  },
  stepsButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  tipsContainer: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 15,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tipIcon: {
    fontSize: 20,
    marginRight: 15,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  debugButton: {
    backgroundColor: '#ff4444',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  debugButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});