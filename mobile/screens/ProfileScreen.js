import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Button, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const [profile, setProfile] = useState({ name: '', state: '', income: '' });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <Text style={styles.kicker}>Resident intake</Text>
        <Text style={styles.heading}>Profile setup</Text>
        <Text style={styles.copy}>Collect the minimum required information to begin an eligibility run.</Text>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            placeholder="Ananya"
            value={profile.name}
            onChangeText={(value) => setProfile((prev) => ({ ...prev, name: value }))}
            style={styles.input}
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>State</Text>
          <TextInput
            placeholder="Karnataka"
            value={profile.state}
            onChangeText={(value) => setProfile((prev) => ({ ...prev, state: value }))}
            style={styles.input}
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Income</Text>
          <TextInput
            placeholder="450000"
            keyboardType="numeric"
            value={profile.income}
            onChangeText={(value) => setProfile((prev) => ({ ...prev, income: value }))}
            style={styles.input}
          />
        </View>
        <Button title="Show placeholder results" onPress={() => navigation.navigate('Results', { profile })} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16
  },
  kicker: {
    marginTop: 16,
    color: '#1F6FEB',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    marginVertical: 8
  },
  copy: {
    color: '#475569',
    marginBottom: 24
  },
  fieldGroup: {
    marginBottom: 16
  },
  label: {
    fontWeight: '600',
    marginBottom: 4
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5F5',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#FFFFFF'
  }
});
