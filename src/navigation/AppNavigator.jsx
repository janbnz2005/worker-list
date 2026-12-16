import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import CreateFirstListScreen from '../screens/CreateFirstListScreen';
import ListsScreen from '../screens/ListsScreen';
import SearchScreen from '../screens/SearchScreen';
import LoansScreen from '../screens/LoansScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AddWorkerScreen from '../screens/AddWorkerScreen';
import EditWorkerScreen from '../screens/EditWorkerScreen';
import WorkerDetailsScreen from '../screens/WorkerDetailsScreen';
import AddLoanScreen from '../screens/AddLoanScreen';
import LoanDetailsScreen from '../screens/LoanDetailsScreen';
import colors from '../theme/colors';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TAB_ICONS = {
  Lists: { focused: 'list', unfocused: 'list-outline' },
  Search: { focused: 'search', unfocused: 'search-outline' },
  Loans: { focused: 'wallet', unfocused: 'wallet-outline' },
  Settings: { focused: 'settings', unfocused: 'settings-outline' },
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused, color, size }) => {
          const iconSet = TAB_ICONS[route.name] || TAB_ICONS.Lists;
          const iconName = focused ? iconSet.focused : iconSet.unfocused;
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Lists" component={ListsScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Loans" component={LoansScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isLoading, workerLists } = useApp();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (workerLists.length === 0) {
    return <CreateFirstListScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.white,
          headerTitleStyle: {
            fontWeight: '700',
            color: colors.white,
            fontSize: 18,
          },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddWorker"
          component={AddWorkerScreen}
          options={{ title: 'Add Worker' }}
        />
        <Stack.Screen
          name="EditWorker"
          component={EditWorkerScreen}
          options={{ title: 'Edit Worker' }}
        />
        <Stack.Screen
          name="WorkerDetails"
          component={WorkerDetailsScreen}
          options={{ title: 'Worker Details' }}
        />
        <Stack.Screen
          name="AddLoan"
          component={AddLoanScreen}
          options={{ title: 'Add Loan' }}
        />
        <Stack.Screen
          name="LoanDetails"
          component={LoanDetailsScreen}
          options={{ title: 'Loan Details' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
