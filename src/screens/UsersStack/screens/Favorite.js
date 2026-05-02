import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { subscribeFavorites, removeFromFavorites } from '../../../../api/productApi';
import PhoneCard from '../../../components/PhoneCard';
import NoData from '../../../components/NoData';
import theme from '../../../helpers/theme';
import { responsiveMargin, responsivePadding, responsiveWidth } from '../../../helpers/responsiveStyles';

const Favorite = ({ navigation }) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = auth().currentUser?.uid;
    if (!userId) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeFavorites(
      userId,
      (favoriteIds) => {
        // Convert favoriteIds map to array of products
        const ids = Object.keys(favoriteIds);
        if (ids.length === 0) {
          setFavorites([]);
          setLoading(false);
          return;
        }

        // Fetch product details for favorite items
        firestore()
          .collection('mobileModels')
          .where(firestore.FieldPath.documentId(), 'in', ids)
          .get()
          .then(snapshot => {
            const products = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }));
            setFavorites(products);
            setLoading(false);
          })
          .catch(error => {
            console.error('Error fetching favorite products:', error);
            setFavorites([]);
            setLoading(false);
          });
      },
      (error) => {
        console.error('Favorites subscription error:', error);
        setFavorites([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [auth().currentUser?.uid]);

  const handleToggleFavorite = async (productId) => {
    const userId = auth().currentUser?.uid;
    if (!userId) return;

    try {
      await removeFromFavorites(userId, productId);
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  const handlePhonePress = (phone) => {
    navigation.navigate('MobileDetails', { phone });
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

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (favorites.length === 0) {
    return (
      <View style={styles.center}>
        <NoData message="No favorites yet!" icon="heart-off" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Favorites</Text>
      </View>
      <FlatList
        data={favorites}
        numColumns={2}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PhoneCard
            phone={{
              ...item,
              image: item.imageModel,
              lowestPriceVariant: getLowestPriceVariant(item),
            }}
            onPress={() => handlePhonePress(item)}
            onToggleFavorite={() => handleToggleFavorite(item.id)}
            isFavorite={true} // Always true since this is favorites screen
            vertical={true}
          />
        )}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 8,
  },
  header: {
    padding: responsivePadding(16),
    backgroundColor: theme.colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  backButton: {
    marginRight: responsiveMargin(16),
  },
  headerTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: 'bold',
  },
  listContent: {
    padding: responsivePadding(8),
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: responsivePadding(8),
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

});

export default Favorite;
