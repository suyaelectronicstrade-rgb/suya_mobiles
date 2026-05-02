import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FastImage from '@d11/react-native-fast-image';
import theme from '../../../helpers/theme';
import { responsiveHeight, responsiveWidth, responsivePadding } from '../../../helpers/responsiveStyles';
import CView from '../../../components/common/CView';

const PriceEstimationScreen = ({ route, navigation }) => {
    const { modelName, variant, image, estimatedPrice, defectPercentages, deviceType } = route.params;

    const handelGetValue = () => {
        navigation.navigate('DiagnosticScreen', {
            modelId: route.params.modelId,
            brandId: route.params.brandId,
            variantId: route.params.variantId,
            modelName,
            variant,
            image,
            estimatedPrice,
            defectPercentages,
            deviceType
        });
    }

    return (
        <CView edges={['top', "bottom"]} style={styles.mainContainer}>
            <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />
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
                <View style={styles.card}>
                    <View style={styles.imageContainer}>
                        <FastImage source={{ uri: image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }} style={styles.image} resizeMode="contain" />
                    </View>
                    <View style={styles.cardContent}>
                        <Text style={styles.modelName}>{modelName}</Text>
                        <Text style={styles.variantText}>
                            {variant?.ram ? `${variant.ram} | ` : ''}
                            {variant?.storage}
                        </Text>
                        <View style={styles.priceBadge}>
                            <Text style={styles.priceLabel}>Estimated Value</Text>
                            <Text style={styles.priceText}>{`₹${estimatedPrice}`}</Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity style={styles.getValueButton} onPress={handelGetValue}>
                    <Text style={styles.getValueText}>Continue to Diagnostic</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" style={styles.buttonIcon} />
                </TouchableOpacity>

                <View style={styles.infoBox}>
                    <View style={styles.infoHeader}>
                        <Ionicons name="calculator-outline" size={20} color="#0a3058" />
                        <Text style={styles.sectionTitle}>How We Estimate the Price</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.bulletPointsContainer}>
                        <View style={styles.bulletPoint}>
                            <View style={styles.bullet}>
                                <Ionicons name="checkmark" size={14} color="#fff" />
                            </View>
                            <Text style={styles.bulletText}>Based on your selected variant</Text>
                        </View>
                        <View style={styles.bulletPoint}>
                            <View style={styles.bullet}>
                                <Ionicons name="checkmark" size={14} color="#fff" />
                            </View>
                            <Text style={styles.bulletText}>Device age and physical condition</Text>
                        </View>
                        <View style={styles.bulletPoint}>
                            <View style={styles.bullet}>
                                <Ionicons name="checkmark" size={14} color="#fff" />
                            </View>
                            <Text style={styles.bulletText}>Functional test results</Text>
                        </View>
                        <View style={styles.bulletPoint}>
                            <View style={styles.bullet}>
                                <Ionicons name="checkmark" size={14} color="#fff" />
                            </View>
                            <Text style={styles.bulletText}>Current market demand</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.infoBox}>
                    <View style={styles.infoHeader}>
                        <Ionicons name="help-circle-outline" size={20} color="#0a3058" />
                        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.faqItem}>
                        <Text style={styles.faqQ}>Can I negotiate the price?</Text>
                        <Text style={styles.faqA}>The estimate is fixed but final pricing may vary after inspection.</Text>
                    </View>
                    <View style={styles.faqDivider} />
                    <View style={styles.faqItem}>
                        <Text style={styles.faqQ}>What if my device fails inspection?</Text>
                        <Text style={styles.faqA}>You will receive a revised offer based on actual condition.</Text>
                    </View>
                    <View style={styles.faqDivider} />
                    <View style={styles.faqItem}>
                        <Text style={styles.faqQ}>Is pickup free?</Text>
                        <Text style={styles.faqA}>Yes! We offer free pickup and fast payment after verification.</Text>
                    </View>
                </View>
            </ScrollView>
        </CView>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: responsivePadding(16),
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    backButtonContainer: {
        padding: 8,
        zIndex: 1,
    },
    backButton: {
        padding: 6,
        borderRadius: 8,
        backgroundColor: '#f5f5f5',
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
        width: 30,
    },
    container: {
        flex: 1,
        padding: responsivePadding(16),
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 5,
        marginBottom: responsiveHeight(24),
        overflow: 'hidden',
    },
    imageContainer: {
        backgroundColor: '#f8f9fa',
        paddingVertical: responsivePadding(30),
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    image: {
        width: responsiveWidth(200),
        height: responsiveHeight(180),
        alignSelf: 'center',
    },
    cardContent: {
        padding: responsivePadding(20),
        alignItems: 'center',
    },
    modelName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0a3058',
        marginBottom: 4,
        textAlign: 'center',
    },
    variantText: {
        fontSize: 15,
        color: '#64748b',
        marginBottom: 18,
        fontWeight: '500',
    },
    priceBadge: {
        backgroundColor: '#ebfaf0',
        paddingHorizontal: responsivePadding(20),
        paddingVertical: responsivePadding(12),
        borderRadius: 16,
        alignItems: 'center',
        width: '100%',
    },
    priceLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#2e7d48',
        marginBottom: 4,
    },
    priceText: {
        fontSize: 28,
        fontWeight: '800',
        color: '#16a34a',
    },
    getValueButton: {
        backgroundColor: '#0a3058',
        paddingVertical: 16,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#0a3058',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    getValueText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
    },
    buttonIcon: {
        marginLeft: 8,
    },
    infoBox: {
        backgroundColor: '#ffffff',
        padding: 20,
        borderRadius: 20,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    infoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0a3058',
        marginLeft: 8,
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginBottom: 16,
    },
    bulletPointsContainer: {
        marginTop: 8,
    },
    bulletPoint: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    bullet: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#0a3058',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    bulletText: {
        fontSize: 15,
        color: '#334155',
        flex: 1,
    },
    faqItem: {
        marginBottom: 12,
    },
    faqDivider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginVertical: 12,
    },
    faqQ: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0a3058',
        marginBottom: 6,
    },
    faqA: {
        fontSize: 14,
        lineHeight: 20,
        color: '#64748b',
    },
});

export default PriceEstimationScreen;