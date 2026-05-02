import React, { useState, useEffect, useCallback, memo } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Text, useTheme, ActivityIndicator } from 'react-native-paper';
import { getBrands, getMobileModelCountByBrand } from '../../../../api/productApi';
import { responsiveWidth, responsiveHeight, responsivePadding, responsiveMargin, responsiveRadius } from '../../../helpers/responsiveStyles';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import CView from '../../../components/common/CView';
import BrandCard from '../../../components/common/BrandCard';

const BrandItem = memo(({ brand, onPress }) => {
    const [modelCount, setModelCount] = useState(null);

    useEffect(() => {
        let isMounted = true;
        const fetchModelCount = async () => {
            try {
                const count = await getMobileModelCountByBrand(brand.id);
                if (isMounted) setModelCount(count);
            } catch (error) {
                console.error('Error fetching model count:', error);
            }
        };
        fetchModelCount();
        return () => { isMounted = false };
    }, [brand.id]);

    return (
        <BrandCard
            brand={brand}
            onPress={onPress}
            subtitle={modelCount !== null ? `${modelCount} ${modelCount === 1 ? 'Model' : 'Models'}` : 'Loading...'}
        />
    );
});

const BrandListScreen = () => {
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const theme = useTheme();
    const navigation = useNavigation();

    const loadBrands = useCallback(async () => {
        try {
            setLoading(true);
            const brandsList = await getBrands();
            setBrands(brandsList);
        } catch (error) {
            console.error('Error loading brands:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadBrands();
            return () => { };
        }, [loadBrands])
    );

    const handleBrandPress = useCallback((brand) => {
        navigation.navigate('MobileModels', { brandId: brand.id, brandName: brand.name });
    }, [navigation]);

    const renderItem = useCallback(({ item }) => (
        <BrandItem
            brand={item}
            onPress={() => handleBrandPress(item)}
        />
    ), [handleBrandPress]);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Fetching brands...</Text>
            </View>
        );
    }

    return (
        <CView edges={['top']} style={[styles.container, { backgroundColor: '#F8F9FA' }]}>
            <View style={styles.header}>
                <Text variant="headlineMedium" style={styles.heading}>
                    Mobile Brands
                </Text>
                <Text variant="bodyMedium" style={styles.subheading}>
                    Manage models and pricing by brand
                </Text>
            </View>
            <FlatList
                data={brands}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </CView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
    },
    loadingText: {
        marginTop: 12,
        color: '#666',
        fontWeight: '500',
    },
    header: {
        paddingHorizontal: responsivePadding(20),
        paddingTop: responsiveMargin(20),
        paddingBottom: responsiveMargin(10),
        alignItems: 'center',
    },
    heading: {
        fontWeight: '800',
        color: '#1A1A1A',
        textAlign: 'center',
    },
    subheading: {
        color: '#868E96',
        textAlign: 'center',
        marginTop: 4,
    },
    listContent: {
        paddingHorizontal: responsivePadding(16),
        paddingBottom: responsivePadding(30),
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
});

export default BrandListScreen;
