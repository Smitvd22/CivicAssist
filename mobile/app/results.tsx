import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { evaluateUser } from '../services/api';
import SchemeCard from '../components/SchemeCard';
import FilterModal from '../components/FilterModal';
import { MatchResult, UserAnswers } from '../types';
import { MaterialIcons } from '@expo/vector-icons';

export default function ResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = getStyles(isDark);

  const [results, setResults] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedComplexity, setSelectedComplexity] = useState('All');
  const [selectedGender, setSelectedGender] = useState('All');
  const [selectedAgeRange, setSelectedAgeRange] = useState('All');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const answers: Partial<UserAnswers> = {};
        Object.keys(params).forEach(key => {
          const value = params[key] as string;
          if (key === 'age' || key === 'income') {
            answers[key as keyof UserAnswers] = Number(value) as any;
          } else if (key === 'disability' || key === 'isStudent' || key === 'isBpl') {
            answers[key as keyof UserAnswers] = (value === 'true') as any;
          } else {
            answers[key as keyof UserAnswers] = value as any;
          }
        });

        const data = await evaluateUser(answers as UserAnswers);
        setResults(data.recommendations || []);
      } catch (err) {
        console.error('Failed to load results', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params]);

  const categories = Array.from(new Set(results.flatMap(r => r.scheme.scheme_category || [])));
  const allTags = Array.from(new Set(results.flatMap(r => r.scheme.tags || [])));

  const filteredResults = results.filter(r => {
    if (selectedCategory !== 'All' && !r.scheme.scheme_category?.includes(selectedCategory)) return false;
    if (selectedComplexity !== 'All' && r.scheme.application_complexity !== selectedComplexity) return false;
    if (selectedGender !== 'All' && !r.scheme.gender?.includes(selectedGender) && !r.scheme.tags?.includes(selectedGender)) return false;
    if (selectedTags.length > 0 && !selectedTags.every(t => r.scheme.tags?.includes(t))) return false;
    return true;
  });

  const eligibleCount = filteredResults.filter(r => r.eligible).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={isDark ? "#E8EAED" : "#4A5568"} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Results</Text>
        <View style={{ flex: 1 }} />
        <TouchableOpacity style={styles.backButton} onPress={() => setFilterVisible(true)}>
          <MaterialIcons name="filter-list" size={24} color={isDark ? "#E8EAED" : "#4A5568"} />
        </TouchableOpacity>
      </View>

      <FilterModal 
        visible={filterVisible} 
        onClose={() => setFilterVisible(false)}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedComplexity={selectedComplexity}
        onComplexityChange={setSelectedComplexity}
        selectedGender={selectedGender}
        onGenderChange={setSelectedGender}
        selectedAgeRange={selectedAgeRange}
        onAgeRangeChange={setSelectedAgeRange}
        tags={allTags}
        selectedTags={selectedTags}
        onTagToggle={(t) => setSelectedTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryContainer}>
          <Text style={styles.title}>Matching Schemes</Text>
          <Text style={styles.subtitle}>
            {loading ? 'Analyzing your profile...' : `Found ${eligibleCount} eligible schemes out of ${filteredResults.length} analyzed.`}
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#44D8F1" />
            <Text style={styles.loadingText}>Evaluating eligibility...</Text>
          </View>
        ) : (
          <View style={styles.resultsContainer}>
            {filteredResults.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No schemes match your selected filters.</Text>
                <TouchableOpacity style={styles.editButton} onPress={() => {
                  setSelectedCategory('All');
                  setSelectedComplexity('All');
                  setSelectedGender('All');
                  setSelectedAgeRange('All');
                  setSelectedTags([]);
                }}>
                  <Text style={styles.editButtonText}>Clear Filters</Text>
                </TouchableOpacity>
              </View>
            ) : (
              filteredResults.map((result, i) => (
                <SchemeCard key={result.scheme.id} result={result} index={i} />
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: isDark ? '#151718' : '#F7FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: isDark ? '#202124' : 'transparent',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: isDark ? '#E8EAED' : '#1A202C',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  summaryContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#44D8F1',
    textShadowColor: 'rgba(68,216,241,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: isDark ? '#9BA1A6' : '#718096',
    lineHeight: 22,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: isDark ? '#9BA1A6' : '#718096',
    fontWeight: '500',
  },
  resultsContainer: {
    gap: 16,
  },
  emptyContainer: {
    backgroundColor: isDark ? '#202124' : '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: isDark ? '#3C4043' : '#E2E8F0',
  },
  emptyText: {
    fontSize: 16,
    color: isDark ? '#BDBDBD' : '#4A5568',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  editButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 999,
    backgroundColor: isDark ? '#3C4043' : '#EDF2F7',
  },
  editButtonText: {
    color: isDark ? '#E8EAED' : '#2D3748',
    fontWeight: '600',
    fontSize: 15,
  },
});
