// HomeScreen/components/SellCashSection.js
import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { responsiveWidth } from '../../../../helpers/responsiveStyles';
import { sellCashStyles } from './styles';
import FastImage from '@d11/react-native-fast-image';

const SELL_CATEGORIES = [
  { id: 1, name: 'Mobile', image: 'https://cdn-icons-png.flaticon.com/512/644/644458.png', trending: true },
  { id: 2, name: 'Tablet', image: 'https://cdn-icons-png.flaticon.com/512/164/164431.png', trending: true },
  { id: 3, name: 'Laptop', image: 'https://cdn-icons-png.flaticon.com/512/428/428001.png', trending: true },
  { id: 4, name: 'Watch', image: 'https://cdn-icons-png.flaticon.com/512/3109/3109881.png', trending: false },
  { id: 5, name: 'Gaming', image: 'https://cdn-icons-png.flaticon.com/512/3408/3408506.png', trending: false },
  { id: 6, name: 'Camera', image: 'https://cdn-icons-png.flaticon.com/512/1042/1042339.png', trending: false },
  { id: 7, name: 'TV', image: 'https://cdn-icons-png.flaticon.com/512/716/716429.png', trending: false },
  { id: 8, name: 'AC', image: 'https://cdn-icons-png.flaticon.com/512/911/911409.png', trending: false },
];

const CategoryItem = memo(({ item, onItemPress }) => (
  <TouchableOpacity
    style={sellCashStyles.categoryCard}
    onPress={() => onItemPress(item)}
    activeOpacity={0.7}
  >
    <View style={sellCashStyles.imageContainer}>
      <FastImage
        source={{ uri: item.image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
        style={sellCashStyles.categoryImage}
        resizeMode={FastImage.resizeMode.contain}
      />
      {item.trending && (
        <View style={sellCashStyles.trendingBadge}>
          <Icon name="lightning-bolt" size={responsiveWidth(10)} color="white" />
        </View>
      )}
    </View>
    <Text numberOfLines={1} style={sellCashStyles.categoryName}>{item.name}</Text>
    <Text style={sellCashStyles.categorySubtext}>Sell Now</Text>
  </TouchableOpacity>
));

const SellCashSection = ({ onItemPress }) => {
  const renderCategoryItem = useCallback(({ item }) => (
    <CategoryItem item={item} onItemPress={onItemPress} />
  ), [onItemPress]);

  return (
    <View style={sellCashStyles.container}>
      <View style={sellCashStyles.header}>
        <Text style={sellCashStyles.title}>Sell for Instant Cash</Text>
        <TouchableOpacity activeOpacity={0.7}>
          <Text style={sellCashStyles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={SELL_CATEGORIES}
        renderItem={renderCategoryItem}
        numColumns={4}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={sellCashStyles.grid}
        keyExtractor={(item) => item.id.toString()}
        columnWrapperStyle={sellCashStyles.columnWrapper}
      />
    </View>
  );
};

export default memo(SellCashSection);