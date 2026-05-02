import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import AdminProfile from './AdminProfile';
import AdminDashboard from './AdminDashboard';
import AdminOrders from './AdminOrders';
import CreateScreen from './CreateScreen';
import AdminSellproduct from './AdminSellproduct';
import UserManagement from '../screens/UserManagement';
import CustomTabBar from '../../../components/common/CustomTabBar';

const Tab = createBottomTabNavigator();
const renderTabBar = (props) => <CustomTabBar {...props} />;

export default function AdminsBottomTab() {

  const { role } = useSelector((state) => state.auth);
  const { orderCount } = useSelector((state) => state.badges);

  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{
        lazy: true,
        headerShown: false,
      }}>
      <Tab.Screen
        name="Dashboard"
        component={AdminDashboard}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="view-dashboard" color={color} size={size} />,
        }}
      />
      {role === 'admin' && (
        <Tab.Screen
          name="Create"
          component={CreateScreen}
          options={{
            tabBarIcon: ({ color, size }) => <Icon name="plus" color={color} size={size} />,
          }}
        />
      )}
      {role === 'admin' && (
        <Tab.Screen
          name="BuyProducts"
          component={AdminSellproduct}
          options={{
            tabBarIcon: ({ color, size }) => <Ionicons name="pricetag" color={color} size={size} />,
          }}
        />
      )}
      <Tab.Screen
        name="Orders"
        component={AdminOrders}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="cart" color={color} size={size} />,
          tabBarBadge: orderCount,
        }}
      />
      {/* Only show UserManagement for admin users */}
      {role === 'admin' && (
        <Tab.Screen
          name="UserManagement"
          component={UserManagement}
          options={{
            tabBarIcon: ({ color, size }) => <Icon name="account-group" color={color} size={size} />,
          }}
        />
      )}
      <Tab.Screen
        name="Profile"
        component={AdminProfile}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="account" color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}
