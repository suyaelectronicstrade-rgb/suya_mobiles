// HomeScreen/components/Header.js
import React, { memo } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import theme from '../../../../helpers/theme';
import { responsiveWidth } from '../../../../helpers/responsiveStyles';
import { headerStyles } from './styles';

const Badge = memo(({ count }) => {
  if (!count || count <= 0) return null;
  return (
    <View style={headerStyles.notificationBadge}>
      <Text style={headerStyles.badgeText}>{count > 99 ? '99+' : count}</Text>
    </View>
  );
});

const Header = ({ onMenuPress, onNotificationPress }) => {
  const navigation = useNavigation();
  const { notificationCount, cartCount, orderCount } = useSelector(state => state.badges);

  return (
    <View style={headerStyles.container}>
      <View style={headerStyles.leftIcons}>
        <TouchableOpacity 
          style={headerStyles.menuButton} 
          onPress={onMenuPress}
          activeOpacity={0.7}
        >
          <Icon name="menu" size={responsiveWidth(24)} color="#111827" />
        </TouchableOpacity>

        <FastImage
          source={require('../../../../assets/images/images/logo.png')}
          style={headerStyles.logo}
          resizeMode={FastImage.resizeMode.contain}
        />
      </View>
      <View style={headerStyles.rightIcons}>
        {/* Order Icon */}
        <TouchableOpacity 
          style={headerStyles.iconButton} 
          onPress={() => navigation.navigate('Orders')}
          activeOpacity={0.7}
        >
          <Icon name="package-variant" size={responsiveWidth(22)} color="#4B5563" />
          <Badge count={orderCount} />
        </TouchableOpacity>

        {/* Cart Icon */}
        <TouchableOpacity 
          style={headerStyles.iconButton} 
          onPress={() => navigation.navigate('Cart')}
          activeOpacity={0.7}
        >
          <Icon name="cart-outline" size={responsiveWidth(22)} color="#4B5563" />
          <Badge count={cartCount} />
        </TouchableOpacity>

        {/* Notification Icon */}
        <TouchableOpacity 
          style={headerStyles.iconButton} 
          onPress={onNotificationPress}
          activeOpacity={0.7}
        >
          <Icon name="bell-outline" size={responsiveWidth(22)} color="#4B5563" />
          <Badge count={notificationCount} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default memo(Header);
