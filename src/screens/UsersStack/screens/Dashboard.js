import React from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, Text, ActivityIndicator, InteractionManager } from 'react-native';
import theme from '../../../helpers/theme';
import PhoneCard from '../../../components/PhoneCard';
import { FlashList } from '@shopify/flash-list';
import { getBrands, subscribeToMobileModels, subscribeFavorites, addToFavorites, removeFromFavorites } from '../../../../api/productApi';
import NoData from '../../../components/NoData';
import CView from '../../../components/common/CView';
import auth from '@react-native-firebase/auth';
import { styles } from '../../../styles/Dashboard.styles';

export default function Dashboard({ navigation }) {
  const [brands, setBrands] = React.useState([]);
  const [mobileModels, setMobileModels] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [favorites, setFavorites] = React.useState({});

  React.useEffect(() => {
    let unsubscribeModels = null;

    const task = InteractionManager.runAfterInteractions(() => {
      setLoading(true);
      getBrands()
        .then(data => setBrands(Array.isArray(data) ? data : []))
        .catch(() => setBrands([]));

      unsubscribeModels = subscribeToMobileModels(
        (data) => {
          setMobileModels(Array.isArray(data) ? data : []);
          setLoading(false);
        },
        () => {
          setMobileModels([]);
          setLoading(false);
        }
      );
    });

    return () => {
      task.cancel();
      if (unsubscribeModels) unsubscribeModels();
    };
  }, []);

  // Update favorites subscription
  React.useEffect(() => {
    let unsubscribeFavorites = null;
    let userId = null;

    const task = InteractionManager.runAfterInteractions(() => {
      userId = auth().currentUser?.uid;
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
    });

    return () => {
      task.cancel();
      if (unsubscribeFavorites) {
        unsubscribeFavorites();
      }
    };
  }, [auth().currentUser?.uid]);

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

  const handlePhonePress = (phone) => {
    navigation.navigate('MobileDetails', { phone });
  };

  const handleTodaysDealsPress = () => {
    navigation.navigate('TodayDeals');
  };
  const handleBestSellingPress = () => {
    navigation.navigate('MostSelling');
  };

  const getLowestPriceVariant = (item) => {
    if (!item.conditionPricing) return null;

    let lowestPrice = null;
    Object.entries(item.conditionPricing).forEach(([ram, conditions]) => {
      Object.entries(conditions).forEach(([condition, pricing]) => {
        if (pricing.available_count > 0 && pricing.original_price > 0) {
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
  };

  // Update the useMemo dependencies to include favorites
  const todaysDeals = React.useMemo(() =>
    mobileModels.filter(model => model.todaysDeal === true && getLowestPriceVariant(model)),
    [mobileModels, favorites]
  );

  const bestSelling = React.useMemo(() =>
    mobileModels.filter(model => model.mostSelling === true && getLowestPriceVariant(model)),
    [mobileModels, favorites]
  );

  // Improved renderPhoneCard for better responsive design
  const renderPhoneCard = React.useCallback(({ item, index, data }) => {
    return (
      <View style={styles.cardWrapper}>
        <PhoneCard
          phone={{
            ...item,
            image: item.imageModel,
            lowestPriceVariant: getLowestPriceVariant(item),
          }}
          onPress={() => handlePhonePress(item)}
          onToggleFavorite={() => handleToggleFavorite(item.id)}
          isFavorite={Boolean(favorites[item.id])}
          horizontal
        />
      </View>
    );
  }, [favorites, handlePhonePress, handleToggleFavorite]);

  return (
    <CView style={styles.mainContainer}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <Text variant="headlineMedium" style={styles.heading}>
          Mobile Phones
        </Text>

        <Text variant="bodyMedium" style={styles.subtitle}>
          Buy the latest mobile phones at the best prices
        </Text>

        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Today's Deals - Horizontal Carousel */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today's Deals</Text>
              <Text style={styles.showMoreText} onPress={handleTodaysDealsPress}>Show more</Text>
            </View>
            <View style={styles.carouselContainer}>
              {loading ? (
                <ActivityIndicator size="large" color={theme.colors.primary} />
              ) : (
                <FlashList
                  data={todaysDeals}
                  horizontal
                  renderItem={renderPhoneCard}
                  estimatedItemSize={160}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.flashListContent}
                  ListEmptyComponent={<NoData message="No deals available" icon="sale" />}
                  keyExtractor={item => `todaysdeal-${item.id}`}
                  extraData={favorites}
                />
              )}
            </View>
          </View>

          {/* Best Selling - Horizontal Carousel */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Best Selling</Text>
              <Text style={styles.showMoreText} onPress={handleBestSellingPress}>Show more</Text>
            </View>
            <View style={styles.carouselContainer}>
              {loading ? (
                <ActivityIndicator size="large" color={theme.colors.primary} />
              ) : (
                <FlashList
                  data={bestSelling}
                  horizontal
                  renderItem={renderPhoneCard}
                  estimatedItemSize={160}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.flashListContent}
                  ListEmptyComponent={<NoData message="No best sellers" icon="star-off" />}
                  keyExtractor={item => `bestselling-${item.id}`}
                  extraData={favorites}
                />
              )}
            </View>
          </View>
        </ScrollView>
        {/* <SupportFloatingButton /> */}
      </KeyboardAvoidingView>
    </CView>
  );
}


