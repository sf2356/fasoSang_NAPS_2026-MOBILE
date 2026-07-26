import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './src/AuthContext';
import { colors } from './src/theme';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import CentresScreen from './src/screens/CentresScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.rouge },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '800' },
        tabBarActiveTintColor: colors.rouge,
        tabBarInactiveTintColor: colors.texteMuted,
        tabBarIcon: ({ focused }) => {
          const icons: Record<string, string> = {
            Accueil: '🏠', 'Mes dons': '🩸', Centres: '🏥', Notifications: '🔔', Profil: '👤',
          };
          return <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.5 }}>{icons[route.name]}</Text>;
        },
      })}
    >
      <Tabs.Screen name="Accueil" component={HomeScreen} options={{ title: 'FasoSang' }} />
      <Tabs.Screen name="Mes dons" component={HistoryScreen} />
      <Tabs.Screen name="Centres" component={CentresScreen} options={{ title: 'Centres de collecte' }} />
      <Tabs.Screen name="Notifications" component={NotificationsScreen} />
      <Tabs.Screen name="Profil" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

function Root() {
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <NavigationContainer>
      {user ? (
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.rouge },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: '800' },
          }}
        >
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="ModifierProfil" component={EditProfileScreen} options={{ title: 'Modifier mon profil' }} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.rouge },
            headerTintColor: '#fff',
          }}
        >
          <Stack.Screen name="Connexion" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Inscription" component={RegisterScreen} options={{ title: 'Devenir donneur' }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Root />
    </AuthProvider>
  );
}
