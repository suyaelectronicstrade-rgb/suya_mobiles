import React, { useState, memo, useEffect, useCallback } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput, ToastAndroid, Alert, Linking, Platform, InteractionManager } from 'react-native';
import CView from '../../../components/common/CView';
import FastImage from '@d11/react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import OrderStatusPicker from '../../../components/orders/OrderStatusPicker';
import { styles } from '../../../components/orders/OrderDetailsModal/styles';
import ImageView from 'react-native-image-viewing';
import firestore from '@react-native-firebase/firestore';
import { adminDeleteOrder, adminUpdateOrder } from '../../../../api/orderApi';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { getDefectDescription } from '../../../test/defects';
import { responsiveHeight, responsivePadding, responsiveRadius, responsiveWidth } from '../../../helpers/responsiveStyles';

function formatDate(date) {
    if (!date) return '';
    try {
        if (typeof date.toDate === 'function') {
            date = date.toDate();
        } else if (date.seconds) {
            date = new Date(date.seconds * 1000);
        } else if (!(date instanceof Date)) {
            date = new Date(date);
        }
        if (isNaN(date.getTime())) return '';
        const day = String(date.getDate()).padStart(2, '0');
        const month = date.toLocaleString('en', { month: 'short' });
        const year = date.getFullYear();
        const hour = String(date.getHours()).padStart(2, '0');
        const minute = String(date.getMinutes()).padStart(2, '0');
        return `${day} ${month} ${year}, ${hour}:${minute}`;
    } catch (e) {
        return '';
    }
}

const DeviceImageItem = memo(({ image, index, label, onPress }) => (
    <TouchableOpacity
        onPress={() => onPress(index)}
        style={styles.imageWrapper}
    >
        <FastImage
            source={{
                uri: image.path,
                priority: FastImage.priority.normal,
                cache: FastImage.cacheControl.immutable
            }}
            style={styles.deviceImage}
            resizeMode={FastImage.resizeMode.cover}
        />
        <Text style={styles.imageLabel}>{label}</Text>
    </TouchableOpacity>
));

const formatPrice = (price) => Math.round(Number(price || 0)).toLocaleString('en-IN');

const getStatusColor = (status) => {
    const colors = {
        delivered: '#27ae60',
        shipped: '#0066cc',
        processing: '#f39c12',
        cancelled: '#e74c3c',
        confirmed: '#8b5cf6',
        'out for delivery': '#06b6d4',
        pending: '#95a5a6',
        rejected_by_user: '#e74c3c'
    };
    return colors[status?.toLowerCase()] || '#95a5a6';
};

const getStatusLabel = (status) => {
    if (!status) return '';
    const map = {
        delivered: 'Delivered',
        shipped: 'Shipped',
        processing: 'Processing',
        cancelled: 'Cancelled',
        confirmed: 'Confirmed',
        'out for delivery': 'Out for Delivery',
        pending: 'Pending',
        rejected_by_user: 'Rejected by User'
    };
    return map[status.toLowerCase()] || status;
};

const TabletOrderDetailsScreen = () => {

    const navigation = useNavigation();
    const route = useRoute();
    const { selectedOrder: initialOrder } = route.params;
    const { role } = useSelector(state => state.auth);
    const isSubadmin = role === 'subadmin';
    const [order, setOrder] = useState(initialOrder || null);
    const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [isEditingPrice, setIsEditingPrice] = useState(false);
    const [editedPrice, setEditedPrice] = useState('');
    const [localFinalPrice, setLocalFinalPrice] = useState(null);
    const [localPriceModified, setLocalPriceModified] = useState(false);
    const [isUpdatingPrice, setIsUpdatingPrice] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        setOrder(initialOrder || null);
    }, [initialOrder]);

    useEffect(() => {
        if (!initialOrder?.id) return;
        const unsubscribe = firestore()
            .collection('tabletorders')
            .doc(initialOrder.id)
            .onSnapshot((doc) => {
                if (!doc.exists) return;
                InteractionManager.runAfterInteractions(() => {
                    setOrder(prev => ({
                        ...(prev || {}),
                        id: doc.id,
                        ...doc.data(),
                    }));
                });
            });
        return () => unsubscribe();
    }, [initialOrder?.id]);

    useEffect(() => {
        setLocalFinalPrice(order?.pricing?.finalPrice ?? null);
        setLocalPriceModified(order?.pricing?.modifiedByAdmin ?? false);
    }, [order?.pricing?.finalPrice, order?.pricing?.modifiedByAdmin, order?.id]);

    const handleImagePress = useCallback((index) => {
        setSelectedImageIndex(index);
        setIsImageViewerVisible(true);
    }, []);
    const handlePriceEdit = useCallback(() => {
        setEditedPrice((localFinalPrice ?? order?.pricing?.finalPrice ?? '').toString());
        setIsEditingPrice(true);
    }, [localFinalPrice, order?.pricing?.finalPrice]);
    const handlePriceSubmit = async () => {
        if (!order || isUpdatingPrice) return;
        const newPrice = Number(editedPrice);
        if (isNaN(newPrice) || newPrice < 0) {
            ToastAndroid.show('Please enter a valid price', ToastAndroid.SHORT);
            return;
        }
        Alert.alert(
            "Update Price",
            `Are you sure you want to change the final price to ₹${formatPrice(newPrice)}?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Update",
                    onPress: async () => {
                        try {
                            setIsUpdatingPrice(true);
                            setLocalFinalPrice(newPrice);
                            setLocalPriceModified(true);
                            setOrder(prev => ({
                                ...(prev || {}),
                                pricing: {
                                    ...(prev?.pricing || {}),
                                    finalPrice: newPrice,
                                    modifiedByAdmin: true,
                                }
                            }));
                            // Use the adminUpdateOrder API function which handles notifications automatically
                            await adminUpdateOrder(order.id, {
                                pricing: {
                                    ...order.pricing,
                                    finalPrice: newPrice,
                                    modifiedByAdmin: true,
                                    modifiedAt: firestore.FieldValue.serverTimestamp()
                                }
                            }, 'tablet'); // Pass 'tablet' as device type

                            setIsEditingPrice(false);
                            ToastAndroid.show('Price updated successfully', ToastAndroid.SHORT);
                        } catch (error) {
                            ToastAndroid.show('Failed to update price', ToastAndroid.SHORT);
                        } finally {
                            setIsUpdatingPrice(false);
                        }
                    },
                    style: 'destructive'
                }
            ]
        );
    };
    const handleStatusChange = async (newStatus) => {
        if (!order || isUpdatingStatus) return;
        try {
            setIsUpdatingStatus(true);
            setOrder(prev => ({ ...(prev || {}), status: newStatus }));
            console.log('[Admin] Attempting to update tablet order status:', order.id, 'to', newStatus);

            // Use the adminUpdateOrder API function which handles notifications automatically
            await adminUpdateOrder(order.id, {
                status: newStatus,
                statusUpdatedAt: firestore.FieldValue.serverTimestamp(),
            }, 'tablet'); // Pass 'tablet' as device type

            console.log('[Admin] Tablet order status updated:', order.id, 'to', newStatus);
            ToastAndroid.show('Order status updated', ToastAndroid.SHORT);
        } catch (error) {
            console.error('[Admin] Error updating tablet status:', error);
            ToastAndroid.show('Failed to update status', ToastAndroid.SHORT);
        } finally {
            setIsUpdatingStatus(false);
        }
    };
    const handleDeleteOrder = () => {
        if (!order || isDeleting) return;
        Alert.alert(
            'Delete Tablet Order',
            'Are you sure you want to delete this tablet order? This will permanently delete all related data and images for this order.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setIsDeleting(true);
                            await adminDeleteOrder(order.id, 'tablet'); // Pass 'tablet' as device type
                            ToastAndroid.show('Tablet order and all related data deleted successfully', ToastAndroid.SHORT);
                            navigation.goBack();
                        } catch (err) {
                            ToastAndroid.show('Failed to delete tablet order', ToastAndroid.SHORT);
                        } finally {
                            setIsDeleting(false);
                        }
                    }
                }
            ]
        );
    };
    // Toast for disabled actions
    const showRejectedToast = () => {
        ToastAndroid.show("This order cannot be edited because it was rejected by the user.", ToastAndroid.SHORT);
    };

    if (!order) return null;
    const imageLabels = [
        'Front View',
        'Back View',
        'Top View',
        'Bottom View',
        'Left Side',
        'Right Side'
    ];
    const formattedImages = (order?.deviceImages || []).map(url => ({ uri: url }));
    const selections = order?.deviceCondition?.selections || {};
    const warrantyLabels = {
        below_3_months: 'Below 3 months',
        three_months_6_months: '3-6 months',
        six_months_11_months: '6-11 months',
        above_11_months: 'Above 11 months'
    };
    const selectedWarrantyRange = Object.keys(warrantyLabels).find(key => selections[key]);
    // Get defect details similar to Summary screen
    const getDefectLabel = (defectId, isBonus = false) => {
        return getDefectDescription(defectId, isBonus) || defectId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    const getAllSelectedDefects = () => {
        const selections = order?.deviceCondition?.selections || {};
        const selectedDefects = {
            generalQuestions: [],
            screenDefects: [],
            bodyDefects: [],
            functionalDefects: [],
            bonusItems: []
        };

        // Process general questions (No responses)
        const generalQuestionIds = [
            'call_functionality',
            'touch_screen',
            'original_screen',
            'warranty',
            'gst_bill'
        ];

        generalQuestionIds.forEach(id => {
            if (selections[id] === false) {
                selectedDefects.generalQuestions.push({
                    id,
                    label: getDefectLabel(id, false),
                    isGeneralIssue: true
                });
            }
        });

        // Process all other selections including bonus items
        Object.entries(selections).forEach(([id, value]) => {
            if (value === true) {
                const defectInfo = {
                    id,
                    label: getDefectLabel(id, ['original_box', 'original_charger', 'warranty', 'gst_bill'].includes(id))
                };

                // Check if it's a bonus item first (excluding warranty ranges as they're incorporated into warranty)
                if (['original_box', 'original_charger', 'warranty', 'gst_bill'].includes(id)) {
                    selectedDefects.bonusItems.push(defectInfo);
                } else if (!generalQuestionIds.includes(id)) {
                    // Categorize other defects (excluding warranty periods)
                    if (id.startsWith('screen_') || id.includes('dead_pixels') ||
                        id.includes('visible_lines') || id.includes('discoloration')) {
                        selectedDefects.screenDefects.push(defectInfo);
                    } else if (id.startsWith('body_') || id.includes('panel_')) {
                        selectedDefects.bodyDefects.push(defectInfo);
                    } else if (!['below_3_months', 'three_months_6_months', 'six_months_11_months', 'above_11_months'].includes(id)) {
                        // Assume functional issues for others (excluding warranty periods)
                        selectedDefects.functionalDefects.push(defectInfo);
                    }
                }
            }
        });

        return selectedDefects;
    };

    const allSelectedDefects = getAllSelectedDefects();

    return (
        <CView edges={['top']} style={{ flex: 1 }} backgroundColor="#FFFFFF">
            {/* Unified Top Banner */}
            <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                paddingHorizontal: responsivePadding(16), 
                paddingVertical: responsiveHeight(12),
                backgroundColor: '#FFFFFF',
                borderBottomWidth: 1,
                borderBottomColor: '#F0F0F0'
            }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: responsiveWidth(12) }}>
                    <TouchableOpacity 
                        onPress={() => navigation.goBack()}
                        style={{ 
                            padding: responsivePadding(8), 
                            backgroundColor: '#F8F9FA', 
                            borderRadius: responsiveRadius(10),
                            borderWidth: 1,
                            borderColor: '#F0F0F0'
                        }}
                    >
                        <Icon name="arrow-left" size={20} color="#333" />
                    </TouchableOpacity>
                    <View style={{ marginLeft: responsiveWidth(12), flex: 1 }}>
                        <Text style={{ fontSize: 11, color: '#666', fontWeight: '700', letterSpacing: 0.3 }}>ORDER ID</Text>
                        <Text style={{ fontWeight: '800', fontSize: 16, color: '#1A1A1A' }} numberOfLines={1}>
                            #{order?.orderId}
                        </Text>
                    </View>
                </View>

                <View style={{ 
                    backgroundColor: getStatusColor(order?.status), 
                    borderRadius: responsiveRadius(8), 
                    paddingHorizontal: responsivePadding(12), 
                    paddingVertical: responsiveHeight(6),
                    flexDirection: 'row',
                    alignItems: 'center'
                }}>
                    <View style={{ 
                        width: 6, 
                        height: 6, 
                        borderRadius: 3, 
                        backgroundColor: '#FFF', 
                        marginRight: 6,
                        opacity: 0.8 
                    }} />
                    <Text style={{ 
                        color: '#fff', 
                        fontWeight: '800', 
                        fontSize: 12, 
                        textTransform: 'uppercase', 
                        letterSpacing: 0.5 
                    }}>
                        {getStatusLabel(order?.status)}
                    </Text>
                </View>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} style={[styles.scrollView, { backgroundColor: '#fff', flex: 1 }]} contentContainerStyle={{ flexGrow: 1 }}>
                <View style={styles.content}>
                    {/* Store Information - Only for Admin */}
                    {!isSubadmin && (order?.storeId || order?.phoneNumber) && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Store Information</Text>
                                <View style={styles.sectionIcon}>
                                    <Icon name="store" size={20} color="#666" />
                                </View>
                            </View>
                            <View style={styles.sectionContent}>
                                {order?.storeId && (
                                  <View style={styles.infoRow}>
                                      <Text style={styles.infoLabel}>Store ID</Text>
                                      <Text style={styles.infoValue}>{order?.storeId}</Text>
                                  </View>
                                )}
                                {order?.phoneNumber && (
                                    <View style={styles.infoRow}>
                                        <Text style={styles.infoLabel}>User Phone</Text>
                                        <TouchableOpacity
                                            onPress={() => {
                                                const phone = order.phoneNumber.startsWith('+') ? order.phoneNumber : `+91${order.phoneNumber}`;
                                                Linking.openURL(`tel:${phone}`);
                                            }}
                                            style={{ flexDirection: 'row', alignItems: 'center' }}
                                            activeOpacity={0.7}
                                        >
                                            <Text style={styles.phoneLink}>{order.phoneNumber}</Text>
                                            <Icon name="phone" size={18} style={styles.phoneIcon} />
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                        </View>
                    )}
                    {/* Device Info */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Device Information</Text>
                            <View style={styles.sectionIcon}>
                                <Icon name="tablet" size={20} color="#666" />
                            </View>
                        </View>
                        <View style={styles.sectionContent}>
                            <View style={styles.deviceInfo}>
                                <FastImage
                                    source={{ uri: order?.image, priority: FastImage.priority.high }}
                                    style={styles.deviceImageLarge}
                                />
                                <View style={styles.deviceDetails}>
                                    <Text style={styles.deviceName}>{order?.modelName} (Tablet)</Text>
                                    <View style={styles.deviceSpecsRow}>
                                        <View style={styles.specItem}>
                                            <Text style={styles.specLabel}>RAM</Text>
                                            <Text style={styles.specValue}>{order?.variant?.ram}</Text>
                                        </View>
                                        <View style={styles.specItem}>
                                            <Text style={styles.specLabel}>Storage</Text>
                                            <Text style={styles.specValue}>{order?.variant?.storage}</Text>
                                        </View>
                                    </View>
                                    {!isSubadmin && (
                                        <View style={styles.basePriceContainer}>
                                            <Text style={styles.basePriceLabel}>Base Price</Text>
                                            <Text style={styles.basePriceValue}>₹{formatPrice(order?.variant?.basePrice)}</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        </View>
                    </View>
                    {/* Device Images */}
                    {order?.deviceImages && order.deviceImages.some(url => url) && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Device Photos</Text>
                                <View style={styles.sectionIcon}>
                                    <Icon name="camera" size={20} color="#666" />
                                </View>
                            </View>
                            <View style={styles.sectionContent}>
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    style={styles.imagesContainer}
                                    removeClippedSubviews={true}
                                    initialNumToRender={3}
                                    maxToRenderPerBatch={3}
                                    windowSize={5}
                                >
                                    {(order?.deviceImages || []).map((url, index) => (
                                        url ? (
                                            <DeviceImageItem
                                                key={`${url}-${index}`}
                                                image={{ path: url }}
                                                index={index}
                                                label={imageLabels[index] || `View ${index + 1}`}
                                                onPress={handleImagePress}
                                            />
                                        ) : null
                                    ))}
                                </ScrollView>
                                <ImageView
                                    images={formattedImages}
                                    imageIndex={selectedImageIndex}
                                    visible={isImageViewerVisible}
                                    onRequestClose={() => setIsImageViewerVisible(false)}
                                    swipeToCloseEnabled={true}
                                    doubleTapToZoomEnabled={true}
                                    animationType="fade"
                                />
                            </View>
                        </View>
                    )}
                    {/* Device Condition */}
                    {(Object.values(allSelectedDefects).some(arr => arr.length > 0) || order?.deviceCondition?.manualDefectMessage) && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Device Condition</Text>
                                <View style={styles.sectionIcon}>
                                    <Icon name="clipboard-check" size={20} color="#666" />
                                </View>
                            </View>
                            <View style={styles.sectionContent}>
                                {/* General Issues */}
                                {allSelectedDefects.generalQuestions.length > 0 && (
                                    <View style={styles.conditionCategory}>
                                        <Text style={[styles.conditionCategoryTitle, { color: '#e74c3c' }]}>General Issues</Text>
                                        <View style={styles.conditionList}>
                                            {allSelectedDefects.generalQuestions.map((defect, idx) => (
                                                <View key={defect.id || idx} style={styles.conditionItem}>
                                                    <View style={[styles.conditionIndicator, { backgroundColor: '#e74c3c' }]} />
                                                    <Text style={styles.conditionLabel}>{defect.label}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {/* Screen Issues */}
                                {allSelectedDefects.screenDefects.length > 0 && (
                                    <View style={styles.conditionCategory}>
                                        <Text style={[styles.conditionCategoryTitle, { color: '#f39c12' }]}>Screen Issues</Text>
                                        <View style={styles.conditionList}>
                                            {allSelectedDefects.screenDefects.map((defect, idx) => (
                                                <View key={defect.id || idx} style={styles.conditionItem}>
                                                    <View style={[styles.conditionIndicator, { backgroundColor: '#f39c12' }]} />
                                                    <Text style={styles.conditionLabel}>{defect.label}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {/* Body Issues */}
                                {allSelectedDefects.bodyDefects.length > 0 && (
                                    <View style={styles.conditionCategory}>
                                        <Text style={[styles.conditionCategoryTitle, { color: '#f39c12' }]}>Body Issues</Text>
                                        <View style={styles.conditionList}>
                                            {allSelectedDefects.bodyDefects.map((defect, idx) => (
                                                <View key={defect.id || idx} style={styles.conditionItem}>
                                                    <View style={[styles.conditionIndicator, { backgroundColor: '#f39c12' }]} />
                                                    <Text style={styles.conditionLabel}>{defect.label}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {/* Functional Issues */}
                                {allSelectedDefects.functionalDefects.length > 0 && (
                                    <View style={styles.conditionCategory}>
                                        <Text style={[styles.conditionCategoryTitle, { color: '#e74c3c' }]}>Functional Issues</Text>
                                        <View style={styles.conditionList}>
                                            {allSelectedDefects.functionalDefects.map((defect, idx) => (
                                                <View key={defect.id || idx} style={styles.conditionItem}>
                                                    <View style={[styles.conditionIndicator, { backgroundColor: '#e74c3c' }]} />
                                                    <Text style={styles.conditionLabel}>{defect.label}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {/* Additional Benefits */}
                                {allSelectedDefects.bonusItems.length > 0 && (
                                    <View style={styles.conditionCategory}>
                                        <Text style={[styles.conditionCategoryTitle, { color: '#27ae60' }]}>Additional Benefits</Text>

                                        <View style={styles.conditionList}>
                                            {allSelectedDefects.bonusItems.map((defect, idx) => (
                                                <View key={defect.id || idx} style={styles.conditionItem}>
                                                    <View style={[styles.conditionIndicator, { backgroundColor: '#27ae60' }]} />
                                                    <Text style={styles.conditionLabel}>
                                                        {defect.label}
                                                        {defect.id === 'warranty' && selectedWarrantyRange ? ` (${warrantyLabels[selectedWarrantyRange]})` : ''}
                                                    </Text>
                                                    <Icon name="plus" size={16} color="#27ae60" />
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {/* Manual Defect Message */}
                                {order?.deviceCondition?.manualDefectMessage && (
                                    <View style={styles.conditionCategory}>
                                        <Text style={[styles.conditionCategoryTitle, { color: '#0066cc' }]}>Additional Notes</Text>
                                        <View style={styles.conditionList}>
                                            <View style={styles.conditionItem}>
                                                <View style={[styles.conditionIndicator, { backgroundColor: '#0066cc' }]} />
                                                <Text style={styles.conditionLabel}>
                                                    {order.deviceCondition.manualDefectMessage}
                                                </Text>
                                                <Icon name="message-text" size={16} color="#0066cc" />
                                            </View>
                                        </View>
                                    </View>
                                )}
                            </View>
                        </View>
                    )}
                    {/* Pricing Details */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Final Price</Text>
                            {!isSubadmin && (
                                <TouchableOpacity
                                    onPress={order?.status === 'rejected_by_user' ? showRejectedToast : handlePriceEdit}
                                    style={[styles.editButton, order?.status === 'rejected_by_user' && { opacity: 0.5 }]}
                                    disabled={order?.status === 'rejected_by_user' || isUpdatingPrice}>
                                    <Icon name="pencil" size={16} color="#0066cc" />
                                    <Text style={styles.editButtonText}>Edit</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                        <View style={styles.sectionContent}>
                            {!isSubadmin && (
                                <View style={styles.priceRow}>
                                    <Text style={styles.priceLabel}>Base Price</Text>
                                    <Text style={styles.priceValue}>₹{formatPrice(order?.variant?.basePrice)}</Text>
                                </View>
                            )}
                            {!isSubadmin && (
                                <View style={styles.divider} />
                            )}
                            <View style={styles.priceRow}>
                                <Text style={styles.finalPriceLabel}>Final Price</Text>
                                {!isSubadmin && isEditingPrice ? (
                                    <View style={styles.priceEditContainer}>
                                        <TextInput
                                            style={styles.priceInput}
                                            value={editedPrice}
                                            onChangeText={setEditedPrice}
                                            keyboardType="numeric"
                                            placeholder="Enter price"
                                        />
                                        <TouchableOpacity onPress={() => setIsEditingPrice(false)} style={styles.cancelButton}>
                                            <Icon name="close" size={16} color="#e74c3c" />
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={handlePriceSubmit} style={styles.confirmButton}>
                                            <Icon name="check" size={16} color="#27ae60" />
                                        </TouchableOpacity>
                                    </View>
                                ) : isSubadmin && (localPriceModified || order?.pricing?.modifiedByAdmin) ? (
                                    <Text style={styles.finalPriceValue}>₹{formatPrice(localFinalPrice ?? order?.pricing?.finalPrice)}</Text>
                                ) : !isSubadmin ? (
                                    <Text style={styles.finalPriceValue}>₹{formatPrice(localFinalPrice ?? order?.pricing?.finalPrice)}</Text>
                                ) : (
                                    <Text style={styles.finalPriceValue}>Price not available</Text>
                                )}
                            </View>
                            {!isSubadmin && (localPriceModified || order?.pricing?.modifiedByAdmin) && (
                                <View style={styles.priceModifiedContainer}>
                                    <Icon name="information" size={14} color="#f39c12" />
                                    <Text style={styles.priceModifiedText}>Price modified by admin</Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Order Information - Only for Admin */}
                    {!isSubadmin && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Order Information</Text>
                                <View style={styles.sectionIcon}>
                                    <Icon name="receipt" size={20} color="#666" />
                                </View>
                            </View>
                            <View style={styles.sectionContent}>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Order ID</Text>
                                    <Text style={styles.infoValue}>#{order?.orderId}</Text>
                                </View>
                                {order?.storeId && (
                                  <View style={styles.infoRow}>
                                      <Text style={styles.infoLabel}>Store ID</Text>
                                      <Text style={styles.infoValue}>{order?.storeId}</Text>
                                  </View>
                                )}
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Date</Text>
                                    <Text style={styles.infoValue}>
                                        {order?.createdAt && formatDate(order.createdAt)}
                                    </Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Status</Text>
                                    <View style={styles.statusPickerContainer}>
                                        <OrderStatusPicker
                                            currentStatus={order?.status}
                                            onStatusChange={handleStatusChange}
                                            disabled={order?.status === 'rejected_by_user' || isUpdatingStatus}
                                            onDisabledPress={showRejectedToast}
                                        />
                                    </View>
                                </View>
                            </View>
                        </View>
                    )}
                    {/* Admin Actions - Only for Admin */}
                    {!isSubadmin && (
                        <View style={styles.adminActions}>
                            <TouchableOpacity
                                style={styles.deleteButton}
                                onPress={handleDeleteOrder}
                                disabled={isDeleting}
                            >
                                <Icon name="delete" size={20} color="#fff" />
                                <Text style={styles.deleteButtonText}>{isDeleting ? 'Deleting...' : 'Delete Order'}</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </ScrollView>
        </CView>
    );
};

export default TabletOrderDetailsScreen;
