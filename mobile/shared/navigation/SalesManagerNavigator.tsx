import React from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { OrdersScreen } from '../../sales-manager/screens/OrdersScreen';
import { CreateOrderScreen } from '../../sales-manager/screens/CreateOrderScreen';
import { OrderDetailsScreen } from '../../sales-manager/screens/OrderDetailsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const PRIMARY = '#1A263B';
const TEXT_MUTED = '#7A8899';
const BORDER = '#E5E7EB';

interface SalesManagerNavigatorProps {
  onLogout: () => void;
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: BORDER, backgroundColor: '#fff' }}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            onPress={onPress}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14 }}
          >
            <View style={{ position: 'absolute', top: 0, height: 2, left: 0, right: 0, backgroundColor: isFocused ? PRIMARY : 'transparent' }} />
            <Text style={{ color: isFocused ? PRIMARY : TEXT_MUTED, fontWeight: '600' }}>{label as string}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const SalesManagerTabs: React.FC<SalesManagerNavigatorProps> = ({ onLogout }) => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: PRIMARY,
          shadowColor: 'transparent',
          elevation: 0,
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '700',
        },
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Create" component={CreateOrderScreen} />
      <Tab.Screen name="Orders" component={OrdersScreen} />
    </Tab.Navigator>
  );
};

export const SalesManagerNavigator: React.FC<SalesManagerNavigatorProps> = ({ onLogout }) => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MainTabs"
        component={SalesManagerTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="OrderDetails"
        component={OrderDetailsScreen}
        options={{
          title: 'Order Details',
          headerStyle: {
            backgroundColor: PRIMARY,
          },
          headerTintColor: '#fff',
        }}
      />
    </Stack.Navigator>
  );
};
