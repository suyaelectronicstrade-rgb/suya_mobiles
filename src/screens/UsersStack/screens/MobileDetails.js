import React, { useState, useRef, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, ActivityIndicator, Dimensions, Alert, ToastAndroid } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from '@d11/react-native-fast-image';
import { styles } from '../../../styles/MobileDetails.styles';
import theme from '../../../helpers/theme';
import CView from '../../../components/common/CView';
import auth from '@react-native-firebase/auth';
import { addToCart, addToFavorites, removeFromFavorites } from '../../../../api/productApi';
import firestore from '@react-native-firebase/firestore';

const { width } = Dimensions.get('window');

export default function MobileDetails({ route, navigation }) {
  const { phone } = route.params;
  const [activeIndex, setActiveIndex] = useState(0);
  const [imageLoading, setImageLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const scrollViewRef = useRef(null);
  const user = auth().currentUser;
  const [isInCart, setIsInCart] = useState(false);

  // --- Variant Selection State ---
  // RAM, Storage, Condition
  const ramOptions = Array.isArray(phone.ram) ? phone.ram : [];
  const storageOptions = Array.isArray(phone.internalStorage) ? phone.internalStorage : [];
  const conditionOptions = phone.conditions ? Object.keys(phone.conditions) : [];
  // Default to first available
  const [selectedRam, setSelectedRam] = useState(ramOptions[0] || '');
  const [selectedStorage, setSelectedStorage] = useState(storageOptions[0] || '');
  const [selectedCondition, setSelectedCondition] = useState(conditionOptions[0] || '');

  // Add this near other state declarations
  const colorOptions = useMemo(() => {
    const colors = [];
    if (phone.colorOption && Array.isArray(phone.colorOption)) {
      colors.push(...phone.colorOption);
    } else if (phone.colorOption) {
      colors.push(phone.colorOption);
    }
    if (phone.colorOptions && Array.isArray(phone.colorOptions)) {
      colors.push(...phone.colorOptions);
    }
    return [...new Set(colors)]; // Remove duplicates
  }, [phone]);

  // --- Variant Pricing/Stock Logic ---
  // Try to get price/stock from conditionPricing (if available), else from conditions, else fallback
  const variantData = useMemo(() => {
    // Try conditionPricing (ram > condition > storage)
    if (phone.conditionPricing && selectedRam && selectedCondition) {
      const ramObj = phone.conditionPricing[selectedRam];
      if (ramObj && ramObj[selectedCondition]) {
        return ramObj[selectedCondition];
      }
    }
    // Try conditions (condition > fields)
    if (phone.conditions && selectedCondition && phone.conditions[selectedCondition]) {
      return phone.conditions[selectedCondition];
    }
    // Fallback: price/stock at root
    return {
      original_price: Number(phone.original_price) || 0,
      discount_price: Number(phone.discount_price) || 0,
      available_count: Number(phone.availabel_count) || 0,
      discountPercentage: phone.discountPercentage || 0
    };
  }, [phone, selectedRam, selectedCondition]);

  const price = variantData.discount_price > 0 ? variantData.discount_price : variantData.original_price;
  const originalPrice = variantData.original_price > 0 ? variantData.original_price : price;
  const discount = variantData.discountPercentage > 0
    ? variantData.discountPercentage
    : (originalPrice > 0 && price > 0 ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0);
  const stock = variantData.available_count !== undefined ? variantData.available_count : (phone.availabel_count || 0);

  // --- Images ---
  const getImageArray = () => {
    if (phone.otherImages && phone.otherImages.length > 0) {
      return phone.otherImages;
    } else if (phone.imageModel) {
      return [phone.imageModel];
    }
    return [];
  };
  const images = getImageArray();

  // --- Favorite status ---
  React.useEffect(() => {
    if (user && phone.id) {
      const userFavRef = firestore()
        .collection('favorites')
        .doc(user.uid)
        .collection('items')
        .doc(phone.id);

      return userFavRef.onSnapshot(doc => {
        setIsFavorite(doc.exists);
      });
    }
  }, [user, phone.id]);

  // Replace the old cart useEffect with this new one
  useEffect(() => {
    const checkInitialCartState = async () => {
      if (user && phone.id) {
        const cartRef = firestore()
          .collection('users')
          .doc(user.uid)
          .collection('cart')
          .where('productId', '==', phone.id);

        const snapshot = await cartRef.get();
        setIsInCart(!snapshot.empty);
      }
    };

    checkInitialCartState();

    // Set up real-time listener
    let unsubscribe = () => { };
    if (user && phone.id) {
      unsubscribe = firestore()
        .collection('users')
        .doc(user.uid)
        .collection('cart')
        .where('productId', '==', phone.id)
        .onSnapshot(snapshot => {
          setIsInCart(!snapshot.empty);
        }, error => {
          console.error("Cart subscription error:", error);
        });
    }

    return () => unsubscribe();
  }, [user, phone.id]);

  // --- Add to Cart ---
  const handleAddToCart = async () => {
    try {
      let missingFields = [];

      if (!selectedRam) missingFields.push('RAM');
      if (!selectedStorage) missingFields.push('Storage');
      if (!selectedCondition) missingFields.push('Condition');
      if (!selectedColor) missingFields.push('Color');

      if (missingFields.length > 0) {
        ToastAndroid.show(`Please select ${missingFields.join(', ')}`, ToastAndroid.SHORT);
        return;
      }


      if (!user) {
        Alert.alert(
          "Login Required",
          "Please login to add items to cart",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Login", onPress: () => navigation.navigate('Login', { returnTo: 'MobileDetails', params: route.params }) }
          ]
        );
        return;
      }

      if (isInCart) {
        navigation.navigate('Cart');
        return;
      }

      if (!stock || stock <= 0) {
        ToastAndroid.show('Item is not available', ToastAndroid.SHORT);
        return;
      }

      const productToAdd = {
        id: phone.id,
        brandName: phone.brandName,
        modelName: Array.isArray(phone.modelName) ? phone.modelName.join(' ') : phone.modelName,
        price: price,
        imageUrl: phone.imageModel || (phone.otherImages && phone.otherImages[0]),
        ram: selectedRam,
        storage: selectedStorage,
        condition: selectedCondition,
        color: selectedColor,
        stock: stock
      };

      await addToCart(user.uid, productToAdd, 1);
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to add item to cart");
    }
  };

  // --- Buy Now ---
  const handleBuyNow = async () => {
    let missingFields = [];

    if (!selectedRam) missingFields.push('RAM');
    if (!selectedStorage) missingFields.push('Storage');
    if (!selectedCondition) missingFields.push('Condition');
    if (!selectedColor) missingFields.push('Color');

    if (missingFields.length > 0) {
      ToastAndroid.show(`Please select ${missingFields.join(', ')}`, ToastAndroid.SHORT);
      return;
    }


    if (!stock || stock <= 0) {
      ToastAndroid.show('Item is not available', ToastAndroid.SHORT);
      return;
    }

    const orderData = {
      id: phone.id,
      brandName: phone.brandName,
      modelName: Array.isArray(phone.modelName) ? phone.modelName.join(' ') : phone.modelName,
      price: price,
      imageUrl: phone.imageModel || (phone.otherImages && phone.otherImages[0]),
      ram: selectedRam,
      storage: selectedStorage,
      condition: selectedCondition,
      color: selectedColor,
      stock: stock
    };
    await addToCart(user.uid, orderData, 1);
    setProcessing(true);
    setTimeout(() => {
      navigation.navigate('Cart');
      setProcessing(false);
    }, 1000);
  };

  // --- Favorite toggle ---
  const handleToggleFavorite = async () => {
    if (!user) {
      Alert.alert(
        "Login Required",
        "Please login to add to favorites",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Login", onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }
    try {
      if (isFavorite) {
        await removeFromFavorites(user.uid, phone.id);
      } else {
        await addToFavorites(user.uid, phone.id);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update favorites");
    }
  };

  // --- Variant Selectors ---
  const renderVariantSelectors = () => (
    <View style={{ marginBottom: 12 }}>
      {/* RAM Selector */}
      {ramOptions.length > 1 && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <Text style={{ fontWeight: 'bold', marginRight: 8 }}>RAM:</Text>
          {ramOptions.map(ram => (
            <TouchableOpacity
              key={ram}
              style={[
                { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1, marginRight: 6 },
                ram === selectedRam
                  ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
                  : { backgroundColor: theme.colors.surface, borderColor: theme.colors.placeholder }
              ]}
              onPress={() => setSelectedRam(ram)}
            >
              <Text style={{ color: ram === selectedRam ? '#fff' : theme.colors.text }}>{ram}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {/* Storage Selector */}
      {storageOptions.length > 1 && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <Text style={{ fontWeight: 'bold', marginRight: 8 }}>Storage:</Text>
          {storageOptions.map(storage => (
            <TouchableOpacity
              key={storage}
              style={[
                { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1, marginRight: 6 },
                storage === selectedStorage
                  ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
                  : { backgroundColor: theme.colors.surface, borderColor: theme.colors.placeholder }
              ]}
              onPress={() => setSelectedStorage(storage)}
            >
              <Text style={{ color: storage === selectedStorage ? '#fff' : theme.colors.text }}>{storage}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {/* Condition Selector */}
      {conditionOptions.length > 1 && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <Text style={{ fontWeight: 'bold', marginRight: 8 }}>Condition:</Text>
          {conditionOptions.map(cond => (
            <TouchableOpacity
              key={cond}
              style={[
                { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1, marginRight: 6 },
                cond === selectedCondition
                  ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
                  : { backgroundColor: theme.colors.surface, borderColor: theme.colors.placeholder }
              ]}
              onPress={() => setSelectedCondition(cond)}
            >
              <Text style={{ color: cond === selectedCondition ? '#fff' : theme.colors.text }}>{cond.charAt(0).toUpperCase() + cond.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {/* color Selector */}
      {colorOptions.length > 0 && (
        <View style={styles.variantSection}>
          <Text style={styles.variantLabel}>COLOR</Text>
          <View style={styles.colorOptionsContainer}>
            {colorOptions.map((color) => {
              // Convert color names to actual colors
              const colorValue = color.toLowerCase();
              const colorMap = {
                'gray': '#808080',
                'black': '#000000',
                'white': '#FFFFFF',
                'blue': '#0000FF',
                'red': '#FF0000',
                // Add more color mappings as needed
              };

              return (
                <TouchableOpacity
                  key={color}
                  onPress={() => setSelectedColor(color)}
                  style={{ alignItems: 'center' }}
                >
                  <View style={[
                    styles.colorOption,
                    selectedColor === color && styles.colorOptionSelected
                  ]}>
                    <View
                      style={[
                        styles.colorInner,
                        { backgroundColor: colorMap[colorValue] || colorValue }
                      ]}
                    />
                  </View>
                  <Text style={styles.colorName}>{color}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );

  // --- Carousel ---
  const renderCarousel = () => (
    <CView style={styles.carouselContainer}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={e => {
          const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
          setActiveIndex(newIndex);
        }}
        style={{ flex: 1 }}
      >
        {images.length > 0 ? images.map((image, idx) => (
          <View key={idx} style={styles.carouselImageWrapper}>
            <FastImage
              source={{ uri: image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
              style={styles.carouselImage}
              resizeMode={FastImage.resizeMode.contain}
              onLoadStart={() => setImageLoading(true)}
              onLoadEnd={() => setImageLoading(false)}
              onError={() => setImageLoading(false)}
            />
            {imageLoading && (
              <View style={styles.imageLoadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
              </View>
            )}
          </View>
        )) : (
          <View style={styles.carouselImageWrapper}>
            <Icon name="image-off" size={60} color={theme.colors.placeholder} />
            <Text style={styles.noImageText}>No Image Available</Text>
          </View>
        )}
      </ScrollView>
      <View style={styles.carouselPagination}>
        {images.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.carouselDot,
              idx === activeIndex && styles.carouselDotActive
            ]}
          />
        ))}
      </View>
      <View style={styles.badgeContainer}>
        {phone.todaysDeal && (
          <View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.badgeText}>Today's Deal</Text>
          </View>
        )}
        {phone.mostSelling && (
          <View style={[styles.badge, { backgroundColor: theme.colors.success }]}>
            <Text style={styles.badgeText}>Best Seller</Text>
          </View>
        )}
      </View>
      <View style={styles.headerButtons}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.shareButton}>
          <Icon name="share-variant" size={24} color={theme.colors.text} />
        </TouchableOpacity>
      </View>
    </CView>
  );

  // --- Highlights (show 4-6 key specs) ---
  const highlightsKeys = [
    'screenSize', 'batteryCapacity', 'camera', 'processorTypes', 'ram', 'internalStorage', 'displayType', 'resolution'
  ];
  const highlights = [];
  highlightsKeys.forEach(key => {
    if (phone[key] && Array.isArray(phone[key]) && phone[key].length > 0) {
      highlights.push({ key, value: phone[key].join(', ') });
    }
  });

  // --- All Specifications ---
  const allSpecs = [];
  Object.entries(phone).forEach(([key, value]) => {
    if (
      Array.isArray(value) && value.length > 0 &&
      !['otherImages', 'imageModel', 'brandName', 'modelName', 'id'].includes(key)
    ) {
      allSpecs.push({ key, value: value.join(', ') });
    } else if (typeof value === 'string' && value && !['imageModel', 'brandName', 'modelName', 'id'].includes(key)) {
      allSpecs.push({ key, value });
    }
  });

  // --- Main Render ---
  return (
    <CView edges={['top', 'bottom']} style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.surface} />
      <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        {renderCarousel()}
        <View style={styles.detailsCard}>
          <View style={styles.section}>
            <Text style={styles.brandName}>{phone.brandName}</Text>
            <Text style={styles.modelName}>
              {Array.isArray(phone.modelName) ? phone.modelName.join(' ') : phone.modelName}
            </Text>
            <View style={styles.ratingSection}>
              <View style={styles.ratingContainer}>
                <Icon name="star" size={16} color="#FFD700" />
                <Text style={styles.ratingText}>4.5</Text>
              </View>
              <Text style={styles.reviewCount}>2.3k Reviews</Text>
            </View>
          </View>
          {/* Variant Selectors */}
          {renderVariantSelectors()}
          <View style={[styles.section, styles.priceSection]}>
            <View style={styles.priceContainer}>
              <Text style={styles.price}>
                {price > 0 ? `₹${Number(price).toLocaleString()}` : 'Price Not Available'}
              </Text>
              {originalPrice > price && (
                <Text style={styles.originalPrice}>₹{Math.round(originalPrice).toLocaleString()}</Text>
              )}
              {discount > 0 && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{discount}% OFF</Text>
                </View>
              )}
            </View>
            <Text style={styles.taxInfo}>inclusive of all taxes</Text>
          </View>
          <View style={styles.deliverySection}>
            <View style={styles.stockStatus}>
              <Icon
                name={stock > 0 ? "check-circle" : "close-circle"}
                size={20}
                color={stock > 0 ? theme.colors.success : theme.colors.error}
              />
              <Text style={[
                styles.stockText,
                { color: stock > 0 ? theme.colors.success : theme.colors.error }
              ]}>
                {stock > 0 ? `${stock} in stock` : 'Out of stock'}
              </Text>
            </View>
            <View style={styles.deliveryInfo}>
              <Icon name="truck-delivery" size={20} color={theme.colors.primary} />
              <Text style={styles.deliveryText}>Free delivery by Tomorrow</Text>
            </View>
          </View>
          {/* Highlights */}
          <View style={styles.highlightsSection}>
            <Text style={styles.sectionTitle}>Highlights</Text>
            <View style={styles.highlightsListVertical}>
              {highlights.map(item => (
                <View key={item.key} style={styles.highlightItemVertical}>
                  <Icon name="check" size={16} color={theme.colors.success} />
                  <Text style={styles.highlightTextVertical}>{`${item.key.replace(/([A-Z])/g, ' $1')}:  ${item.value}`}</Text>
                </View>
              ))}
            </View>
          </View>
          {/* Specifications */}
          <View style={styles.specificationsSection}>
            <Text style={styles.sectionTitle}>Specifications</Text>
            {allSpecs.map(item => (
              <View key={item.key} style={styles.specRow}>
                <Text style={styles.specKey}>{item.key.replace(/([A-Z])/g, ' $1')}</Text>
                <Text style={styles.specValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.wishlistButton}
          onPress={handleToggleFavorite}
        >
          <Icon
            name={isFavorite ? "heart" : "heart-outline"}
            size={24}
            color={isFavorite ? theme.colors.error : theme.colors.primary}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.addToCartButton, isInCart && { backgroundColor: theme.colors.success }]}
          onPress={handleAddToCart}
        >
          <Text style={styles.addToCartText}>
            {isInCart ? 'GO TO CART' : 'ADD TO CART'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buyNowButton}
          onPress={handleBuyNow}
        >
          {processing ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.buyNowText}>BUY NOW</Text>
          )}
        </TouchableOpacity>
      </View>
    </CView>
  );
}