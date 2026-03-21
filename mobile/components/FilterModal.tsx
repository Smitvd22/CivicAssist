import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, SafeAreaView, useColorScheme } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (v: string) => void;
  selectedComplexity: string;
  onComplexityChange: (v: string) => void;
  selectedGender: string;
  onGenderChange: (v: string) => void;
  selectedAgeRange: string;
  onAgeRangeChange: (v: string) => void;
  tags: string[];
  selectedTags: string[];
  onTagToggle: (t: string) => void;
}

export default function FilterModal(props: FilterModalProps) {
  const { visible, onClose, categories, selectedCategory, onCategoryChange, selectedComplexity, onComplexityChange, selectedGender, onGenderChange, selectedAgeRange, onAgeRangeChange, tags, selectedTags, onTagToggle } = props;
  const isDark = useColorScheme() === 'dark';
  const styles = getStyles(isDark);

  const renderChip = (label: string, active: boolean, onPress: () => void) => (
    <TouchableOpacity style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <SafeAreaView style={styles.modalBg}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Filters</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialIcons name="close" size={24} color={isDark ? "#E8EAED" : "#4A5568"} />
            </TouchableOpacity>
          </View>
          
          <ScrollView contentContainerStyle={styles.scrollContent}>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Category</Text>
              <View style={styles.chipRow}>
                {['All', ...categories].map(c => (
                  <React.Fragment key={`cat-${c}`}>
                    {renderChip(c, selectedCategory === c, () => onCategoryChange(c))}
                  </React.Fragment>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Complexity</Text>
              <View style={styles.chipRow}>
                {['All', 'Low', 'Medium', 'High'].map(c => (
                  <React.Fragment key={`comp-${c}`}>
                    {renderChip(c, selectedComplexity.toLowerCase() === c.toLowerCase(), () => onComplexityChange(c))}
                  </React.Fragment>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Gender</Text>
              <View style={styles.chipRow}>
                {['All', 'Male', 'Female', 'Other'].map(g => (
                  <React.Fragment key={`gen-${g}`}>
                    {renderChip(g, selectedGender === g, () => onGenderChange(g))}
                  </React.Fragment>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Age Range</Text>
              <View style={styles.chipRow}>
                {['All', '1-10', '11-20', '21-40', '41-60', '60+'].map(a => (
                  <React.Fragment key={`age-${a}`}>
                    {renderChip(a, selectedAgeRange === a, () => onAgeRangeChange(a))}
                  </React.Fragment>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tags</Text>
              <View style={styles.chipRow}>
                {tags.map(t => (
                  <React.Fragment key={`tag-${t}`}>
                    {renderChip(t, selectedTags.includes(t), () => onTagToggle(t))}
                  </React.Fragment>
                ))}
              </View>
            </View>

          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.applyBtn} onPress={onClose}>
              <Text style={styles.applyBtnText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>

        </View>
      </SafeAreaView>
    </Modal>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: isDark ? '#151718' : '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#3C4043' : '#EDF2F7',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: isDark ? '#E8EAED' : '#1A202C',
  },
  closeBtn: {
    padding: 8,
    backgroundColor: isDark ? '#202124' : '#F7FAFC',
    borderRadius: 20,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: isDark ? '#BDBDBD' : '#4A5568',
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: isDark ? '#3C4043' : '#EDF2F7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipActive: {
    backgroundColor: '#44D8F1',
  },
  chipText: {
    fontSize: 13,
    color: isDark ? '#E8EAED' : '#4A5568',
    fontWeight: '500',
  },
  chipTextActive: {
    color: isDark ? '#151718' : '#FFFFFF',
    fontWeight: '700',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: isDark ? '#3C4043' : '#EDF2F7',
    backgroundColor: isDark ? '#151718' : '#FFFFFF',
  },
  applyBtn: {
    backgroundColor: isDark ? '#44D8F1' : '#2D3748',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyBtnText: {
    color: isDark ? '#151718' : '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
