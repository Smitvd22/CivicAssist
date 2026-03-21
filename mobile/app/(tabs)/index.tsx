import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Appearance, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import StepIndicator from '@/components/StepIndicator';
import { UserAnswers } from '@/types';

const STEPS = ['Personal', 'Economic', 'Education & Social'];

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const CATEGORY_OPTIONS = ['General', 'OBC', 'SC', 'ST', 'EWS'];
const OCCUPATION_OPTIONS = ['Salaried', 'Self-employed', 'Farmer', 'Homemaker', 'Unemployed', 'Retired'];
const EDUCATION_OPTIONS = ['Below 10th', 'High School', 'Intermediate', 'Graduate', 'Post Graduate', 'Doctorate'];
const STATE_OPTIONS = ['All India', 'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'West Bengal'];

const AGE_RANGES = ['1-10', '11-20', '21-40', '41-60', '60+'];
const INCOME_RANGES = ['Below ₹1L', '₹1L-₹2.5L', '₹2.5L-₹5L', '₹5L-₹8L', '₹8L-₹12L', 'Above ₹12L'];

function ageRangeToNumber(range: string): number {
  if (range === '1-10') return 5;
  if (range === '11-20') return 15;
  if (range === '21-40') return 30;
  if (range === '41-60') return 50;
  return 65;
}

function incomeRangeToNumber(range: string): number {
  if (range === 'Below ₹1L') return 50000;
  if (range === '₹1L-₹2.5L') return 175000;
  if (range === '₹2.5L-₹5L') return 375000;
  if (range === '₹5L-₹8L') return 650000;
  if (range === '₹8L-₹12L') return 1000000;
  return 1500000;
}

function Chip({ label, active, onClick, styles }: { label: string; active: boolean; onClick: () => void; styles: any }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onClick}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = getStyles(isDark);

  const [step, setStep] = useState(0);
  const [ageRange, setAgeRange] = useState('');
  const [incomeRange, setIncomeRange] = useState('');
  const [answers, setAnswers] = useState<Partial<UserAnswers>>({
    age: 25,
    gender: '',
    state: 'All India',
    category: '',
    disability: false,
    occupation: '',
    income: 300000,
    isStudent: false,
    isBpl: false,
    education: '',
  });

  const update = (key: keyof UserAnswers, value: any) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const canProceed = () => {
    if (step === 0) return answers.gender && ageRange;
    if (step === 1) return answers.occupation && incomeRange;
    return answers.education;
  };

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      const params: any = {};
      Object.entries(answers).forEach(([k, v]) => {
        if (v !== undefined && v !== '') params[k] = String(v);
      });
      router.push({ pathname: '/results', params } as any);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Find Your Benefits</Text>
                <Text style={styles.subtitle}>
                  Answer a few questions and we'll match you with government schemes you're eligible for.
                </Text>
              </View>
              <TouchableOpacity 
                onPress={() => Appearance.setColorScheme(colorScheme === 'dark' ? 'light' : 'dark')} 
                style={styles.themeToggle}
              >
                <MaterialIcons name={colorScheme === 'dark' ? 'light-mode' : 'dark-mode'} size={24} color={isDark ? '#E8EAED' : '#4A5568'} />
              </TouchableOpacity>
            </View>
          </View>

          <StepIndicator steps={STEPS} currentStep={step} />

          <View style={styles.card}>
            {step === 0 && (
              <View style={styles.stepContent}>
                <Text style={styles.label}>Age Group</Text>
                <View style={styles.chipContainer}>
                  {AGE_RANGES.map(r => (
                    <Chip key={r} label={r} active={ageRange === r} styles={styles} onClick={() => {
                      setAgeRange(r);
                      update('age', ageRangeToNumber(r));
                    }} />
                  ))}
                </View>

                <Text style={[styles.label, styles.mt]}>Gender</Text>
                <View style={styles.chipContainer}>
                  {GENDER_OPTIONS.map(g => (
                    <Chip key={g} label={g} active={answers.gender === g} styles={styles} onClick={() => update('gender', g)} />
                  ))}
                </View>
                
                <Text style={[styles.label, styles.mt]}>State</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                  {STATE_OPTIONS.map(s => (
                    <Chip key={s} label={s} active={answers.state === s} styles={styles} onClick={() => update('state', s)} />
                  ))}
                </ScrollView>
              </View>
            )}

            {step === 1 && (
              <View style={styles.stepContent}>
                <Text style={styles.label}>Annual Income</Text>
                <View style={styles.chipContainer}>
                  {INCOME_RANGES.map(r => (
                    <Chip key={r} label={r} active={incomeRange === r} styles={styles} onClick={() => {
                      setIncomeRange(r);
                      update('income', incomeRangeToNumber(r));
                    }} />
                  ))}
                </View>

                <Text style={[styles.label, styles.mt]}>Occupation</Text>
                <View style={styles.chipContainer}>
                  {OCCUPATION_OPTIONS.map(o => (
                    <Chip key={o} label={o} active={answers.occupation === o} styles={styles} onClick={() => update('occupation', o)} />
                  ))}
                </View>

                <Text style={[styles.label, styles.mt]}>BPL Card Holder?</Text>
                <View style={styles.chipContainer}>
                  <Chip label="Yes" active={answers.isBpl === true} styles={styles} onClick={() => update('isBpl', true)} />
                  <Chip label="No" active={answers.isBpl === false} styles={styles} onClick={() => update('isBpl', false)} />
                </View>
              </View>
            )}

            {step === 2 && (
              <View style={styles.stepContent}>
                <Text style={styles.label}>Education Level</Text>
                <View style={styles.chipContainer}>
                  {EDUCATION_OPTIONS.map(e => (
                    <Chip key={e} label={e} active={answers.education === e} styles={styles} onClick={() => update('education', e)} />
                  ))}
                </View>

                <Text style={[styles.label, styles.mt]}>Category</Text>
                <View style={styles.chipContainer}>
                  {CATEGORY_OPTIONS.map(c => (
                    <Chip key={c} label={c} active={answers.category === c} styles={styles} onClick={() => update('category', c)} />
                  ))}
                </View>

                <Text style={[styles.label, styles.mt]}>Disability?</Text>
                <View style={styles.chipContainer}>
                  <Chip label="Yes" active={answers.disability === true} styles={styles} onClick={() => update('disability', true)} />
                  <Chip label="No" active={answers.disability === false} styles={styles} onClick={() => update('disability', false)} />
                </View>

                <Text style={[styles.label, styles.mt]}>Currently a Student?</Text>
                <View style={styles.chipContainer}>
                  <Chip label="Yes" active={answers.isStudent === true} styles={styles} onClick={() => update('isStudent', true)} />
                  <Chip label="No" active={answers.isStudent === false} styles={styles} onClick={() => update('isStudent', false)} />
                </View>
              </View>
            )}

            <View style={styles.navigation}>
              <TouchableOpacity
                style={[styles.backButton, step === 0 && styles.buttonDisabled]}
                disabled={step === 0}
                onPress={() => setStep(Math.max(0, step - 1))}
              >
                <Text style={[styles.backButtonText, step === 0 && styles.buttonTextDisabled]}>Back</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.nextButton, !canProceed() && styles.buttonDisabled]}
                disabled={!canProceed()}
                onPress={handleNext}
              >
                <Text style={[styles.nextButtonText, !canProceed() && styles.buttonTextDisabled]}>
                  {step < 2 ? 'Continue' : 'Find Schemes'}
                </Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: isDark ? '#151718' : '#F7FAFC',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: isDark ? '#E8EAED' : '#1A202C',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: isDark ? '#9BA1A6' : '#718096',
    lineHeight: 22,
  },
  themeToggle: {
    padding: 8,
    backgroundColor: isDark ? '#3C4043' : '#EDF2F7',
    borderRadius: 20,
    marginLeft: 16,
  },
  card: {
    backgroundColor: isDark ? '#202124' : '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: isDark ? 'transparent' : '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },
  stepContent: {
    minHeight: 300,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: isDark ? '#BDBDBD' : '#4A5568',
    marginBottom: 12,
  },
  mt: {
    marginTop: 24,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  horizontalScroll: {
    flexGrow: 0,
    marginBottom: 8,
  },
  chip: {
    backgroundColor: isDark ? '#3C4043' : '#EDF2F7',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'transparent',
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: {
    backgroundColor: '#44D8F1',
    borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#44D8F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: isDark ? '#E8EAED' : '#2D3748',
  },
  chipTextActive: {
    color: isDark ? '#151718' : '#FFFFFF',
    fontWeight: '600',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: isDark ? '#3C4043' : '#E2E8F0',
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: isDark ? '#3C4043' : '#E2E8F0',
  },
  backButtonText: {
    color: isDark ? '#BDBDBD' : '#4A5568',
    fontWeight: '600',
    fontSize: 15,
  },
  nextButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 999,
    backgroundColor: isDark ? '#44D8F1' : '#2D3748',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  nextButtonText: {
    color: isDark ? '#151718' : '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  buttonDisabled: {
    backgroundColor: 'transparent',
    borderColor: isDark ? '#3C4043' : '#EDF2F7',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonTextDisabled: {
    color: isDark ? '#5F6368' : '#CBD5E0',
  },
});
