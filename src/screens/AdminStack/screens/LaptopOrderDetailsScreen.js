import React, { useState, memo, useEffect, useCallback } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput, ToastAndroid, Alert, Linking, Platform, InteractionManager } from 'react-native';
import CView from '../../../components/common/CView';
import FastImage from '@d11/react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import OrderStatusPicker from '../../../components/orders/OrderStatusPicker';
import { styles } from '../../../components/orders/OrderDetailsModal/styles';
import firestore from '@react-native-firebase/firestore';
import { adminUpdateLaptopOrder, adminDeleteLaptopOrder } from '../../../../api/laptopOrderApi';
import ImageView from 'react-native-image-viewing';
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

const LAPTOP_STATUSES = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'out for delivery',
    'delivered',
    'cancelled',
    'rejected_by_user'
];

const LaptopOrderDetailsScreen = () => {

    const navigation = useNavigation();
    const route = useRoute();
    const { selectedOrder: initialOrder } = route.params;
    const { role } = useSelector(state => state.auth);
    const isSubadmin = role === 'subadmin';
    const [order, setOrder] = useState(initialOrder || null);
    const [isLaptopEditingPrice, setIsLaptopEditingPrice] = useState(false);
    const [laptopEditedPrice, setLaptopEditedPrice] = useState('');
    const [laptopLocalFinalPrice, setLaptopLocalFinalPrice] = useState(null);
    const [laptopLocalPriceModified, setLaptopLocalPriceModified] = useState(false);
    const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [isUpdatingPrice, setIsUpdatingPrice] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        setOrder(initialOrder || null);
    }, [initialOrder]);

    useEffect(() => {
        if (!initialOrder?.id) return;
        const unsubscribe = firestore()
            .collection('laptopOrders')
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
        setLaptopLocalFinalPrice(order?.pricing?.finalPrice ?? null);
        setLaptopLocalPriceModified(order?.pricing?.modifiedByAdmin ?? false);
    }, [order?.pricing?.finalPrice, order?.pricing?.modifiedByAdmin, order?.id]);

    const handleImagePress = useCallback((index) => {
        setSelectedImageIndex(index);
        setIsImageViewerVisible(true);
    }, []);
    const handleLaptopPriceEdit = useCallback(() => {
        setLaptopEditedPrice((laptopLocalFinalPrice ?? order?.pricing?.finalPrice ?? '').toString());
        setIsLaptopEditingPrice(true);
    }, [laptopLocalFinalPrice, order?.pricing?.finalPrice]);
    const handleLaptopPriceSubmit = async () => {
        if (!order || isUpdatingPrice) return;
        const newPrice = Number(laptopEditedPrice);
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
                            setLaptopLocalFinalPrice(newPrice);
                            setLaptopLocalPriceModified(true);
                            setOrder(prev => ({
                                ...(prev || {}),
                                pricing: {
                                    ...(prev?.pricing || {}),
                                    finalPrice: newPrice,
                                    modifiedByAdmin: true,
                                }
                            }));
                            // Use the adminUpdateLaptopOrder API function which handles notifications automatically
                            await adminUpdateLaptopOrder(order.id, {
                                pricing: {
                                    ...order.pricing,
                                    finalPrice: newPrice,
                                    modifiedByAdmin: true,
                                    modifiedAt: firestore.FieldValue.serverTimestamp()
                                }
                            });

                            setIsLaptopEditingPrice(false);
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
    const handleLaptopStatusChange = async (newStatus) => {
        if (!order || isUpdatingStatus) return;
        try {
            setIsUpdatingStatus(true);
            setOrder(prev => ({ ...(prev || {}), status: newStatus }));
            // Use the adminUpdateLaptopOrder API function which handles notifications automatically
            await adminUpdateLaptopOrder(order.id, {
                status: newStatus,
                statusUpdatedAt: firestore.FieldValue.serverTimestamp(),
            });
            ToastAndroid.show('Order status updated', ToastAndroid.SHORT);
        } catch (error) {
            ToastAndroid.show('Failed to update status', ToastAndroid.SHORT);
        } finally {
            setIsUpdatingStatus(false);
        }
    };
    const handleLaptopDeleteOrder = () => {
        if (!order || isDeleting) return;
        Alert.alert(
            'Delete Order',
            'Are you sure you want to delete this laptop order? This will permanently delete all related data and images for this order.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setIsDeleting(true);
                            await adminDeleteLaptopOrder(order.id);
                            ToastAndroid.show('Order and all related data deleted successfully', ToastAndroid.SHORT);
                            navigation.goBack();
                        } catch (err) {
                            ToastAndroid.show('Failed to delete order', ToastAndroid.SHORT);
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

                    {/* Model & Specs */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Laptop Model</Text>
                            <View style={styles.sectionIcon}>
                                <Icon name="laptop" size={20} color="#666" />
                            </View>
                        </View>
                        <View style={styles.sectionContent}>
                            <Text style={styles.deviceName}>{order.model}</Text>
                            {order.specs && Object.entries(order.specs).map(([k, v]) => (
                                <View key={k} style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>{k.toUpperCase()}</Text>
                                    <Text style={styles.infoValue}>{v}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                    {/* Defects */}
                    {order.defects && order.defects.length > 0 && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Defects</Text>
                                <View style={styles.sectionIcon}>
                                    <Icon name="alert-circle" size={20} color="#666" />
                                </View>
                            </View>
                            <View style={styles.sectionContent}>
                                {(() => {
                                    // Group defects by category
                                    const defectsByCategory = {};
                                    (order.defects || []).forEach(defect => {
                                        if (!defectsByCategory[defect.category]) defectsByCategory[defect.category] = [];
                                        defectsByCategory[defect.category].push(defect);
                                    });
                                    // Icon map for categories
                                    const categoryIcons = {
                                        Display: 'monitor',
                                        Power: 'battery',
                                        Input: 'keyboard',
                                        Hardware: 'memory',
                                        Connectivity: 'wifi',
                                        Physical: 'laptop',
                                        Software: 'code-braces',
                                        Other: 'alert-circle',
                                    };
                                    // Severity color map
                                    const severityColors = {
                                        low: '#f1c40f',
                                        medium: '#e67e22',
                                        high: '#e74c3c',
                                    };
                                    return Object.entries(defectsByCategory).map(([category, defects]) => (
                                        <View key={category} style={{ marginBottom: 10 }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                                                <Icon name={categoryIcons[category] || 'alert-circle'} size={18} color="#666" style={{ marginRight: 6 }} />
                                                <Text style={[styles.conditionCategoryTitle, { color: '#333' }]}>{category}</Text>
                                            </View>
                                            <View style={styles.conditionList}>
                                                {defects.map((defect, idx) => (
                                                    <View key={defect.name + idx} style={styles.conditionItem}>
                                                        <View style={[styles.conditionIndicator, { backgroundColor: severityColors[defect.severity] || '#aaa' }]} />
                                                        <Text style={styles.conditionLabel}>{getDefectDescription(defect.name, false)}</Text>
                                                        <Icon name="alert" size={16} color={severityColors[defect.severity] || '#aaa'} style={{ marginLeft: 4 }} />
                                                        <Text style={{ color: severityColors[defect.severity] || '#aaa', marginLeft: 4, fontSize: 12 }}>{defect.severity}</Text>
                                                    </View>
                                                ))}
                                            </View>
                                        </View>
                                    ));
                                })()}
                            </View>
                        </View>
                    )}
                    {/* Answers - Only for Admin */}
                    {!isSubadmin && order.questions && order.questions.length > 0 && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Additional Questions</Text>
                                <View style={styles.sectionIcon}>
                                    <Icon name="help-circle" size={20} color="#666" />
                                </View>
                            </View>
                            <View style={styles.sectionContent}>
                                {order.questions.map((q, idx) => {
                                    let iconName = 'information';
                                    let iconColor = '#666';
                                    let answerText = String(q.answer);
                                    if (typeof q.answer === 'boolean') {
                                        iconName = q.answer ? 'check-circle' : 'close-circle';
                                        iconColor = q.answer ? '#27ae60' : '#e74c3c';
                                        answerText = q.answer ? 'Yes' : 'No';
                                    }
                                    return (
                                        <View key={q.id || idx} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                                            <Icon name={iconName} size={16} color={iconColor} style={{ marginRight: 6 }} />
                                            <Text style={styles.infoLabel}>{q.id.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:</Text>
                                            <Text style={[styles.infoValue, { marginLeft: 4 }]}>{answerText}</Text>
                                        </View>
                                    );
                                })}
                            </View>
                        </View>
                    )}
                    {/* Images */}
                    {order.deviceImages && order.deviceImages.some(url => url) && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Laptop Photos</Text>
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
                                    {(order.deviceImages || []).map((url, index) => (
                                        url ? (
                                            <DeviceImageItem
                                                key={`${url}-${index}`}
                                                image={{ path: url }}
                                                index={index}
                                                label={`View ${index + 1}`}
                                                onPress={handleImagePress}
                                            />
                                        ) : null
                                    ))}
                                </ScrollView>
                                <ImageView
                                    images={(order.deviceImages || []).map(url => ({ uri: url }))}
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
                    {/* Pricing */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Final Price</Text>
                            {!isSubadmin && (
                                <TouchableOpacity
                                    onPress={order?.status === 'rejected_by_user' ? showRejectedToast : handleLaptopPriceEdit}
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
                                    <Text style={styles.priceValue}>₹{formatPrice(order?.pricing?.basePrice)}</Text>
                                </View>
                            )}
                            {!isSubadmin && (
                                <View style={styles.divider} />
                            )}
                            <View style={styles.priceRow}>
                                <Text style={styles.finalPriceLabel}>Final Price</Text>
                                {!isSubadmin && isLaptopEditingPrice ? (
                                    <View style={styles.priceEditContainer}>
                                        <TextInput
                                            style={styles.priceInput}
                                            value={laptopEditedPrice}
                                            onChangeText={setLaptopEditedPrice}
                                            keyboardType="numeric"
                                            placeholder="Enter price"
                                        />
                                        <TouchableOpacity onPress={() => setIsLaptopEditingPrice(false)} style={styles.cancelButton}>
                                            <Icon name="close" size={16} color="#e74c3c" />
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={handleLaptopPriceSubmit} style={styles.confirmButton}>
                                            <Icon name="check" size={16} color="#27ae60" />
                                        </TouchableOpacity>
                                    </View>
                                ) : isSubadmin && (laptopLocalPriceModified || order?.pricing?.modifiedByAdmin) ? (
                                    <Text style={styles.finalPriceValue}>₹{formatPrice(laptopLocalFinalPrice ?? order?.pricing?.finalPrice)}</Text>
                                ) : !isSubadmin ? (
                                    <Text style={styles.finalPriceValue}>₹{formatPrice(laptopLocalFinalPrice ?? order?.pricing?.finalPrice)}</Text>
                                ) : (
                                    <Text style={styles.finalPriceValue}>Price not available</Text>
                                )}
                            </View>
                            {!isSubadmin && (laptopLocalPriceModified || order?.pricing?.modifiedByAdmin) && (
                                <View style={styles.priceModifiedContainer}>
                                    <Icon name="information" size={14} color="#f39c12" />
                                    <Text style={styles.priceModifiedText}>Price modified by admin</Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Order Information - Only for Admin */}
                    {!isSubadmin && (order?.storeId || order?.phoneNumber) && (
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
                                            onStatusChange={handleLaptopStatusChange}
                                            statusOptions={LAPTOP_STATUSES}
                                            disabled={order?.status === 'rejected_by_user' || isUpdatingStatus}
                                            onDisabledPress={showRejectedToast}
                                        />
                                    </View>
                                </View>
                            </View>
                        </View>
                    )}
                    {/* User-Friendly Order Summary - Only for Admin */}
                    {!isSubadmin && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Order Summary</Text>
                                <View style={styles.sectionIcon}>
                                    <Icon name="information" size={20} color="#666" />
                                </View>
                            </View>
                            <View style={styles.sectionContent}>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Order ID</Text>
                                    <Text style={styles.infoValue}>#{order?.orderId}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>User</Text>
                                    <Text style={styles.infoValue}>{order?.userName || order?.userId}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Model</Text>
                                    <Text style={styles.infoValue}>{order?.model}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Specs</Text>
                                    <Text style={styles.infoValue}>{order?.specs ? Object.entries(order.specs).map(([k, v]) => `${k.toUpperCase()}: ${v}`).join(', ') : '-'}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Base Price</Text>
                                    <Text style={styles.infoValue}>₹{formatPrice(order?.pricing?.basePrice)}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Final Price</Text>
                                    <Text style={styles.infoValue}>₹{formatPrice(order?.pricing?.finalPrice)}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Status</Text>
                                    <Text style={styles.infoValue}>{getStatusLabel(order?.status)}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Created At</Text>
                                    <Text style={styles.infoValue}>{order?.createdAt ? formatDate(order.createdAt) : '-'}</Text>
                                </View>
                                {/* Add more fields as needed, e.g. store, address, etc. */}
                            </View>
                        </View>
                    )}
                    {/* Admin Actions - Only for Admin */}
                    {!isSubadmin && (
                        <View style={styles.adminActions}>
                            <TouchableOpacity
                                style={styles.deleteButton}
                                onPress={handleLaptopDeleteOrder}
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

export default LaptopOrderDetailsScreen;
