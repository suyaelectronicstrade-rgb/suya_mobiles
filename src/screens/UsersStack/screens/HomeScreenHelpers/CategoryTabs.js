// HomeScreen/components/CategoryTabs.js
import React, { memo } from 'react';
import { View, ScrollView, TouchableOpacity, Text } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { categoryTabsStyles } from './styles';

const CategoryTab = memo(({ category, isSelected, onCategorySelect }) => (
  <TouchableOpacity
    style={[
      categoryTabsStyles.tab,
      isSelected && categoryTabsStyles.selectedTab,
    ]}
    onPress={() => onCategorySelect(category)}
    activeOpacity={0.8}
  >
    {category.image ? (
      <FastImage
        source={{ uri: category.image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
        style={categoryTabsStyles.tabImage}
        resizeMode={FastImage.resizeMode.contain}
      />
    ) : (
      <View style={[
        categoryTabsStyles.tabImagePlaceholder,
        isSelected && categoryTabsStyles.selectedTabImagePlaceholder
      ]}>
        <Text style={[
          categoryTabsStyles.tabImagePlaceholderText,
          isSelected && categoryTabsStyles.selectedTabImagePlaceholderText
        ]}>
          {category.name === 'All' ? '⚡' : category.name[0]}
        </Text>
      </View>
    )}
    <Text style={[
      categoryTabsStyles.tabText,
      isSelected && categoryTabsStyles.selectedTabText,
    ]}>
      {category.name}
    </Text>
  </TouchableOpacity>
));

const CategoryTabs = ({ brands, selectedCategory, onCategorySelect, loading }) => {
  const fallbackCategories = [
    { id: 1, name: 'All', image: null },
    { id: 2, name: 'Mobile', image: 'https://cdn-icons-png.flaticon.com/128/0/191.png' },
    { id: 3, name: 'Laptop', image: 'https://cdn-icons-png.flaticon.com/128/428/428001.png' },
    { id: 4, name: 'Gaming', image: 'https://cdn-icons-png.flaticon.com/128/3408/3408506.png' },
    { id: 5, name: 'Watch', image: 'https://cdn-icons-png.flaticon.com/128/2972/2972449.png' },
  ];

  const categories = brands.length > 0 ? [{ id: 0, name: 'All', image: null }, ...brands] : fallbackCategories;

  if (loading && brands.length === 0) {
    return (
      <View style={categoryTabsStyles.container}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={categoryTabsStyles.scrollContent}>
          {[1, 2, 3, 4, 5].map((_, index) => (
            <View key={index} style={[categoryTabsStyles.tab, categoryTabsStyles.loadingTab]} />
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={categoryTabsStyles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={categoryTabsStyles.scrollContent}
        decelerationRate="fast"
      >
        {categories.map((category, index) => (
          <CategoryTab
            key={`${category.id}-${index}`}
            category={category}
            isSelected={selectedCategory === category.name}
            onCategorySelect={onCategorySelect}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default memo(CategoryTabs);