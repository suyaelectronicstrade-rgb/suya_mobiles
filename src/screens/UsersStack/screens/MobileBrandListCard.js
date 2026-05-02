import React, { useState, useCallback, memo, useEffect } from 'react';
import { View, StyleSheet, FlatList, Animated } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { responsiveHeight, responsiveMargin, responsivePadding, responsiveRadius, responsiveWidth } from '../../../helpers/responsiveStyles';
import theme from '../../../helpers/theme';
import NoData from '../../../components/NoData';
import { getMobileModelsByBrand, getTabletModelsByBrand } from '../../../../api/productApi';
import CView from '../../../components/common/CView';
import BrandCard from '../../../components/common/BrandCard';

const SkeletonBrandLoader = memo(() => {
    const animatedValue = new Animated.Value(0);

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true
                }),
                Animated.timing(animatedValue, {
                    toValue: 0,
                    duration: 1000,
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
        <View style={styles.skeletonBrandContainer}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((_, idx) => (
                <View key={idx} style={styles.skeletonBrandCard}>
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
                                colors={['transparent', 'rgba(255, 255, 255, 0.3)', 'transparent']}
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

// Using centralized BrandCard

const MobileBrandListCard = ({ brands: propBrands, loading: propLoading, deviceType = 'mobile' }) => {
    const [showSkeleton, setShowSkeleton] = useState(true);
    const themeObj = useTheme();
    const navigation = useNavigation();

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowSkeleton(false);
        }, 1500);

        return () => clearTimeout(timer);
    }, []);

    const handleBrandPress = useCallback(async (brand) => {
        try {
            let models;

            if (deviceType === 'mobile') {
                models = await getMobileModelsByBrand(brand.id);
            } else {
                const response = await getTabletModelsByBrand(brand.id);
                models = Array.isArray(response) ? response.map(model => ({
                    ...model,
                    brandName: brand.name,
                    deviceType: 'tablet'
                })) : [];
            }

            const imagesToPrefetch = models
                .filter(model => model.imageUrl || model.image)
                .map(model => ({
                    uri: model.imageUrl || model.image,
                    priority: FastImage.priority.high,
                    cache: FastImage.cacheControl.immutable
                }));

            if (imagesToPrefetch.length > 0) {
                await FastImage.preload(imagesToPrefetch);
            }

            navigation.navigate('MobileModelsCard', {
                brandId: brand.id,
                brandName: brand.name,
                prefetchedModels: models,
                deviceType: deviceType
            });
        } catch (error) {
            console.error(`Error prefetching ${deviceType} model images:`, error);
            navigation.navigate('MobileModelsCard', {
                brandId: brand.id,
                brandName: brand.name,
                deviceType: deviceType,
                prefetchedModels: []
            });
        }
    }, [navigation, deviceType]);

    const renderBrandCard = useCallback(({ item }) => (
        <BrandCard
            brand={item}
            onPress={() => handleBrandPress(item)}
            style={{ width: '48%' }}
        />
    ), [handleBrandPress]);

    const listHeaderComponent = useCallback(() => (
        <View style={styles.headerContainer}>
            <Text
                variant="headlineMedium"
                style={styles.heading}
            >
                {deviceType === 'mobile' ? 'Mobile Brands' : 'Tablet Brands'}
            </Text>
            <Text
                variant="bodyMedium"
                style={styles.subheading}
            >
                Choose a brand to explore {deviceType} models
            </Text>
        </View>
    ), [deviceType]);

    return (
        <CView edges={['']} style={[styles.container, { backgroundColor: '#F8F9FA' }]}>
            {propLoading || showSkeleton ? (
                <>
                    {listHeaderComponent()}
                    <SkeletonBrandLoader />
                </>
            ) : (
                <FlatList
                    data={propBrands}
                    renderItem={renderBrandCard}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    showsVerticalScrollIndicator={false}
                    columnWrapperStyle={styles.columnWrapper}
                    contentContainerStyle={styles.listContent}
                    ListHeaderComponent={listHeaderComponent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <NoData message={`No ${deviceType} brands available`} />
                        </View>
                    }
                />
            )}
        </CView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerContainer: {
        paddingHorizontal: responsivePadding(16),
        paddingTop: responsiveMargin(16),
        paddingBottom: responsiveMargin(12),
    },
    heading: {
        fontWeight: '700',
        textAlign: 'center',
        color: theme.colors.primary,
        marginBottom: responsiveMargin(4),
    },
    subheading: {
        textAlign: 'center',
        color: theme.colors.onSurfaceVariant,
        marginBottom: responsiveMargin(8),
    },
    listContent: {
        paddingHorizontal: responsivePadding(12),
        paddingBottom: responsiveMargin(20),
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: responsiveMargin(12),
    },
    emptyContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: responsiveHeight(300),
    },
    skeletonBrandContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: responsivePadding(12),
        marginTop: responsiveMargin(12),
    },
    skeletonBrandCard: {
        width: '48%',
        backgroundColor: '#F0F0F0',
        borderRadius: responsiveRadius(12),
        height: responsiveHeight(140),
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        marginBottom: responsiveMargin(12),
    },
    shimmerOverlay: {
        width: '100%',
        height: '100%',
        position: 'absolute',
        overflow: 'hidden',
    },
    shimmer: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
});

export default MobileBrandListCard;