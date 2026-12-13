// App.js
// Loads fonts, provides shared state, and sets up navigation (Tabs + Stack)

import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, Fraunces_500Medium, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
} from '@expo-google-fonts/figtree';

import { KitchenProvider } from './src/context/KitchenContext';
import KitchenScreen from './src/screens/KitchenScreen';
import MealIdeasScreen from './src/screens/MealIdeasScreen';
import MealDetailsScreen from './src/screens/MealDetailsScreen';
import SavingsScreen from './src/screens/SavingsScreen';
import { colors, fonts, shadow } from './src/theme';
import { TAB_BAR_HEIGHT, useTabBarOffset } from './src/utils/layout';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Cream background behind every screen
const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background },
};

// Meals tab: list of meal ideas -> meal details
function MealsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MealIdeas" component={MealIdeasScreen} />
      <Stack.Screen name="MealDetails" component={MealDetailsScreen} />
    </Stack.Navigator>
  );
}

const TAB_ICONS = { Kitchen: 'nutrition', Meals: 'restaurant', Savings: 'wallet' };

// Floating white tab bar
function MainTabs() {
  const bottom = useTabBarOffset();

  return (
    <Tab.Navigator
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.action,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: { fontFamily: fonts.bodySemiBold, fontSize: 11 },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom,
          height: TAB_BAR_HEIGHT,
          paddingTop: 8,
          paddingBottom: 8,
          borderRadius: 24,
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: colors.divider,
          backgroundColor: colors.surface,
          ...shadow.card,
        },
        tabBarIcon: ({ color, focused }) => {
          const name = TAB_ICONS[route.name];
          return <Ionicons name={focused ? name : `${name}-outline`} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Kitchen" component={KitchenScreen} />
      <Tab.Screen name="Meals" component={MealsStack} options={{ popToTopOnBlur: true }} />
      <Tab.Screen name="Savings" component={SavingsScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
  });

  // Simple loading screen until the fonts are ready
  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.action} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <KitchenProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="dark" />
          <MainTabs />
        </NavigationContainer>
      </KitchenProvider>
    </SafeAreaProvider>
  );
}
