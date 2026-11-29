import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import AntrenmanScreen from './src/screens/AntrenmanScreen';
import ProfilScreen from './src/screens/ProfilScreen';

const Tab = createBottomTabNavigator();

const tabIcons = {
  Takvim: 'calendar-outline',
  Antrenman: 'barbell-outline',
  Profil: 'person-outline',
};

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: '#000000' },
};

function TakvimPlaceholder() {
  return <Text style={styles.title}>Takvim</Text>;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
        <StatusBar style="light" />
        <NavigationContainer theme={theme}>
          <Tab.Navigator
            initialRouteName="Antrenman"
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarLabelPosition: 'below-icon',
              tabBarActiveTintColor: '#FF0000',
              tabBarInactiveTintColor: '#999999',
              tabBarStyle: styles.tabBar,
              tabBarIcon: ({ color }) => (
                <Ionicons name={tabIcons[route.name]} size={24} color={color} />
              ),
            })}
          >
            <Tab.Screen name="Takvim" component={TakvimPlaceholder} />
            <Tab.Screen name="Antrenman" component={AntrenmanScreen} />
            <Tab.Screen name="Profil" component={ProfilScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  tabBar: {
    backgroundColor: '#191919',
    borderTopWidth: 0,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
    margin: 24,
  },
});
