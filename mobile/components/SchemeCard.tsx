import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { MatchResult } from '../types';

interface SchemeCardProps {
  result: MatchResult;
  index?: number;
}

export default function SchemeCard({ result, index = 0 }: SchemeCardProps) {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = getStyles(isDark);
  
  const { scheme, eligible, score, matchedCriteria, missingCriteria } = result;

  const statusBg = eligible ? 'rgba(68,216,241,0.1)' : score >= 50 ? 'rgba(252,129,129,0.1)' : 'rgba(198,197,212,0.1)';
  const statusBorder = eligible ? 'rgba(68,216,241,0.2)' : score >= 50 ? 'rgba(252,129,129,0.2)' : 'rgba(198,197,212,0.2)';
  const statusText = eligible ? '#44D8F1' : score >= 50 ? '#FC8181' : (isDark ? '#BDBDBD' : '#4A5568');
  const statusLabel = eligible ? 'Eligible' : score >= 50 ? 'Partial Match' : 'Low Match';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => router.push({ pathname: '/scheme/[id]', params: { id: scheme.id } } as any)}
      style={styles.card}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={2}>{scheme.name}</Text>
          <Text style={styles.description} numberOfLines={2}>{scheme.description}</Text>
        </View>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: statusBg, borderColor: statusBorder }]}>
            <Text style={[styles.statusLabel, { color: statusText }]}>{statusLabel}</Text>
          </View>
          <Text style={styles.scoreText}>{score}% match</Text>
        </View>
      </View>

      <View style={styles.tagsContainer}>
        {(scheme.tags || []).slice(0, 3).map((tag, i) => (
          <View key={i} style={styles.tag}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ))}
        {(scheme.scheme_category || []).slice(0, 1).map((cat, i) => (
          <View key={`cat-${i}`} style={[styles.tag, styles.categoryTag]}>
            <Text style={[styles.tagText, styles.categoryTagText]}>{cat}</Text>
          </View>
        ))}
      </View>

      <View style={styles.criteriaContainer}>
        {(matchedCriteria || []).slice(0, 2).map((c, i) => (
          <View key={`m-${i}`} style={styles.criteriaRow}>
            <View style={[styles.dot, styles.dotSuccess]} />
            <Text style={styles.criteriaText}>{c}</Text>
          </View>
        ))}
        {(missingCriteria || []).slice(0, 1).map((c, i) => (
          <View key={`u-${i}`} style={styles.criteriaRow}>
            <View style={[styles.dot, styles.dotError]} />
            <Text style={[styles.criteriaText, styles.criteriaTextError]}>{c}</Text>
          </View>
        ))}
        {(!matchedCriteria || matchedCriteria.length === 0) && result.totalRules && result.totalRules > 0 ? (
          <View style={styles.criteriaRow}>
             <View style={[styles.dot, eligible ? styles.dotSuccess : styles.dotError]} />
             <Text style={[styles.criteriaText, !eligible && styles.criteriaTextError]}>
               Matched {result.matchedRules} of {result.totalRules} criteria
             </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        <Text style={styles.benefitText} numberOfLines={1}>{scheme.benefits}</Text>
      </View>
    </TouchableOpacity>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  card: {
    backgroundColor: isDark ? '#202124' : '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: isDark ? '#3C4043' : '#E2E8F0',
    shadowColor: isDark ? 'transparent' : '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDark ? '#E8EAED' : '#1A202C',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: isDark ? '#9BA1A6' : '#718096',
    lineHeight: 20,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 4,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scoreText: {
    fontSize: 12,
    color: isDark ? '#9BA1A6' : '#718096',
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  tag: {
    backgroundColor: isDark ? '#3C4043' : '#EDF2F7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '500',
    color: isDark ? '#E8EAED' : '#4A5568',
  },
  categoryTag: {
    backgroundColor: 'rgba(68,216,241,0.1)',
  },
  categoryTagText: {
    color: '#00B5D8',
  },
  criteriaContainer: {
    gap: 6,
    marginBottom: 16,
  },
  criteriaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotSuccess: {
    backgroundColor: '#44D8F1',
    shadowColor: '#44D8F1',
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  dotError: {
    backgroundColor: '#FC8181',
    shadowColor: '#FC8181',
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  criteriaText: {
    fontSize: 13,
    color: isDark ? '#BDBDBD' : '#4A5568',
    flex: 1,
  },
  criteriaTextError: {
    color: '#FC8181',
  },
  footer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: isDark ? '#3C4043' : '#EDF2F7',
  },
  benefitText: {
    fontSize: 13,
    color: isDark ? '#8AB4F8' : '#3182CE',
    fontWeight: '600',
  },
});
