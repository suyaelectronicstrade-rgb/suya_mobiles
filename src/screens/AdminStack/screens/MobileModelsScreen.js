import React, { useState, useMemo, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text, FAB, useTheme, TextInput } from 'react-native-paper';
import { subscribeToMobileModelsByBrand, deleteMobileModel } from '../../../../api/productApi';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { FlashList } from '@shopify/flash-list';
import PhoneCard from '../../../components/PhoneCard';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { responsivePadding, responsiveMargin, responsiveHeight, responsiveWidth } from '../../../helpers/responsiveStyles';
import theme from '../../../helpers/theme';
import CView from '../../../components/common/CView';
import DetailHeader from '../../../components/common/DetailHeader';

const MobileModelsScreen = ({ route }) => {

    const { brandId, brandName } = route.params;
    const navigation = useNavigation();
    const [models, setModels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const theme = useTheme();

    // Debounce search input
    React.useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(search);
        }, 300);
        return () => clearTimeout(handler);
    }, [search]);

    useFocusEffect(
        React.useCallback(() => {
            if (!brandId) {
                setError('Brand ID is required');
                setLoading(false);
                return;
            }
            setLoading(true);
            const unsubscribe = subscribeToMobileModelsByBrand(
                brandId,
                (updatedModels) => {
                    setModels(updatedModels);
                    setLoading(false);
                    setError(null);
                },
                (error) => {
                    console.error('Error fetching models:', error);
                    setError(error.message);
                    setLoading(false);
                }
            );
            return () => {
                if (unsubscribe) unsubscribe();
            };
        }, [brandId])
    );

    const handleEdit = useCallback((model) => {
        navigation.navigate('ProductForm', { model });
    }, [navigation]);

    const handleDelete = useCallback(async (modelId) => {
        try {
            await deleteMobileModel(modelId);
        } catch (error) {
            console.error('Error deleting model:', error);
        }
    }, []);

    // Filter models based on debounced search
    const filteredModels = useMemo(() => {
        return models.filter((model) => {
            const modelName = Array.isArray(model.modelName) ? model.modelName[0] || '' : (model.modelName || '');
            return modelName.toLowerCase().includes(debouncedSearch.toLowerCase());
        });
    }, [models, debouncedSearch]);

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

    const renderItem = useCallback(({ item }) => {
        const priceInfo = getLowestPriceVariant(item);

        return (
            <PhoneCard
                phone={{
                    ...item,
                    image: item.imageModel,
                    lowestPriceVariant: priceInfo,
                }}
                onPress={handleEdit}
                onDelete={() => handleDelete(item.id)}
                isAdmin={true}
            />
        );
    }, [handleEdit, handleDelete]);

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>{error}</Text>
            </View>
        );
    }

    return (
        <CView edges={['bottom']} style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <DetailHeader 
                title={`${brandName} Models`}
                onBackPress={() => navigation.goBack()}
            />
            <TextInput
                placeholder="Search models..."
                value={search}
                onChangeText={setSearch}
                style={styles.searchInput}
                mode="outlined"
                left={<TextInput.Icon icon="magnify" />}
                autoCorrect={false}
                autoCapitalize="none"
            />
            {filteredModels.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Icon name="phone-off" size={64} color={theme.colors.textSecondary} />
                    <Text style={styles.emptyText}>
                        {debouncedSearch ? `No models found for "${debouncedSearch}"` : `No models found for ${brandName}`}
                    </Text>
                </View>
            ) : (
                <FlashList
                    data={filteredModels}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    estimatedItemSize={250}
                    contentContainerStyle={styles.listContent}
                    removeClippedSubviews={true}
                    showsVerticalScrollIndicator={false}
                />
            )}
            <FAB
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                icon="plus"
                onPress={() => navigation.navigate('ProductForm', { brandId, brandName })}
            />
        </CView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    heading: {
        textAlign: 'center',
        marginVertical: responsiveMargin(16),
    },
    listContent: {
        padding: responsivePadding(8),
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    fab: {
        position: 'absolute',
        margin: responsivePadding(16),
        right: 0,
        bottom: 0,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: responsiveHeight(100),
    },
    emptyText: {
        marginTop: responsiveMargin(16),
        fontSize: responsiveWidth(16),
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        color: theme.colors.error,
        textAlign: 'center',
        marginHorizontal: responsivePadding(16),
    },
    searchInput: {
        marginHorizontal: responsiveMargin(16),
        marginBottom: responsiveMargin(8),
    },
});

export default MobileModelsScreen;
