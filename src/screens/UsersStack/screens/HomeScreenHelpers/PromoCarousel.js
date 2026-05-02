// HomeScreen/components/PromoCarousel.js
import React, { useRef, memo, useCallback } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { promoCarouselStyles } from './styles';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import FastImage from '@d11/react-native-fast-image';
import { responsiveHeight } from '../../../../helpers/responsiveStyles';

const { width } = Dimensions.get('window');

const PROMO_DATA = [
    {
        id: 1,
        title: 'Sell Your Old Phone',
        subtitle: 'Get up to ₹50,000',
        description: 'Instant quote, free pickup',
        code: 'SELL50K',
        gradient: ['#667eea', '#764ba2'],
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=400',
        cta: 'Sell Now',
    },
    {
        id: 2,
        title: 'Exchange Your Laptop',
        subtitle: 'Up to 70% value',
        description: 'Instant price, doorstep pickup',
        code: 'LAPTOP70',
        gradient: ['#f093fb', '#f5576c'],
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&q=80&w=400',
        cta: 'Check Price',
    },
    {
        id: 3,
        title: 'Gaming Console Deals',
        subtitle: 'Up to ₹40,000',
        description: 'Trade-in & upgrade now!',
        code: 'GAME40K',
        gradient: ['#4facfe', '#00f2fe'],
        image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&q=80&w=400',
        cta: 'Explore',
    },
    {
        id: 4,
        title: 'iPhone Special Offer',
        subtitle: 'Sell & Upgrade',
        description: 'Exclusive price for iPhones',
        code: 'IPHONEUP',
        gradient: ['#fc5c7d', '#6a82fb'],
        image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&q=80&w=400',
        cta: 'Sell iPhone',
    },
    {
        id: 6,
        title: 'Free Device Checkup',
        subtitle: 'Limited time offer',
        description: 'Get your health report free',
        code: 'FREECHK',
        gradient: ['#ff9966', '#ff5e62'],
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&q=80&w=400',
        cta: 'Check Now',
    },
    {
        id: 7,
        title: 'Best Price Guarantee',
        subtitle: 'Compare & Sell',
        description: 'We match any price!',
        code: 'BESTPRICE',
        gradient: ['#7b4397', '#dc2430'],
        image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=400',
        cta: 'Get Quote',
    }
];

const PromoItem = memo(({ item, onPromoPress }) => (
    <View style={promoCarouselStyles.slideContainer}>
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={onPromoPress}
            style={promoCarouselStyles.promoCard}
        >
            <FastImage
                source={{ uri: item.image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
                style={promoCarouselStyles.backgroundImage}
                resizeMode={FastImage.resizeMode.cover}
            />
            <View style={promoCarouselStyles.contentSection}>
                <View style={promoCarouselStyles.textContent}>
                    <View>
                        <Text style={promoCarouselStyles.title}>{item.title}</Text>
                        <Text style={promoCarouselStyles.subtitle}>{item.subtitle}</Text>
                        <Text numberOfLines={1} style={promoCarouselStyles.description}>{item.description}</Text>
                    </View>

                    <View style={promoCarouselStyles.bottomContent}>
                        <View style={promoCarouselStyles.codeContainer}>
                            <Text style={promoCarouselStyles.codeText}>{item.code}</Text>
                        </View>

                        <View style={promoCarouselStyles.ctaButton}>
                            <Text style={promoCarouselStyles.ctaText}>{item.cta}</Text>
                            <Icon name="chevron-right" size={14} color="#111827ae" />
                        </View>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    </View>
));

const PromoCarousel = () => {
    const carouselRef = useRef(null);
    const navigation = useNavigation();

    const handlePromoPress = useCallback(() => {
        navigation.navigate('Sell');
    }, [navigation]);

    const renderPromoItem = useCallback(({ item }) => (
        <PromoItem item={item} onPromoPress={handlePromoPress} />
    ), [handlePromoPress]);

    return (
        <View style={promoCarouselStyles.container}>
            <Carousel
                ref={carouselRef}
                width={width}
                height={responsiveHeight(170)} // Slightly smaller
                data={PROMO_DATA}
                renderItem={renderPromoItem}
                autoPlay={true}
                autoPlayInterval={5000}
                scrollAnimationDuration={1000}
                mode="parallax"
                modeConfig={{
                    parallaxScrollingScale: 0.94,
                    parallaxScrollingOffset: 40,
                }}
            />
        </View>
    );
};

export default memo(PromoCarousel);