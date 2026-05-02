import React from 'react';
import { View, TextInput, StyleSheet, FlatList, Text, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../../../helpers/theme';
import PhoneCard from '../../../components/PhoneCard';
import FilterModal from '../../../components/FilterModal';
import { useNavigation } from '@react-navigation/native';
import { addToFavorites, getBrands, removeFromFavorites, subscribeToMobileModels, subscribeToMobileModelsByBrand, subscribeFavorites } from '../../../../api/productApi';
import NoData from '../../../components/NoData';
import CView from '../../../components/common/CView';
import auth from '@react-native-firebase/auth';
import { responsiveWidth } from '../../../helpers/responsiveStyles';

export default function SearchScreen({ route }) {
  const { brandId, brandName } = route.params || {};
  const [allModels, setAllModels] = React.useState([]);
  const [brands, setBrands] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let unsubscribe;
    setLoading(true);
    if (brandId) {
      unsubscribe = subscribeToMobileModelsByBrand(
        brandId,
        (data) => {
          setAllModels(data);
          setLoading(false);
        },
        () => setLoading(false)
      );
    } else {
      unsubscribe = subscribeToMobileModels(
        (data) => {
          setAllModels(data);
          setLoading(false);
        },
        () => setLoading(false)
      );
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [brandId]);

  const initialModels = brandId ? allModels.filter(model => model.brandId === brandId) : allModels;
  const [searchQuery, setSearchQuery] = React.useState('');
  const [results, setResults] = React.useState(initialModels);
  const [selectedCategory, setSelectedCategory] = React.useState(brandName || 'All');
  const [filterModalVisible, setFilterModalVisible] = React.useState(false);
  const [filters, setFilters] = React.useState({
    priceRange: [0, 300000],
    ramFilter: [],
    storageFilter: [],
    screenSizeFilter: [],
    batteryFilter: [],
    cameraFilter: [],
  });
  const [favorites, setFavorites] = React.useState({});
  const debounceTimeout = React.useRef(null);
  const navigation = useNavigation();

  const isFilterApplied = React.useMemo(() => {
    const { priceRange, ramFilter, storageFilter, screenSizeFilter, batteryFilter, cameraFilter } = filters;
    return (
      priceRange[0] !== 0 ||
      priceRange[1] !== 300000 ||
      ramFilter.length > 0 ||
      storageFilter.length > 0 ||
      screenSizeFilter.length > 0 ||
      batteryFilter.length > 0 ||
      cameraFilter.length > 0
    );
  }, [filters]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(() => {
      applyFilters(query, selectedCategory, filters);
    }, 200);
  };

  const getLowestPriceVariant = React.useCallback((model) => {
    if (!model?.conditionPricing) return null;

    let lowestPrice = null;
    Object.entries(model.conditionPricing).forEach(([ram, conditions]) => {
      Object.entries(conditions).forEach(([condition, pricing]) => {
        if (pricing?.available_count > 0 && pricing?.original_price > 0) {
          if (!lowestPrice || pricing.original_price < lowestPrice.original_price) {
            lowestPrice = {
              ram,
              condition,
              ...pricing
            };
          }
        }
      });
    });
    return lowestPrice;
  }, []);

  const applyFilters = React.useCallback((query, category, filters) => {
    const {
      priceRange = [0, 300000],
      ramFilter = [],
      storageFilter = [],
      screenSizeFilter = [],
      batteryFilter = [],
      cameraFilter = [],
    } = filters;

    const filteredPhones = allModels.filter((model) => {
      if (!model) return false;

      // Brand filter
      if (brandId && model.brandId !== brandId) return false;

      // Search query filter
      const searchableText = [
        model.modelName,
        model.brandName,
        model.ram,
        model.internalStorage
      ].flat().filter(Boolean).join(' ').toLowerCase();

      const matchesQuery = !query || searchableText.includes(query.toLowerCase());

      // Get lowest price variant
      const lowestPriceVariant = getLowestPriceVariant(model);
      if (!lowestPriceVariant) return false;

      // Price filter
      const price = lowestPriceVariant.discount_price || lowestPriceVariant.original_price;
      const matchesPrice = price >= priceRange[0] && price <= priceRange[1];

      // RAM filter - check if any selected RAM matches any of the available RAM options
      const modelRams = Object.keys(model.conditionPricing || {});
      const matchesRam = ramFilter.length === 0 ||
        ramFilter.some(ram => modelRams.includes(ram));

      // Storage filter
      const matchesStorage = storageFilter.length === 0 ||
        (model.internalStorage && storageFilter.some(s =>
          model.internalStorage.toString().includes(s)));

      // Other filters
      const matchesScreenSize = screenSizeFilter.length === 0 ||
        (model.screenSize && screenSizeFilter.includes(model.screenSize));
      const matchesBattery = batteryFilter.length === 0 ||
        (model.batteryCapacity && batteryFilter.includes(model.batteryCapacity));
      const matchesCamera = cameraFilter.length === 0 ||
        (model.camera && cameraFilter.includes(model.camera));

      return (
        matchesQuery &&
        matchesPrice &&
        matchesRam &&
        matchesStorage &&
        matchesScreenSize &&
        matchesBattery &&
        matchesCamera &&
        (category === 'All' || model.brandName === category)
      );
    });

    setResults(filteredPhones);
  }, [allModels, brandId, getLowestPriceVariant]);

  const handleApplyFilters = () => {
    setFilterModalVisible(false);
    applyFilters(searchQuery, selectedCategory, filters);
  };

  const handleResetFilters = () => {
    const resetFilters = {
      priceRange: [0, 300000],
      ramFilter: [],
      storageFilter: [],
      screenSizeFilter: [],
      batteryFilter: [],
      cameraFilter: [],
    };
    setFilters(resetFilters);
    setSelectedCategory(brandName || 'All');
    setSearchQuery('');
    applyFilters('', brandName || 'All', resetFilters);
  };

  React.useEffect(() => {
    const initialFilters = {
      priceRange: [0, 300000],
      ramFilter: [],
      storageFilter: [],
      screenSizeFilter: [],
      batteryFilter: [],
      cameraFilter: [],
    };
    setFilters(initialFilters);
    if (allModels.length > 0) {
      applyFilters(searchQuery, selectedCategory, initialFilters);
    }
  }, [allModels.length]);

  React.useEffect(() => {
    applyFilters(searchQuery, selectedCategory, filters);
  }, [selectedCategory, filters, searchQuery, allModels]);

  const handlePhonePress = (phone) => {
    navigation.navigate('MobileDetails', { phone });
  };

  // Update toggle handler
  const handleToggleFavorite = async (productId) => {
    const userId = auth().currentUser?.uid;
    if (!userId) {
      navigation.navigate('Login');
      return;
    }

    try {
      const isFavorite = Boolean(favorites[productId]);

      // Optimistic update
      setFavorites(prev => ({
        ...prev,
        [productId]: !isFavorite
      }));

      // Perform the actual update
      if (isFavorite) {
        await removeFromFavorites(userId, productId);
      } else {
        await addToFavorites(userId, productId);
      }
    } catch (error) {
      // Revert on error
      setFavorites(prev => ({
        ...prev,
        [productId]: !prev[productId]
      }));
      console.error('Error toggling favorite:', error);
    }
  };

  // Add favorites subscription
  React.useEffect(() => {
    let unsubscribeFavorites = null;
    const userId = auth().currentUser?.uid;

    if (userId) {
      unsubscribeFavorites = subscribeFavorites(
        userId,
        (favoriteIds) => {
          setFavorites(favoriteIds);
        },
        (error) => {
          console.error('Favorites subscription error:', error);
          setFavorites({});
        }
      );
    } else {
      setFavorites({});
    }

    return () => {
      if (unsubscribeFavorites) {
        unsubscribeFavorites();
      }
    };
  }, [auth().currentUser?.uid]);

  // Update renderItem to handle favorites properly
  const renderItem = React.useCallback(({ item }) => (
    <PhoneCard
      key={`search-${item.id}`}
      phone={{
        ...item,
        image: item.imageModel,
        lowestPriceVariant: getLowestPriceVariant(item),
      }}
      onPress={() => handlePhonePress(item)}
      onToggleFavorite={() => handleToggleFavorite(item.id)}
      isFavorite={Boolean(favorites[item.id])}
      vertical={true}
    />
  ), [favorites, handlePhonePress, getLowestPriceVariant]);

  return (
    <CView edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.searchBarContainer}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => setFilterModalVisible(true)}
        >
          <Icon name="tune-variant" size={responsiveWidth(20)} color="#666" />
        </TouchableOpacity>
        <View style={styles.searchInputContainer}>
          <Icon name="magnify" size={20} color={theme.colors.placeholder} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search phones by name or brand..."
            placeholderTextColor={theme.colors.placeholder}
            value={searchQuery}
            onChangeText={handleSearch}
          />
        </View>
        {isFilterApplied && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleResetFilters}
          >
            <Icon name="restart" size={24} color={theme.colors.error} />
          </TouchableOpacity>
        )}
      </View>
      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => `search-${item.id}`}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<NoData message="No results found" icon="magnify-close" />}
          numColumns={2}
          extraData={favorites} // Add this to force re-render when favorites change
        />
      )}
      {/* Remove the Modal wrapper and render FilterModal directly */}
      {filterModalVisible && (
        <FilterModal
          visible={filterModalVisible}
          onClose={() => setFilterModalVisible(false)}
          filters={filters}
          setFilters={setFilters}
          onApply={handleApplyFilters}
        />
      )}
    </CView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 10,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.placeholder,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: theme.colors.text,
  },
  iconButton: {
    padding: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
    marginTop: 16,
  },
});
