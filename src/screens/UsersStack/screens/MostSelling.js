import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, FlatList, View, TouchableOpacity } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { subscribeToMobileModels, addToFavorites, removeFromFavorites, subscribeFavorites } from '../../../../api/productApi';
import auth from '@react-native-firebase/auth';
import PhoneCard from '../../../components/PhoneCard';
import theme from '../../../helpers/theme';
import { responsivePadding, responsiveMargin, responsiveWidth } from '../../../helpers/responsiveStyles';
import NoData from '../../../components/NoData';
import CView from '../../../components/common/CView';

const MostSelling = ({ navigation }) => {
    const [models, setModels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [favorites, setFavorites] = useState({});

    useEffect(() => {
        const unsubscribe = subscribeToMobileModels(
            (data) => {
                const bestSellers = (data || []).filter(model => model.mostSelling === true);
                setModels(bestSellers);
                setLoading(false);
            },
            (error) => {
                console.error(error);
                setModels([]);
                setLoading(false);
            }
        );
        return () => unsubscribe?.();
    }, []);

    // Subscribe to favorites
    useEffect(() => {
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

    // Toggle favorite handler
    const handleToggleFavorite = async (productId) => {
        const userId = auth().currentUser?.uid;
        if (!userId) {
            navigation.navigate('Login');
            return;
        }

        try {
            const isFavorite = Boolean(favorites[productId]);
            setFavorites(prev => ({
                ...prev,
                [productId]: !isFavorite
            }));

            if (isFavorite) {
                await removeFromFavorites(userId, productId);
            } else {
                await addToFavorites(userId, productId);
            }
        } catch (error) {
            setFavorites(prev => ({
                ...prev,
                [productId]: !prev[productId]
            }));
            console.error('Error toggling favorite:', error);
        }
    };

    const getLowestPriceVariant = (item) => {
        if (!item.conditionPricing) return null;
        let lowestPrice = null;
        Object.entries(item.conditionPricing).forEach(([ram, conditions]) => {
            Object.entries(conditions).forEach(([condition, pricing]) => {
                if (pricing.available_count > 0 && pricing.original_price > 0) {
                    if (!lowestPrice || pricing.original_price < lowestPrice.original_price) {
                        lowestPrice = { ram, condition, ...pricing };
                    }
                }
            });
        });
        return lowestPrice;
    };

    const renderItem = useCallback(({ item }) => (
        <PhoneCard
            phone={{
                ...item,
                image: item.imageModel,
                lowestPriceVariant: getLowestPriceVariant(item),
            }}
            onPress={() => navigation.navigate('MobileDetails', { phone: item })}
            onToggleFavorite={() => handleToggleFavorite(item.id)}
            isFavorite={Boolean(favorites[item.id])}
        />
    ), [favorites, navigation]);

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <CView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={24} color={theme.colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Best Sellers</Text>
            </View>
            <FlatList
                data={models}
                renderItem={renderItem}
                numColumns={2}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<NoData message="No best sellers available" icon="star-off" />}
                columnWrapperStyle={styles.columnWrapper}
                extraData={favorites}
                showsVerticalScrollIndicator={false}
                initialNumToRender={6}
                maxToRenderPerBatch={10}
                windowSize={5}
                removeClippedSubviews={true}
            />
        </CView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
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

export default MostSelling;