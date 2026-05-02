// HomeScreen/components/SearchBar.js
import React, { memo } from 'react';
import { View, TouchableOpacity, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { responsiveWidth } from '../../../../helpers/responsiveStyles';
import { searchBarStyles } from './styles';

const SearchBar = ({ value, onChangeText, onPress, placeholder }) => {
  return (
    <View style={searchBarStyles.container}>
      <TouchableOpacity 
        style={searchBarStyles.searchBar} 
        onPress={onPress}
        activeOpacity={0.9}
      >
        <Icon name="magnify" size={responsiveWidth(20)} color="#9CA3AF" />
        <TextInput
          placeholder={placeholder}
          style={searchBarStyles.input}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={onChangeText}
          editable={false}
          pointerEvents="none"
        />
        <View style={searchBarStyles.filterButton}>
          <Icon name="tune" size={responsiveWidth(18)} color="#6B7280" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default memo(SearchBar);