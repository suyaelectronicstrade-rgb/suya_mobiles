import React, { useState, memo } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Card, Text } from 'react-native-paper';
import FastImage from '@d11/react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../../helpers/theme';
import { responsiveHeight, responsivePadding, responsiveRadius, responsiveWidth, responsiveMargin } from '../../helpers/responsiveStyles';

/**
 * BrandCard component
 * @param {Object} brand - Brand object. Should have at least a name and image (uri or require).
 * @param {Function} onPress - Callback when card is pressed.
 * @param {Object} style - Optional style overrides for the card.
 * @param {Object} imageStyle - Optional style overrides for the image.
 * @param {boolean} showName - Whether to show the brand name below the image.
 * @param {string} subtitle - Optional subtitle (e.g., model count).
 */
const BrandCard = memo(({ brand, onPress, style, imageStyle, showName = true, subtitle }) => {
    const [imageError, setImageError] = useState(false);
    const isRemote = brand.image && typeof brand.image === 'string';

    return (
        <Card
            style={[styles.brandCard, style]}
            onPress={onPress}
            mode="elevated"
            elevation={2}
        >
            <View style={styles.brandImageContainer}>
                {brand.image && !imageError ? (
                    isRemote ? (
                        <FastImage
                            source={{
                                uri: brand.image,
                                priority: FastImage.priority.high,
                                cache: FastImage.cacheControl.immutable
                            }}
                            style={[styles.brandLogo, imageStyle]}
                            onError={() => setImageError(true)}
                            resizeMode={FastImage.resizeMode.contain}
                        />
                    ) : (
                        <Image
                            source={brand.image}
                            style={[styles.brandLogo, imageStyle]}
                            resizeMode="contain"
                            onError={() => setImageError(true)}
                        />
                    )
                ) : (
                    <Icon name="cellphone" size={responsiveWidth(40)} color={theme.colors.placeholder} />
                )}
            </View>
            {showName && (
                <View style={styles.brandInfo}>
                    <Text
                        variant="titleMedium"
                        style={styles.brandName}
                        numberOfLines={1}
                    >
                        {brand.name}
                    </Text>
                    {subtitle && (
                        <Text
                            variant="labelSmall"
                            style={styles.subtitle}
                        >
                            {subtitle}
                        </Text>
                    )}
                </View>
            )}
        </Card>
    );
});

const styles = StyleSheet.create({
    brandCard: {
        width: '48%',
        marginBottom: responsiveMargin(12),
        borderRadius: responsiveRadius(12),
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F1F3F5',
        elevation: 2,
    },
    brandImageContainer: {
        height: responsiveHeight(100),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        padding: responsivePadding(12),
    },
    brandLogo: {
        width: '100%',
        height: '100%',
    },
    brandInfo: {
        paddingVertical: responsivePadding(8),
        paddingHorizontal: responsivePadding(4),
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    brandName: {
        fontWeight: '700',
        color: '#1A1A1A',
        textAlign: 'center',
        fontSize: responsiveWidth(14),
    },
    subtitle: {
        color: '#868E96',
        marginTop: 1,
        fontWeight: '600',
        fontSize: responsiveWidth(11),
    },
});

export default BrandCard;