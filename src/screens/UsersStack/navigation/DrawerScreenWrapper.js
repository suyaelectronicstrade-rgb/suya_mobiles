import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import theme from '../../../helpers/theme';
import { responsiveWidth } from '../../../helpers/responsiveStyles';

const Stack = createNativeStackNavigator();

// Wrapper for screens used in the Drawer Navigation
const DrawerScreenWrapper = ({ component: Component, title, screenName }) => {
  const ScreenWithHeader = ({ navigation }) => (
    <View style={{ flex: 1 }}>
      <Component navigation={navigation} />
    </View>
  );

  return (
    <Stack.Navigator>
      <Stack.Screen
        name={`${screenName}Stack`}
        component={ScreenWithHeader}
        options={({ navigation }) => ({
          title: title,
          headerLeft: () => (
            <TouchableOpacity
              style={{ marginLeft: 8 }}
              onPress={() => {
                if (navigation.canGoBack()) {
                  navigation.openDrawer(); // Ensure openDrawer is called correctly
                } else {
                  console.warn('Drawer navigation is not available.');
                }
              }}
            >
              <Icon
                name="menu"
                size={responsiveWidth(28)}
                color={theme.colors.primary}
              />
            </TouchableOpacity>
          ),
          headerStyle: {
            backgroundColor: theme.colors.surface,
          },
          headerTintColor: theme.colors.primary,
          headerShadowVisible: false,
        })}
      />
    </Stack.Navigator>
  );
};

export default DrawerScreenWrapper;
