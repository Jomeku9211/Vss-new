import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { DashboardScreen } from '../../production-head/screens/DashboardScreen';
import { OrdersScreen } from '../../production-head/screens/OrdersScreen';
import { OrderDetailsScreen } from '../../production-head/screens/OrderDetailsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

interface ProductionHeadNavigatorProps {
  onLogout: () => void;
}

const ProductionHeadTabs: React.FC<ProductionHeadNavigatorProps> = ({ onLogout }) => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#e1e8ed',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarActiveTintColor: '#9b59b6',
        tabBarInactiveTintColor: '#7f8c8d',
        headerStyle: {
          backgroundColor: '#9b59b6',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ color, fontSize: size }}>📊</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          tabBarLabel: 'Orders',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ color, fontSize: size }}>📋</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export const ProductionHeadNavigator: React.FC<ProductionHeadNavigatorProps> = ({ onLogout }) => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MainTabs"
        component={ProductionHeadTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="OrderDetails"
        component={OrderDetailsScreen}
        options={{
          title: 'Order Details',
          headerStyle: {
            backgroundColor: '#9b59b6',
          },
          headerTintColor: '#fff',
        }}
      />
    </Stack.Navigator>
  );
};
