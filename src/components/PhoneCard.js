import React, { memo } from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from '@d11/react-native-fast-image';
import theme from '../helpers/theme';
import { styles } from './PhoneCard.styles';

const PhoneCard = memo(({
  phone,
  onPress,
  onDelete,
  onToggleFavorite,
  horizontal = false,
  vertical = false,
  isAdmin = false,
  isFavorite = false
}) => {
  const [imageError, setImageError] = React.useState(false);

  const priceDetails = phone.lowestPriceVariant;
  const discountPercent = priceDetails &&
    Math.round(((priceDetails.original_price - priceDetails.discount_price) / priceDetails.original_price) * 100);

  const renderImage = () => {
    let imageSource = null;

    if (phone.image) {
      if (typeof phone.image === 'string' && phone.image.startsWith('http')) {
        imageSource = { uri: phone.image };
      } else if (typeof phone.image === 'string' && (phone.image.startsWith('file://') || phone.image.startsWith('content://'))) {
        imageSource = { uri: phone.image };
      }
    }

    return (
      <FastImage
        source={{
          ...imageSource,
          priority: FastImage.priority.high,
          cache: FastImage.cacheControl.immutable,
        }}
        style={styles.image}
        resizeMode={horizontal ? FastImage.resizeMode.contain : FastImage.resizeMode.cover}
        onError={() => setImageError(true)}
      />
    );
  };

  return (
    <TouchableOpacity
      style={[styles.card, horizontal && styles.horizontalCard, vertical && styles.verticalCard]}
      onPress={() => onPress(phone)}
      activeOpacity={0.7}
    >
      <View style={[
        styles.imageContainer,
        horizontal && styles.horizontalImageContainer,
        vertical && styles.verticalImageContainer
      ]}>
        {!imageError ? renderImage() : (
          <View style={styles.noImageContainer}>
            <Icon name="image-off" size={24} color="#666" />
            <Text style={styles.noImageText}>No Image</Text>
          </View>
        )}
        <View style={styles.badgesContainer}>
          {priceDetails?.condition && (
            <View style={[styles.badge, styles[`${priceDetails.condition}Badge`]]}>
              <Text style={styles.badgeText}>{priceDetails.condition}</Text>
            </View>
          )}
          {phone.todaysDeal && (
            <View style={[styles.badge, styles.todaysDealBadge]}>
              <Text style={styles.badgeText}>Deal</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.brand}>{phone.brandName}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {Array.isArray(phone.modelName) ? phone.modelName[0] : phone.modelName}
        </Text>

        {priceDetails && (
          <>
            <View style={styles.specContainer}>
              <Text style={styles.specText}>{priceDetails.ram}</Text>
              {Array.isArray(phone.internalStorage) && phone.internalStorage[0] && (
                <Text style={styles.specText}> • {phone.internalStorage[0]}</Text>
              )}
            </View>

            <View style={styles.priceContainer}>
              <View>
                {priceDetails.discount_price > 0 ? (
                  <>
                    <Text style={styles.price}>₹{priceDetails.discount_price.toLocaleString()}</Text>
                    <View style={styles.originalPriceRow}>
                      <Text style={styles.strikePrice}>₹{priceDetails.original_price.toLocaleString()}</Text>
                      {discountPercent > 0 && (
                        <View style={styles.discountBadge}>
                          <Text style={styles.discountBadgeText}>{discountPercent}% off</Text>
                        </View>
                      )}
                    </View>
                  </>
                ) : (
                  <Text style={styles.price}>₹{priceDetails.original_price.toLocaleString()}</Text>
                )}
                <Text style={styles.stockText}>
                  {priceDetails.available_count > 0
                    ? `Only ${priceDetails.available_count} left`
                    : 'Out of stock'}
                </Text>
              </View>
              {isAdmin ? (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                >
                  <Icon name="delete" size={20} color={theme.colors.error} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.heartButton,
                    isFavorite && styles.heartButtonActive
                  ]}
                  onPress={(e) => {
                    e.stopPropagation();
                    onToggleFavorite();
                  }}
                >
                  <Icon
                    name={isFavorite ? "heart" : "heart-outline"}
                    size={20}
                    color={isFavorite ? theme.colors.error : theme.colors.primary}
                  />
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
});

export default memo(PhoneCard);