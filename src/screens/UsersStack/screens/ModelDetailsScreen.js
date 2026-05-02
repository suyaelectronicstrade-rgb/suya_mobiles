import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import React, { useState, useEffect, memo, useCallback, useMemo } from 'react';
import FastImage from '@d11/react-native-fast-image';
import Ionicons from 'react-native-vector-icons/Ionicons';
import firestore from '@react-native-firebase/firestore';
import theme from '../../../helpers/theme';
import { responsiveHeight, responsiveWidth, responsivePadding } from '../../../helpers/responsiveStyles';
import { getVariantDefectPercentages } from '../../../../api/buyProductsApi';
import CView from '../../../components/common/CView';

// New VariantBox component
const VariantBox = memo(({ variant, isSelected, onSelect }) => (
    <TouchableOpacity
        style={[styles.variantBox, isSelected && styles.selectedVariantBox]}
        onPress={() => onSelect(variant.id)}
    >
        <View style={styles.variantContent}>
            <Text style={styles.variantStorage}>{variant.storage}</Text>
            {variant.ram && <Text style={styles.variantRam}>{variant.ram}</Text>}
        </View>
        {isSelected && (
            <View style={styles.checkmarkContainer}>
                <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
            </View>
        )}
    </TouchableOpacity>
));

const VariantList = memo(({ variants, selectedVariant, onSelect }) => (
    <View style={styles.variantGrid}>
        {variants.map((variant) => (
            <VariantBox
                key={variant.id}
                variant={variant}
                isSelected={selectedVariant === variant.id}
                onSelect={onSelect}
            />
        ))}
    </View>
));

const ModelDetailsScreen = ({ route, navigation }) => {
    const { modelId, modelName, image, basePrice, variants: initialVariants, deviceType = 'mobile' } = route.params;
    const [variants, setVariants] = useState(initialVariants || []);
    const [selectedVariant, setSelectedVariant] = useState(initialVariants?.[0]?.id || '');
    const [defectPercentages, setDefectPercentages] = useState({});
    const [variantBasePrice, setVariantBasePrice] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!initialVariants || initialVariants.length === 0) {
            setLoading(true);
            const collectionName = deviceType === 'tablet' ? 'tabletmodelslist' : 'mobilemodelslist';
            firestore()
                .collection(collectionName)
                .doc(modelId)
                .collection('variants')
                .get()
                .then(snapshot => {
                    const v = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data(),
                        defectPercentages: doc.data().defectPercentages || {}
                    }));
                    setVariants(v);
                    if (v.length > 0) {
                        setSelectedVariant(v[0].id);
                        setVariantBasePrice(v[0].basePrice);
                        setDefectPercentages(v[0].defectPercentages || {});
                    }
                })
                .finally(() => setLoading(false));
        }
    }, [modelId, initialVariants, deviceType]);

    const handleVariantSelect = useCallback(async (variantId) => {
        setSelectedVariant(variantId);
        const selectedVar = variants.find(v => v.id === variantId);

        if (selectedVar) {
            setVariantBasePrice(selectedVar.basePrice);

            try {
                // Get updated defect percentages using the API function
                const updatedDefectPercentages = await getVariantDefectPercentages(modelId, variantId, deviceType);
                setDefectPercentages(updatedDefectPercentages);

                // Navigate immediately after selecting variant
                navigation.navigate('PriceEstimationScreen', {
                    modelId: modelId,
                    brandId: route.params.brandId,
                    variantId: variantId,
                    modelName,
                    variant: selectedVar,
                    image,
                    estimatedPrice: selectedVar.basePrice,
                    defectPercentages: updatedDefectPercentages,
                    deviceType // Pass deviceType to PriceEstimationScreen
                });
            } catch (error) {
                console.error('Error fetching defect percentages:', error);
                // Fallback to stored percentages
                setDefectPercentages(selectedVar.defectPercentages || {});
                navigation.navigate('PriceEstimationScreen', {
                    modelId: modelId,
                    brandId: route.params.brandId,
                    variantId: variantId,
                    modelName,
                    variant: selectedVar,
                    image,
                    estimatedPrice: selectedVar.basePrice,
                    defectPercentages: selectedVar.defectPercentages || {},
                    deviceType // Pass deviceType to PriceEstimationScreen
                });
            }
        }
    }, [variants, navigation, modelId, route.params.brandId, modelName, image, deviceType]);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" style={{ marginTop: 40 }} />
            </View>
        );
    }

    return (
        <CView edges={['bottom', 'top']} style={styles.mainContainer}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButtonContainer}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    onPress={() => navigation.goBack()}>
                    <View style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color={theme.colors.text.primary} />
                    </View>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Estimated Price</Text>
                <View style={styles.headerRight} />
            </View>

            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                <View style={styles.imageContainer}>
                    <FastImage source={{ uri: image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }} resizeMode='contain' style={styles.variantImage} />
                </View>

                <View style={styles.infoContainer}>
                    <View style={styles.brandBadge}>
                        <Text style={styles.brandText}>Premium Resale</Text>
                    </View>

                    <Text style={styles.modelName}>{modelName}</Text>
                    <Text style={styles.description}>
                        Get the best value for your {modelName}. Select your device variant to proceed.
                    </Text>

                    <View style={styles.divider} />

                    <Text style={styles.sectionTitle}>Choose Configuration</Text>
                    <VariantList
                        variants={variants}
                        selectedVariant={selectedVariant}
                        onSelect={handleVariantSelect}
                    />

                    <View style={styles.divider} />

                    <View style={styles.highlights}>
                        <Text style={styles.sectionTitle}>Why Choose Us</Text>
                        <View style={styles.benefitsContainer}>
                            <View style={styles.benefitItem}>
                                <Ionicons name="checkmark-circle-outline" size={24} color="#4CAF50" />
                                <Text style={styles.benefitText}>Instant Quote</Text>
                            </View>
                            <View style={styles.benefitItem}>
                                <Ionicons name="shield-checkmark-outline" size={24} color="#4CAF50" />
                                <Text style={styles.benefitText}>Secure Payment</Text>
                            </View>
                            <View style={styles.benefitItem}>
                                <Ionicons name="time-outline" size={24} color="#4CAF50" />
                                <Text style={styles.benefitText}>Quick Process</Text>
                            </View>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </CView>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: responsivePadding(16),
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    headerTitle: {
        position: 'absolute',
        left: 0,
        right: 0,
        textAlign: 'center',
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text.primary,
        zIndex: 0,
    },
    headerRight: {
        width: 24,
    },
    backButtonContainer: {
        padding: 8,
        zIndex: 1,
    },
    imageContainer: {
        backgroundColor: '#fff',
        padding: 20,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    variantImage: {
        width: '100%',
        height: responsiveHeight(250),
    },
    infoContainer: {
        padding: 16,
    },
    brandBadge: {
        backgroundColor: '#E3F2FD',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: 'flex-start',
        marginBottom: 12,
    },
    brandText: {
        color: '#1976D2',
        fontSize: 12,
        fontWeight: '600',
    },
    modelName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    description: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
        marginBottom: 16,
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginVertical: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 16,
    },
    variantGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    variantBox: {
        width: responsiveWidth(160),
        padding: responsivePadding(16),
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: theme.colors.card.border,
        marginBottom: responsiveHeight(12),
        backgroundColor: theme.colors.card.background,
        ...theme.shadows.light,
    },
    variantContent: {
        alignItems: 'center',
    },
    checkmarkContainer: {
        position: 'absolute',
        top: 8,
        right: 8,
    },
    selectedVariantBox: {
        borderColor: theme.colors.primary,
        backgroundColor: '#F5F9FF',
    },
    variantStorage: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
    },
    variantRam: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    highlights: {
        marginTop: 8,
    },
    benefitsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
    },
    benefitItem: {
        width: '30%',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        padding: 12,
        borderRadius: 8,
    },
    benefitText: {
        marginTop: 8,
        fontSize: 12,
        textAlign: 'center',
        color: '#4a4a4a',
        fontWeight: '500',
    },
});

export default ModelDetailsScreen;
