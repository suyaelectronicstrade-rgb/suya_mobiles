import { View, TouchableOpacity, ActivityIndicator, FlatList, Animated, StyleSheet } from 'react-native';
import React, { useEffect, useState, useMemo, useCallback, memo, useRef } from 'react';
import { Searchbar, Text } from 'react-native-paper';
import FastImage from '@d11/react-native-fast-image';
import { FlashList } from '@shopify/flash-list';
import Ionicons from 'react-native-vector-icons/Ionicons';
import NoData from '../../../components/NoData';
import styles from './MobileModelsCard.styles';
import { brandSeriesMap } from '../../../helpers/list';
import theme from '../../../helpers/theme';
import { getMobileModelsWithFilters, loadModelVariants, getTabletModelsList } from '../../../../api/productApi';
import { LinearGradient } from 'react-native-linear-gradient';
import CView from '../../../components/common/CView';
import DetailHeader from '../../../components/common/DetailHeader';

const SkeletonLoader = memo(() => {
  const animatedValue = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-350, 350]
  });

  return (
    <View style={styles.skeletonContainer}>
      {Array.from({ length: 12 }).map((_, idx) => (
        <View key={idx} style={styles.skeletonCard}>
          <View style={styles.shimmerOverlay}>
            <Animated.View
              style={[
                styles.shimmer,
                {
                  transform: [{ translateX }]
                }
              ]}
            >
              <LinearGradient
                style={{ width: '100%', height: '100%' }}
                colors={['transparent', 'rgba(255, 255, 255, 0.485)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </Animated.View>
          </View>
        </View>
      ))}
    </View>
  );
});

const SeriesChips = memo(({ seriesList, selectedSeries, onSelectSeries }) => {
  const listRef = useRef(null);

  useEffect(() => {
    if (selectedSeries && seriesList.length > 0) {
      const index = seriesList.indexOf(selectedSeries);
      if (index !== -1) {
        listRef.current?.scrollToIndex({
          index,
          animated: true,
          viewPosition: 0.5
        });
      }
    }
  }, [selectedSeries, seriesList]);

  return (
    <View style={styles.seriesChipsOuterContainer}>
      <FlatList
        ref={listRef}
        data={seriesList}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.seriesScrollContainer}
        onScrollToIndexFailed={(info) => {
          setTimeout(() => {
            listRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.5 });
          }, 100);
        }}
        renderItem={({ item: series }) => {
          const isSelected = selectedSeries === series;
          return (
            <TouchableOpacity
              onPress={() => onSelectSeries(series)}
              style={[
                styles.chip,
                isSelected ? styles.chipSelected : styles.chipDefault
              ]}
            >
              <View style={styles.selectedChipContent}>
                <Text
                  style={[
                    styles.chipText,
                    isSelected && styles.chipTextSelected
                  ]}
                  numberOfLines={1}
                >
                  {series}
                </Text>
                {isSelected && <Ionicons name="close-circle" size={16} color="#fff" style={{ marginLeft: 4 }} />}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
});

const ModelCard = memo(({ item, onPress, deviceType, brandId, navigation }) => (
  <TouchableOpacity
    style={styles.card}
    onPress={async () => {
      const variants = deviceType === 'tablet' ? [] : await loadModelVariants(item.id);
      navigation.navigate('ModelDetailsScreen', {
        modelId: item.id,
        brandId: brandId,
        modelName: item.name,
        image: item.imageUrl,
        basePrice: item.basePrice,
        variants: variants,
        deviceType: deviceType
      });
    }}
    activeOpacity={0.7}
  >
    <FastImage
      source={{
        uri: item.imageUrl,
        priority: FastImage.priority.high,
        cache: FastImage.cacheControl.immutable
      }}
      style={styles.image}
      resizeMode={FastImage.resizeMode.contain}
    />
    <Text
      style={styles.modelText}
      numberOfLines={2}
      ellipsizeMode="tail"
    >
      {item.name}
    </Text>
  </TouchableOpacity>
));

const MobileModelsCard = ({ route, navigation }) => {

  const { brandId, brandName, deviceType = 'mobile' } = route.params;
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeries, setSelectedSeries] = useState(null);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasFilterApplied, setHasFilterApplied] = useState(false);
  const ITEMS_PER_PAGE = 21; // Multiple of 3

  const abortControllerRef = useRef(null);
  const searchTimeoutRef = useRef(null);
  const isLoadingRef = useRef(false);

  const seriesList = useMemo(() => {
    if (!brandName) return [];
    let series = [];
    if (brandSeriesMap[brandName]) {
      series = brandSeriesMap[brandName];
    } else {
      const matchingBrands = Object.keys(brandSeriesMap).filter(
        key => brandName.toLowerCase().includes(key.toLowerCase()) ||
          key.toLowerCase().includes(brandName.toLowerCase())
      );
      series = matchingBrands.reduce((acc, brand) => [...acc, ...brandSeriesMap[brand]], []);
    }
    return [...new Set(series)].sort();
  }, [brandName]);

  const fetchModels = useCallback(async (options = {}) => {
    const {
      lastDocument = null,
      searchQuery: queryOverride = null,
      seriesName: seriesOverride = null,
      isLoadMore = false,
      forceRefresh = false
    } = options;

    if (!forceRefresh && isLoadingRef.current && !isLoadMore) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      if (!isLoadMore) {
        isLoadingRef.current = true;
        setLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      const actualSearchQuery = options.hasOwnProperty('searchQuery') ? options.searchQuery : searchQuery;
      const actualSeriesName = options.hasOwnProperty('seriesName') ? options.seriesName : selectedSeries;

      let result;
      if (deviceType === 'tablet') {
        result = await getTabletModelsList(brandId, {
          searchQuery: actualSearchQuery,
          limit: ITEMS_PER_PAGE,
          lastDoc: lastDocument
        });
      } else {
        result = await getMobileModelsWithFilters({
          brandId,
          brandName,
          searchQuery: actualSearchQuery,
          seriesName: actualSeriesName,
          limit: ITEMS_PER_PAGE,
          lastDoc: lastDocument
        });
      }

      const { models: newModels, hasMore: moreAvailable, lastDoc: newLastDoc } = result;

      if (isLoadMore) {
        setModels(prev => [...prev, ...newModels]);
      } else {
        setModels(newModels);
        setHasFilterApplied(!!(actualSearchQuery || actualSeriesName));
      }

      setHasMore(moreAvailable);
      setLastDoc(newLastDoc);
    } catch (e) {
      if (e.name !== 'AbortError') console.error('Error fetching models:', e);
    } finally {
      isLoadingRef.current = false;
      setLoading(false);
      setIsLoadingMore(false);
      setIsRefreshing(false);
    }
  }, [brandId, brandName, deviceType, searchQuery, selectedSeries]);

  const loadMore = useCallback(() => {
    if (!hasMore || isLoadingMore || loading || searchQuery || selectedSeries) return;
    fetchModels({ lastDocument: lastDoc, isLoadMore: true });
  }, [hasMore, isLoadingMore, loading, lastDoc, searchQuery, selectedSeries, fetchModels]);

  useEffect(() => {
    fetchModels({ forceRefresh: true });
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  const onChangeSearch = useCallback((query) => {
    const trimmedQuery = (query || '').trim();
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    setSearchQuery(trimmedQuery);

    if (!trimmedQuery) {
      setHasFilterApplied(false);
      fetchModels({ searchQuery: '', forceRefresh: true });
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {
      fetchModels({ searchQuery: trimmedQuery, forceRefresh: true });
    }, 400);
  }, [fetchModels]);

  const onSelectSeries = useCallback((series) => {
    const newSeries = series === selectedSeries ? null : series;
    setSelectedSeries(newSeries);
    if (newSeries) setSearchQuery('');
    fetchModels({ seriesName: newSeries, searchQuery: newSeries ? '' : searchQuery, forceRefresh: true });
  }, [selectedSeries, searchQuery, fetchModels]);

  const renderItem = useCallback(({ item }) => (
    <ModelCard
      item={item}
      navigation={navigation}
      brandId={brandId}
      deviceType={deviceType}
    />
  ), [navigation, brandId, deviceType]);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchModels({ forceRefresh: true });
  }, [fetchModels]);

  return (
    <CView edges={['bottom', 'top']} style={styles.container}>
      <DetailHeader 
        title={`${brandName} Models`}
        onBackPress={() => navigation.goBack()}
      />

      <Searchbar
        placeholder="Search models..."
        onChangeText={onChangeSearch}
        value={searchQuery}
        style={styles.searchBar}
        inputStyle={styles.searchInput}
      />

      {loading && !isRefreshing ? (
        <SkeletonLoader />
      ) : (
        <View style={styles.listWrapper}>
          <FlashList
            data={models}
            renderItem={renderItem}
            numColumns={3}
            ListHeaderComponent={
              deviceType === 'mobile' ? (
                <SeriesChips
                  seriesList={seriesList}
                  selectedSeries={selectedSeries}
                  onSelectSeries={onSelectSeries}
                />
              ) : null
            }
            estimatedItemSize={180}
            keyExtractor={(item) => item.id}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            removeClippedSubviews={true}
            showsVerticalScrollIndicator={false}
            onRefresh={handleRefresh}
            refreshing={isRefreshing}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
            ListEmptyComponent={
              !loading && (
                <NoData
                  message={
                    searchQuery || selectedSeries
                      ? `No ${selectedSeries ? `${selectedSeries} found` : 'models found'}`
                      : `No ${brandName} models available`
                  }
                  icon="phone-off"
                />
              )
            }
            ListFooterComponent={() =>
              isLoadingMore ? (
                <View style={styles.paginationLoader}>
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                </View>
              ) : null
            }
          />
        </View>
      )}
    </CView>
  );
};

export default memo(MobileModelsCard);
