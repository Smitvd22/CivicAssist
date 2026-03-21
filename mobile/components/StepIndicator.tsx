import React from 'react';
import { View, StyleSheet, Text, Platform, ViewStyle, TextStyle, useColorScheme } from 'react-native';

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  const isDark = useColorScheme() === 'dark';
  const styles = getStyles(isDark);

  return (
    <View style={styles.container}>
      <View style={styles.stepsWrapper}>
        {steps.map((step, i) => {
          const isActive = i === currentStep;
          const isCompleted = i < currentStep;

          return (
            <View key={step} style={styles.stepContainer}>
              <View style={styles.circleWrapper}>
                <View
                  style={[
                    styles.circle,
                    isActive && styles.circleActive,
                    isCompleted && styles.circleCompleted,
                  ]}
                >
                  <Text
                    style={[
                      styles.stepNumber,
                      (isActive || isCompleted) && styles.stepNumberActive,
                    ]}
                  >
                    {isCompleted ? '✓' : i + 1}
                  </Text>
                </View>

                {isActive && <View style={styles.glow} />}
              </View>

              <Text
                style={[
                  styles.label,
                  isActive && styles.labelActive,
                  isCompleted && styles.labelCompleted,
                ]}
              >
                {step}
              </Text>
            </View>
          );
        })}

        {/* Line behind circles */}
        <View style={styles.lineBackground} />
        {/* Active Line Fill */}
        <View
          style={[
            styles.lineFill,
            { width: `${(currentStep / (steps.length - 1)) * 100}%` },
          ]}
        />
      </View>
    </View>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 16,
    marginBottom: 24,
  },
  stepsWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    position: 'relative',
  },
  lineBackground: {
    position: 'absolute',
    top: 14,
    left: '10%',
    right: '10%',
    height: 2,
    backgroundColor: isDark ? '#3C4043' : '#E2E8F0',
    zIndex: 0,
  },
  lineFill: {
    position: 'absolute',
    top: 14,
    left: '10%',
    height: 2,
    backgroundColor: '#44D8F1', // Primary color
    zIndex: 1,
  },
  stepContainer: {
    alignItems: 'center',
    zIndex: 2,
    width: '33%',
  },
  circleWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: isDark ? '#151718' : '#F7FAFC',
    borderWidth: 2,
    borderColor: isDark ? '#3C4043' : '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  circleActive: {
    borderColor: '#44D8F1',
    backgroundColor: isDark ? '#202124' : '#FFFFFF',
  },
  circleCompleted: {
    backgroundColor: '#44D8F1',
    borderColor: '#44D8F1',
  },
  stepNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: isDark ? '#9BA1A6' : '#A0AEC0',
  },
  stepNumberActive: {
    color: isDark ? '#1A202C' : '#44D8F1',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: isDark ? '#9BA1A6' : '#A0AEC0',
    textAlign: 'center',
  },
  labelActive: {
    color: '#44D8F1',
    fontWeight: '700',
  },
  labelCompleted: {
    color: isDark ? '#E8EAED' : '#4A5568',
  },
  glow: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(68,216,241,0.2)',
    zIndex: 1,
  },
});
