// HomeScreen/index.js
import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, RefreshControl, StyleSheet, ToastAndroid, InteractionManager, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from '@d11/react-native-fast-image';
import { getBrands } from '../../../../api/productApi';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import Header from '../screens/HomeScreenHelpers/Header';
import SearchBar from '../screens/HomeScreenHelpers/SearchBar';
import CategoryTabs from '../screens/HomeScreenHelpers/CategoryTabs';
import PromoCarousel from '../screens/HomeScreenHelpers/PromoCarousel';
import SellCashSection from '../screens/HomeScreenHelpers/SellCashSection';
import theme from '../../../helpers/theme';
import CView from '../../../components/common/CView';

import QuickActions from '../screens/HomeScreenHelpers/QuickActions';

const BRANDS_CACHE_KEY = 'home_brands_cache';

const HomeScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [brands, setBrands] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const navigation = useNavigation();

  const loadCachedBrands = useCallback(async () => {
    try {
      const cachedData = await AsyncStorage.getItem(BRANDS_CACHE_KEY);
      if (cachedData) {
        setBrands(JSON.parse(cachedData));
        setLoading(false);
      }
    } catch (e) {
      console.error('Error loading brands cache:', e);
    }
  }, []);

  const saveBrandsToCache = useCallback(async (data) => {
    try {
      await AsyncStorage.setItem(BRANDS_CACHE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving brands cache:', e);
    }
  }, []);

  const fetchBrands = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      const data = await getBrands();
      const brandsList = Array.isArray(data) ? data : [];
      setBrands(brandsList);
      await saveBrandsToCache(brandsList);

      if (brandsList.length > 0) {
        const imagesToPrefetch = brandsList
          .filter(brand => brand.image)
          .map(brand => ({
            uri: brand.image,
            priority: FastImage.priority.low,
            cache: FastImage.cacheControl.immutable,
          }));
        FastImage.preload(imagesToPrefetch);
      }
    } catch (error) {
      console.warn('Failed to fetch brands:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [saveBrandsToCache]);

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      await loadCachedBrands();
      InteractionManager.runAfterInteractions(() => {
        if (active) {
          fetchBrands(true);
        }
      });
    };

    initialize();
    return () => { active = false; };
  }, [fetchBrands, loadCachedBrands]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchBrands(true);
  }, [fetchBrands]);

  const handleToggleDrawer = useCallback(() => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  }, [navigation]);

  const handleCategorySelect = useCallback((category) => {
    setSelectedCategory(category.name);
    navigation.navigate('SearchScreen', {
      brandId: category.id,
      brandName: category.name
    });
  }, [navigation]);

  const handleCategoryItemPress = useCallback((item) => {
    const routeMap = {
      'Mobile': { name: 'Sell' },
      'Tablet': { name: 'Sell', params: { deviceType: 'tablet' } },
      'Laptop': { name: 'SelectBrandScreen' },
    };

    const route = routeMap[item.name];
    if (route) {
      navigation.navigate(route.name, route.params);
    } else {
      ToastAndroid.show(`Feature coming soon for ${item.name}`, ToastAndroid.SHORT);
    }
  }, [navigation]);

  return (
    <CView edges={['top', 'bottom']} style={styles.container}>
      <Header
        onMenuPress={handleToggleDrawer}
        onNotificationPress={() => navigation.navigate('Notification')}
      />

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onPress={() => navigation.navigate('SearchScreen')}
          placeholder="Search phones, laptops & more..."
        />

        <CategoryTabs
          brands={brands}
          selectedCategory={selectedCategory}
          onCategorySelect={handleCategorySelect}
          loading={loading}
        />

        <PromoCarousel />

        <SellCashSection
          onItemPress={handleCategoryItemPress}
        />

        <QuickActions />

        <View style={{ height: 40 }} />
      </ScrollView>
    </CView>
  );
};


export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flexGrow: 1,
    // paddingBottom: 16,
  },
});