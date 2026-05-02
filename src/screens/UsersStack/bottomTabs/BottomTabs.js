import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardDrawer from './DashboardDrawer';
import HomeScreen from './HomeScreen';
import Icons from 'react-native-vector-icons/FontAwesome5';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Cart from './Cart';
import Profile from './Profile';
import SellScreen from './SellScreen';
import Dashboard from '../screens/Dashboard';
import CustomTabBar from '../../../components/common/CustomTabBar';

const Tab = createBottomTabNavigator();
const renderTabBar = (props) => <CustomTabBar {...props} />;

import { useSelector } from 'react-redux';

export default function BottomTabs() {

  const { cartCount } = useSelector(state => state.badges);

  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{
        lazy: true,
        headerShown: false,
      }}>

      <Tab.Screen
        name="Home"
        component={DashboardDrawer}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="view-dashboard" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Sell"
        component={SellScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Icons name="mobile" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Buy"
        component={Dashboard}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="bag-handle-sharp" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Cart"
        component={Cart}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="cart" color={color} size={size} />,
          tabBarBadge: cartCount,
        }}
      />

      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="account" color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}
