import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Linking, Platform, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { fetchSchemeById, fetchSimilarSchemes } from '../../services/api';
import { Scheme } from '../../types';

export default function SchemeDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const schemeId = Array.isArray(id) ? id[0] : id;
  
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = getStyles(isDark);

  const [scheme, setScheme] = useState<Scheme | null>(null);
  const [similar, setSimilar] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!schemeId) return;
      try {
        const [s, sim] = await Promise.all([
          fetchSchemeById(schemeId),
          fetchSimilarSchemes(schemeId)
        ]);
        setScheme(s);
        setSimilar(sim || []);
      } catch (err) {
        console.error('Failed to load scheme', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [schemeId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#44D8F1" />
          <Text style={styles.loadingText}>Loading scheme details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!scheme) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Scheme not found</Text>
          <TouchableOpacity style={styles.backButtonLarge} onPress={() => router.back()}>
            <Text style={styles.backButtonLargeText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const complexityLabel = scheme.application_complexity || 'medium';
  const processSteps = (scheme.application_process || '')
    .split(/\.\s+/)
    .filter(s => s.trim().length > 3)
    .map(s => s.trim().replace(/\.$/, ''));

  const qualifyReasons = [
    scheme.gender?.includes('All') ? 'Open to all genders' : `Gender: ${(scheme.gender || []).join(', ')}`,
    scheme.caste?.includes('All') ? 'Open to all categories' : `Category: ${(scheme.caste || []).join(', ')}`,
    scheme.age_criteria?.general ? `Age: ${scheme.age_criteria.general.gte || 0}-${scheme.age_criteria.general.lte || 100} years` : 'No age restriction',
  ].filter(Boolean);

  const missingReasons: string[] = [];
  if (scheme.disability) missingReasons.push('Requires disability certification');
  if (scheme.is_student) missingReasons.push('Must be a currently enrolled student');
  if (scheme.is_bpl) missingReasons.push('Requires BPL card/status');

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={isDark ? '#E8EAED' : '#4A5568'} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Back to Results</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* HERO SECTION */}
        <View style={styles.heroCard}>
          <View style={styles.categoriesWrapper}>
            {(scheme.scheme_category || []).map(cat => (
              <Text key={cat} style={styles.categoryText}>{cat}</Text>
            ))}
          </View>
          
          <Text style={styles.title}>{scheme.name}</Text>
          <Text style={styles.description}>{scheme.description}</Text>

          <View style={styles.tagsWrapper}>
            {(scheme.tags || []).map(tag => (
              <View key={tag} style={styles.tagBadge}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actionsWrapper}>
            <TouchableOpacity style={styles.applyButton}>
              <Text style={styles.applyButtonText}>Apply Now</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.downloadButton}>
              <Text style={styles.downloadButtonText}>Download PDF</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* OVERVIEW SECTION */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Scheme Overview</Text>
          <Text style={styles.bodyText}>{scheme.summary || scheme.description}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Complexity</Text>
              <Text style={[
                styles.metaValue, 
                complexityLabel === 'low' ? {color: '#44D8F1'} : complexityLabel === 'high' ? {color: isDark ? '#F28B82' : '#FC8181'} : {}
              ]}>{complexityLabel}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Gender</Text>
              <Text style={styles.metaValue}>{(scheme.gender || ['All']).join(', ')}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Residence</Text>
              <Text style={styles.metaValue}>{(scheme.residence || ['All']).join(', ')}</Text>
            </View>
          </View>
        </View>

        {/* PRIMARY BENEFIT */}
        <View style={styles.benefitCard}>
          <Text style={styles.benefitLabel}>Primary Benefit</Text>
          <Text style={styles.benefitTitle}>{scheme.benefits}</Text>
          
          <View style={styles.benefitRules}>
            {(scheme.eligibility_rules || []).slice(0, 2).map((rule, i) => (
              <View key={i} style={styles.ruleRow}>
                <View style={styles.dotIcon} />
                <Text style={styles.ruleText}>{rule.field} {rule.operator} {String(rule.value)}</Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.sectionHeader}>Eligibility</Text>

        {/* WHY YOU QUALIFY */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.iconCircleSuccess}><MaterialIcons name="check" size={16} color="#44D8F1" /></View>
            <Text style={styles.sectionTitleSm}>Why You Qualify</Text>
          </View>

          {qualifyReasons.map((reason, i) => (
            <View key={i} style={styles.reasonRow}>
              <View style={styles.dotIconSuccess} />
              <Text style={styles.reasonTextSuccess}>{reason}</Text>
            </View>
          ))}
          <Text style={styles.eligibilityText}>{scheme.eligibility_criteria}</Text>
        </View>

        {/* MISSING REQS */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.iconCircleWarning}><MaterialIcons name="warning" size={16} color={isDark ? '#F28B82' : '#FC8181'} /></View>
            <Text style={styles.sectionTitleSm}>Missing Requirements</Text>
          </View>

          {missingReasons.length > 0 ? (
            missingReasons.map((reason, i) => (
              <View key={i} style={styles.reasonRow}>
                <View style={styles.dotIconWarning} />
                <Text style={styles.reasonTextWarning}>{reason}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.successMessage}>No missing requirements — you appear fully eligible!</Text>
          )}
        </View>

        <Text style={styles.sectionHeader}>Application</Text>

        {/* DOCUMENTS */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.emojiIcon}>📋</Text>
            <Text style={styles.sectionTitleSm}>Required Documents</Text>
          </View>

          {(scheme.required_documents || []).map((doc, i) => (
            <View key={i} style={[styles.docRow, i % 2 !== 0 && styles.docRowAlt]}>
              <View style={styles.docNumberCircle}>
                <Text style={styles.docNumber}>{i + 1}</Text>
              </View>
              <Text style={styles.docText}>{doc}</Text>
            </View>
          ))}
        </View>

        {/* STEPS */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.emojiIcon}>🧭</Text>
            <Text style={styles.sectionTitleSm}>Step-by-Step Guide</Text>
          </View>

          {processSteps.length > 0 ? processSteps.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={styles.stepLineContainer}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepCircleText}>{i + 1}</Text>
                </View>
                {i < processSteps.length - 1 && <View style={styles.stepLine} />}
              </View>
              <Text style={styles.stepDescText}>{step}.</Text>
            </View>
          )) : (
            <Text style={styles.emptyGuideText}>Application process details not available for this scheme.</Text>
          )}
        </View>

        {/* SIMILAR SCHEMES */}
        {similar.length > 0 && (
          <View style={styles.similarContainer}>
            <Text style={styles.sectionHeader}>Similar Schemes</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.similarScroll}>
              {similar.slice(0, 3).map(s => (
                <TouchableOpacity 
                  key={s.id} 
                  style={styles.similarCard}
                  onPress={() => router.push({ pathname: '/scheme/[id]', params: { id: s.id } })}
                >
                  <Text style={styles.similarTitle} numberOfLines={2}>{s.name}</Text>
                  <Text style={styles.similarDesc} numberOfLines={2}>{s.description}</Text>
                  <View style={styles.tagsWrapper}>
                    {(s.tags || []).slice(0, 2).map(tag => (
                      <View key={tag} style={styles.tagBadge}>
                        <Text style={styles.tagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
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
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: isDark ? '#9BA1A6' : '#718096',
    fontWeight: '500',
  },
  errorText: {
    fontSize: 18,
    color: isDark ? '#F28B82' : '#E53E3E',
    fontWeight: '600',
    marginBottom: 16,
  },
  backButtonLarge: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#44D8F1',
    borderRadius: 999,
  },
  backButtonLargeText: {
    color: isDark ? '#151718' : '#FFFFFF',
    fontWeight: 'bold',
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
    fontSize: 15,
    color: isDark ? '#BDBDBD' : '#4A5568',
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: isDark ? '#202124' : '#EDF2F7',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    borderWidth: isDark ? 1 : 0,
    borderColor: '#3C4043',
  },
  categoriesWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  categoryText: {
    color: isDark ? '#8AB4F8' : '#3182CE',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: isDark ? '#E8EAED' : '#1A202C',
    lineHeight: 34,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: isDark ? '#BDBDBD' : '#4A5568',
    lineHeight: 22,
    marginBottom: 16,
  },
  tagsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 24,
  },
  tagBadge: {
    backgroundColor: isDark ? '#3C4043' : '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagText: {
    fontSize: 11,
    color: isDark ? '#E8EAED' : '#4A5568',
    fontWeight: '500',
  },
  actionsWrapper: {
    flexDirection: 'row',
    gap: 12,
  },
  applyButton: {
    backgroundColor: '#44D8F1',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 999,
    alignItems: 'center',
    flex: 1,
    shadowColor: '#44D8F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  applyButtonText: {
    color: isDark ? '#151718' : '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  downloadButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: isDark ? '#5F6368' : '#CBD5E0',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 999,
    alignItems: 'center',
    flex: 1,
  },
  downloadButtonText: {
    color: isDark ? '#E8EAED' : '#4A5568',
    fontWeight: '600',
    fontSize: 15,
  },
  sectionCard: {
    backgroundColor: isDark ? '#202124' : '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    borderWidth: isDark ? 1 : 0,
    borderColor: '#3C4043',
    shadowColor: isDark ? 'transparent' : '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: isDark ? '#E8EAED' : '#1A202C',
    marginBottom: 16,
  },
  bodyText: {
    fontSize: 15,
    color: isDark ? '#BDBDBD' : '#4A5568',
    lineHeight: 24,
    marginBottom: 20,
  },
  metaRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: isDark ? '#3C4043' : '#EDF2F7',
    paddingTop: 16,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 12,
    color: isDark ? '#9BA1A6' : '#718096',
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '600',
    color: isDark ? '#E8EAED' : '#2D3748',
    textTransform: 'capitalize',
  },
  benefitCard: {
    backgroundColor: isDark ? '#1A2B3C' : '#EBF8FF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: isDark ? '#3182CE' : '#BEE3F8',
  },
  benefitLabel: {
    color: isDark ? '#8AB4F8' : '#3182CE',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  benefitTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDark ? '#E8EAED' : '#1A202C',
    lineHeight: 24,
    marginBottom: 16,
  },
  benefitRules: {
    borderTopWidth: 1,
    borderTopColor: isDark ? '#3182CE' : '#BEE3F8',
    paddingTop: 16,
    gap: 8,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dotIcon: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: isDark ? '#8AB4F8' : '#3182CE',
  },
  ruleText: {
    fontSize: 13,
    color: isDark ? '#8AB4F8' : '#2B6CB0',
  },
  sectionHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    color: isDark ? '#E8EAED' : '#1A202C',
    marginBottom: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  iconCircleSuccess: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(68,216,241,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleWarning: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(252,129,129,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiIcon: {
    fontSize: 22,
  },
  sectionTitleSm: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDark ? '#E8EAED' : '#1A202C',
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  dotIconSuccess: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#44D8F1',
    marginTop: 6,
  },
  dotIconWarning: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: isDark ? '#F28B82' : '#FC8181',
    marginTop: 6,
  },
  reasonTextSuccess: {
    fontSize: 14,
    fontWeight: '600',
    color: isDark ? '#E8EAED' : '#2D3748',
    flex: 1,
  },
  reasonTextWarning: {
    fontSize: 14,
    color: isDark ? '#E8EAED' : '#2D3748',
    flex: 1,
  },
  eligibilityText: {
    fontSize: 13,
    color: isDark ? '#9BA1A6' : '#718096',
    marginTop: 8,
    lineHeight: 20,
  },
  successMessage: {
    fontSize: 14,
    color: '#44D8F1',
    fontWeight: '500',
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  docRowAlt: {
    backgroundColor: isDark ? '#151718' : '#F7FAFC',
  },
  docNumberCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: isDark ? '#3C4043' : '#EDF2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docNumber: {
    fontSize: 10,
    fontWeight: 'bold',
    color: isDark ? '#9BA1A6' : '#718096',
  },
  docText: {
    fontSize: 14,
    color: isDark ? '#E8EAED' : '#2D3748',
    flex: 1,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  stepLineContainer: {
    alignItems: 'center',
    width: 32,
    marginRight: 16,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(68,216,241,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(68,216,241,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  stepCircleText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: isDark ? '#44D8F1' : '#00B5D8',
  },
  stepLine: {
    width: 2,
    height: '100%',
    backgroundColor: isDark ? '#3C4043' : '#EDF2F7',
    marginTop: 4,
    marginBottom: 4,
    minHeight: 24,
  },
  stepDescText: {
    flex: 1,
    fontSize: 14,
    color: isDark ? '#E8EAED' : '#2D3748',
    lineHeight: 22,
    paddingTop: 4,
    paddingBottom: 24,
  },
  emptyGuideText: {
    fontSize: 14,
    color: isDark ? '#9BA1A6' : '#718096',
    fontStyle: 'italic',
  },
  similarContainer: {
    marginTop: 16,
  },
  similarScroll: {
    gap: 16,
    paddingBottom: 24,
  },
  similarCard: {
    width: 280,
    backgroundColor: isDark ? '#202124' : '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: isDark ? '#3C4043' : '#E2E8F0',
    shadowColor: isDark ? 'transparent' : '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  similarTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: isDark ? '#E8EAED' : '#1A202C',
    marginBottom: 8,
  },
  similarDesc: {
    fontSize: 13,
    color: isDark ? '#9BA1A6' : '#718096',
    lineHeight: 18,
    marginBottom: 16,
  },
});
