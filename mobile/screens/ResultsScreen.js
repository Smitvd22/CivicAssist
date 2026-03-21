import { useNavigation, useRoute } from '@react-navigation/native';
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

const placeholderResults = [
  { id: 'scheme-001', name: 'Youth Skill Boost', score: 92 },
  { id: 'scheme-002', name: 'Women Entrepreneur Fund', score: 88 },
  { id: 'scheme-010', name: 'Family Nutrition Support', score: 80 }
];

export default function ResultsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const profile = route.params?.profile;

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.kicker}>Recommendations</Text>
      <Text style={styles.heading}>Placeholder ranking</Text>
      {profile && <Text style={styles.copy}>Draft results for {profile.name || 'resident'}.</Text>}

      <FlatList
        contentContainerStyle={styles.list}
        data={placeholderResults}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => navigation.navigate('Scheme', { scheme: item })}>
            <View>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSubtitle}>{item.id}</Text>
            </View>
            <Text style={styles.score}>{item.score}</Text>
          </Pressable>
        )}
      />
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
    marginVertical: 8
  },
  copy: {
    color: '#475569'
  },
  list: {
    marginTop: 16,
    gap: 12
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600'
  },
  cardSubtitle: {
    color: '#94A3B8'
  },
  score: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F6FEB'
  }
});
