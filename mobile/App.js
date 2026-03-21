import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileScreen from './screens/ProfileScreen';
import ResultsScreen from './screens/ResultsScreen';
import SchemeScreen from './screens/SchemeScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Profile" screenOptions={{ headerShown: true }}>
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Results" component={ResultsScreen} />
        <Stack.Screen name="Scheme" component={SchemeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
