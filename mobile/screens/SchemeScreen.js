import { useRoute } from '@react-navigation/native';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function SchemeScreen() {
  const route = useRoute();
  const scheme = route.params?.scheme || {
    name: 'Scheme placeholder',
    description: 'Details will map to backend data soon.',
    requiredDocuments: ['ID Proof', 'Bank Statement']
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.kicker}>Scheme overview</Text>
      <Text style={styles.heading}>{scheme.name}</Text>
      <Text style={styles.copy}>{scheme.description}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Required documents</Text>
        {scheme.requiredDocuments?.map((doc) => (
          <Text key={doc} style={styles.docItem}>
            • {doc}
          </Text>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16
  },
  kicker: {
    marginTop: 8,
    color: '#1F6FEB',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8
  },
  copy: {
    color: '#475569',
    marginVertical: 12
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  cardTitle: {
    fontWeight: '600',
    marginBottom: 8
  },
  docItem: {
    color: '#475569',
    marginBottom: 4
  }
});
