import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, StatusBar, ToastAndroid, Alert } from 'react-native';
import { Card, Button, Text, ActivityIndicator, ProgressBar } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from '@d11/react-native-fast-image';
import theme from '../../../helpers/theme';
import CView from '../../../components/common/CView';
import { downloadInvoice } from '../../../../api/orderApi';
import { getLaptopOrderById, downloadLaptopInvoice, updateLaptopOrder } from '../../../../api/laptopOrderApi';
import { updateOrder, ORDER_STATUSES } from '../../../../api/orderApi';
import firestore from '@react-native-firebase/firestore';
import { styles } from '../styles/OrderDetailsStyles';
import { getDefectDescription } from '../../../test/defects';
import { getStatusConfig } from '../../../utils/orderStatusHelper';
import auth from '@react-native-firebase/auth';
import ImageView from 'react-native-image-viewing';
import DetailHeader from '../../../components/common/DetailHeader';

const OrderDetails = ({ route, navigation }) => {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);
    const [showConfirmCancel, setShowConfirmCancel] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const orderType = route.params.orderType || 'mobile';

    useEffect(() => {
        const orderId = route.params.orderId;
        if (orderType === 'laptop') {
            // Fetch laptop order details
            getLaptopOrderById(orderId)
                .then(orderData => {
                    setOrder(orderData);
                    setLoading(false);
                })
                .catch(error => {
                    showToast('Failed to load order details');
                    setLoading(false);
                });
        } else {
            // Mobile/Tablet order: use Firestore listener with correct collection
            const collectionName = orderType === 'tablet' ? 'tabletorders' : 'orders';
            const subscriber = firestore()
                .collection(collectionName)
                .doc(orderId)
                .onSnapshot(doc => {
                    if (doc.exists) {
                        const orderData = { id: doc.id, ...doc.data() };
                        setOrder(orderData);
                    } else {
                        showToast('Order not found');
                        navigation.goBack();
                    }
                    setLoading(false);
                }, error => {
                    showToast('Failed to load order details');
                    setLoading(false);
                });
            return () => subscriber();
        }
    }, [route.params.orderId, orderType]);

    useEffect(() => {
        let prevStatus = order?.status;
        if (prevStatus && order?.status && prevStatus !== order.status) {
            showToast(`Order status updated to ${order.status}`);
        }
    }, [order?.status]);

    const handleDownloadInvoice = async (orderId) => {
        setDownloading(orderId);
        try {
            if (orderType === 'laptop') {
                await downloadLaptopInvoice(orderId);
            } else {
                await downloadInvoice(orderId, orderType); // Pass orderType here
            }
            showToast('Invoice downloaded successfully');
        } catch (error) {
            console.error('Error downloading invoice:', error);
            showToast('Failed to download invoice');
        }
        setDownloading(null);
    };

    const handleConfirmOrder = async () => {
        if (!order?.id) return;
        
        setActionLoading(true);
        try {
            const currentUser = auth().currentUser;
            if (!currentUser) throw new Error('Not authenticated');

            if (orderType === 'laptop') {
                await updateLaptopOrder(order.id, currentUser.uid, { status: ORDER_STATUSES.CONFIRMED });
            } else {
                await updateOrder(order.id, currentUser.uid, { 
                    status: ORDER_STATUSES.CONFIRMED 
                }, orderType); // Pass orderType here
            }
            
            showToast('Order confirmed successfully');
            // Refresh is handled by Firestore listener for mobile/tablet orders
            if (orderType === 'laptop') {
                const updatedOrder = await getLaptopOrderById(order.id);
                setOrder(updatedOrder);
            }
        } catch (error) {
            console.error('Error confirming order:', error);
            Alert.alert('Error', error.message || 'Failed to confirm order');
        } finally {
            setActionLoading(false);
        }
    };

    const handleRejectOrder = async () => {
        if (!order?.id) return;
        
        setActionLoading(true);
        try {
            const currentUser = auth().currentUser;
            if (!currentUser) throw new Error('Not authenticated');

            if (orderType === 'laptop') {
                await updateLaptopOrder(order.id, currentUser.uid, { status: ORDER_STATUSES.REJECTED_BY_USER });
            } else {
                await updateOrder(order.id, currentUser.uid, { 
                    status: ORDER_STATUSES.REJECTED_BY_USER 
                }, orderType); // Pass orderType here
            }
            
            showToast('Order rejected successfully');
            // Refresh is handled by Firestore listener for mobile/tablet orders
            if (orderType === 'laptop') {
                const updatedOrder = await getLaptopOrderById(order.id);
                setOrder(updatedOrder);
            }
        } catch (error) {
            console.error('Error rejecting order:', error);
            Alert.alert('Error', error.message || 'Failed to reject order');
        } finally {
            setActionLoading(false);
        }
    };

    const handleContactSupport = () => {
        navigation.navigate('Help', { orderId: order?.orderId });
    };

    const handleImagePress = useCallback((index) => {
        setSelectedImageIndex(index);
        setIsImageViewerVisible(true);
    }, []);

    const showToast = (message) => {
        ToastAndroid.show(message, ToastAndroid.SHORT);
    };

    const getStatusIcon = (status) => getStatusConfig(status).icon;
    const getStatusContainerStyle = (status) => ({ backgroundColor: getStatusConfig(status).color });
    const getStatusLabelText = (status) => getStatusConfig(status).label;

    const getTrackerSteps = () => {
        return [
            { key: 'pending', label: 'Pending' },
            { key: 'confirmed', label: 'Confirmed' },
            { key: 'processing', label: 'Processing' },
            { key: 'shipped', label: 'Shipped' },
            { key: 'out_for_delivery', label: 'Out for Delivery' },
            { key: 'delivered', label: 'Delivered' }
        ];
    };

    const getCurrentStatusIndex = (status) => {
        const steps = getTrackerSteps();
        const currentKey = status?.toLowerCase()?.replace(/\s+/g, '_');
        return steps.findIndex(step => step.key === currentKey);
    };

    const getProgressValue = (status) => {
        const index = getCurrentStatusIndex(status);
        if (index === -1) return 0;
        return (index + 1) / 6;
    };


    const formatOrderDate = (date) => {
        if (!date) return '';
        try {
            const orderDate = date.toDate ? date.toDate() : new Date(date);
            return orderDate.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            return '';
        }
    };

    // Check if order can be confirmed/rejected
    const canConfirmOrReject = () => {
        if (!order) return false;
        
        // Only show buttons if:
        // 1. Order has been admin-updated (has final price)
        // 2. Status is still pending (not yet confirmed/rejected)
        // 3. Order is not delivered/cancelled
        return (
            order?.pricing?.modifiedByAdmin &&
            order?.status?.toLowerCase() === 'pending' &&
            !['delivered', 'cancelled', 'rejected_by_user'].includes(order?.status?.toLowerCase())
        );
    };

    const renderDefectDetails = () => {
        if (orderType === 'laptop') {
            if (!order?.defects || order.defects.length === 0) return null;
            return (
                <Card style={styles.card}>
                    <Card.Content>
                        <View style={styles.sectionHeader}>
                            <Icon name="alert-circle" size={20} color={theme.colors.primary} />
                            <Text style={styles.sectionTitle}>Condition Report</Text>
                        </View>
                        {order.defects.map((defect, idx) => (
                            <View key={idx} style={styles.defectItem}>
                                <Icon name="alert-circle" size={18} color={theme.colors.warning} style={styles.defectIcon} />
                                <Text style={styles.defectLabel}>
                                    {getDefectDescription(defect.name, false) || defect.name} ({defect.severity})
                                </Text>
                            </View>
                        ))}
                    </Card.Content>
                </Card>
            );
        }
        if (!order?.deviceCondition) return null;
        const defects = order.deviceCondition.summary || order.deviceCondition.defectsSummary || order.deviceCondition.defects || {};
        const selections = order.deviceCondition.selections || {};
        
        // Process general questions (negative responses)
        const generalQuestionIds = [
            'call_functionality',
            'touch_screen',
            'original_screen',
            'warranty',
            'gst_bill'
        ];
        
        const generalIssues = [];
        generalQuestionIds.forEach(id => {
            if (selections[id] === false) {
                generalIssues.push({
                    id,
                    label: getDefectDescription(id, false)
                });
            }
        });
        
        // Create processed defects object
        const processedDefects = {
            generalIssues: generalIssues,
            screenIssues: defects.screenIssues || [],
            bodyIssues: defects.bodyIssues || [],
            functionalIssues: defects.functionalIssues || [],
            bonuses: defects.bonuses || []
        };
        
        const defectCategories = [
            { key: 'generalIssues', label: 'General Issues', icon: 'alert-circle', color: theme.colors.error },
            { key: 'screenIssues', label: 'Screen Issues', icon: 'cellphone', color: theme.colors.warning },
            { key: 'bodyIssues', label: 'Body Issues', icon: 'tablet', color: theme.colors.warning },
            { key: 'functionalIssues', label: 'Functional Issues', icon: 'cog', color: theme.colors.info },
            { key: 'bonuses', label: 'Additional Benefits', icon: 'plus-circle', color: theme.colors.success }
        ];
        // Warranty range mapping and selection
        const warrantyLabels = {
            below_3_months: 'Below 3 months',
            three_months_6_months: '3-6 months',
            six_months_11_months: '6-11 months',
            above_11_months: 'Above 11 months'
        };
        const selectedWarrantyRange = Object.keys(warrantyLabels).find(key => selections[key]);
        return (
            <Card style={styles.card}>
                <Card.Content>
                    <View style={styles.sectionHeader}>
                        <Icon name="cellphone-check" size={20} color={theme.colors.primary} />
                        <Text style={styles.sectionTitle}>Device Assessment</Text>
                    </View>
                    {defectCategories.map(cat => {
                        const arr = processedDefects[cat.key] || [];
                        if (!arr.length) return null;
                        return (
                            <View key={cat.key} style={styles.defectSection}>
                                <Text style={styles.defectCategory}>{cat.label}</Text>
                                {arr.map((defect, idx) => (
                                    <View key={defect.id || idx} style={styles.defectItem}>
                                        <Icon
                                            name={cat.icon}
                                            size={18}
                                            color={cat.color}
                                            style={styles.defectIcon}
                                        />
                                        <Text style={styles.defectLabel}>
                                            {getDefectDescription(defect.id, cat.key === 'bonuses') || defect.label}
                                            {cat.key === 'bonuses' && defect.id === 'warranty' && selectedWarrantyRange ? ` (${warrantyLabels[selectedWarrantyRange]})` : ''}
                                        </Text>
                                        {cat.key === 'bonuses' && (
                                            <Icon name="plus-circle" size={16} color={theme.colors.success} style={{ marginLeft: 4 }} />
                                        )}
                                    </View>
                                ))}
                            </View>
                        );
                    })}
                    
                    {/* Manual Defect Message */}
                    {order.deviceCondition?.manualDefectMessage && (
                        <View style={styles.defectSection}>
                            <Text style={styles.defectCategory}>Additional Notes</Text>
                            <View style={styles.defectItem}>
                                <Icon
                                    name="message-text"
                                    size={18}
                                    color={theme.colors.primary}
                                    style={styles.defectIcon}
                                />
                                <Text style={styles.defectLabel}>
                                    {order.deviceCondition.manualDefectMessage}
                                </Text>
                            </View>
                        </View>
                    )}
                </Card.Content>
            </Card>
        );
    };

    // Update product details rendering to handle tablet orders
    const renderProductDetails = () => (
        <Card style={styles.card}>
            <Card.Content>
                <View style={styles.sectionHeader}>
                    <Icon 
                        name={orderType === 'laptop' ? "laptop" : orderType === 'tablet' ? "tablet" : "cellphone"} 
                        size={20} 
                        color={theme.colors.primary} 
                    />
                    <Text style={styles.sectionTitle}>Product Details</Text>
                </View>
                <View style={styles.productContent}>
                    {orderType === 'laptop' && !(order?.deviceImages?.[0]) ? (
                        <Icon name="laptop" size={64} color={theme.colors.primary} style={styles.productImage} />
                    ) : (
                        <FastImage
                            source={{ uri: orderType === 'laptop' ? (order?.deviceImages?.[0]?.path || order?.deviceImages?.[0] || '') : order?.image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
                            style={styles.productImage}
                            resizeMode="contain"
                        />
                    )}
                    <View style={styles.productDetails}>
                        <Text style={styles.productName}>{orderType === 'laptop' ? order?.model : order?.modelName}</Text>
                        {orderType === 'laptop' && order?.specs && (
                            <Text style={styles.variantText}>
                                {Object.entries(order.specs).map(([key, value]) => `${key.toUpperCase()}: ${value}`).join(' | ')}
                            </Text>
                        )}
                        {orderType !== 'laptop' && (
                            <Text style={styles.variantText}>
                                {order?.variant?.storage || 'Standard'}
                            </Text>
                        )}
                        {order?.storeId && (
                            <Text style={styles.variantText}>Store ID: {order.storeId}</Text>
                        )}
                        <Text style={styles.priceText}>
                            ₹ {orderType === 'laptop' ? (order?.pricing?.finalPrice ? order?.pricing?.finalPrice : 'Pending admin analysis') : order?.pricing?.finalPrice}
                        </Text>
                    </View>
                </View>
            </Card.Content>
        </Card>
    );

    // In renderDeviceImages, use laptop order deviceImages if orderType === 'laptop'
    const renderDeviceImages = () => {
        const images = orderType === 'laptop' ? order?.deviceImages || [] : order?.deviceImages || [];
        if (!images || images.length === 0) return null;

        const imageLabels = [
            'Front View',
            'Back View',
            'Top View',
            'Bottom View',
            'Left Side',
            'Right Side'
        ];

        const formattedImages = images.map(img => ({
            uri: typeof img === 'string' ? img : img?.path
        })).filter(img => img.uri);

        return (
            <Card style={styles.card}>
                <Card.Content>
                    <View style={styles.sectionHeader}>
                        <Icon name="camera" size={20} color={theme.colors.primary} />
                        <Text style={styles.sectionTitle}>Device Photos</Text>
                    </View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.imagesScrollView}
                    >
                        {images.map((img, index) => {
                            const uri = typeof img === 'string' ? img : img?.path;
                            return uri ? (
                                <TouchableOpacity 
                                    key={index} 
                                    style={styles.deviceImageContainer}
                                    onPress={() => handleImagePress(index)}
                                >
                                    <FastImage
                                        source={{ uri, priority: FastImage.priority.normal, cache: FastImage.cacheControl.immutable }}
                                        style={styles.devicePhoto}
                                        resizeMode={FastImage.resizeMode.cover}
                                    />
                                    <Text style={styles.deviceImageLabel}>
                                        {imageLabels[index] || `View ${index + 1}`}
                                    </Text>
                                </TouchableOpacity>
                            ) : (
                                <View key={index} style={styles.deviceImageContainer}>
                                    <View style={[styles.devicePhoto, { justifyContent: 'center', alignItems: 'center' }]}>
                                        <Icon name="laptop" size={48} color={theme.colors.primary} />
                                    </View>
                                    <Text style={styles.deviceImageLabel}>
                                        {imageLabels[index] || `View ${index + 1}`}
                                    </Text>
                                </View>
                            );
                        })}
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
                </Card.Content>
            </Card>
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <StatusBar backgroundColor={theme.colors.surface} barStyle="dark-content" />
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Loading order details...</Text>
            </View>
        );
    }

    const trackerSteps = getTrackerSteps();
    const currentStatusIndex = getCurrentStatusIndex(order?.status);
    const isOrderCancellable = ['Pending', 'Confirmed'].includes(order?.status);
    const isOrderDelivered = order?.status?.toLowerCase() === 'delivered';
    const isOrderCancelled = order?.status?.toLowerCase() === 'cancelled';
    const isOrderRejected = order?.status?.toLowerCase() === 'rejected_by_user';
    const estimatedDeliveryDate = new Date();
    estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 3);

    return (
        <CView style={styles.container}>
            <StatusBar backgroundColor={theme.colors.surface} barStyle="dark-content" />

            <DetailHeader 
                title="Order Details"
                onBackPress={() => navigation.goBack()}
                rightButtons={[
                    { icon: 'help-circle-outline', onPress: handleContactSupport }
                ]}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Order ID Banner */}
                <View style={styles.orderBanner}>
                    <View style={styles.bannerMain}>
                        <View style={styles.idSection}>
                            <Text style={styles.orderIdLabel}>ORDER NUMBER</Text>
                            <Text style={styles.orderIdValue}>#{order?.orderId}</Text>
                        </View>
                        <View style={[styles.statusBadgeContainer, getStatusContainerStyle(order?.status)]}>
                            <Icon name={getStatusIcon(order?.status)} size={14} color="#FFF" />
                            <Text style={styles.statusBadgeText}>
                                {getStatusLabelText(order?.status)}
                            </Text>
                        </View>
                    </View>
                    <Text style={styles.dateText}>
                        Placed on {formatOrderDate(order?.createdAt)}
                    </Text>
                </View>

                {/* Order Status Tracker - Only show if not cancelled */}
                {!isOrderCancelled && !isOrderDelivered && (
                    <Card style={styles.card}>
                        <Card.Content>
                            <View style={styles.statusHeader}>
                                <Text style={styles.statusTitle}>Order Status</Text>
                                {currentStatusIndex >= 2 && (
                                    <Text style={styles.estimatedDelivery}>
                                        Expected by {estimatedDeliveryDate.toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric'
                                        })}
                                    </Text>
                                )}
                            </View>

                            <ProgressBar
                                progress={getProgressValue(order?.status)}
                                color={theme.colors.primary}
                                style={styles.progressBar}
                            />

                            <View style={styles.statusSteps}>
                                {trackerSteps.map((step, index) => {
                                    const isActive = index <= currentStatusIndex;
                                    const isLastItem = index === trackerSteps.length - 1;
                                    const isCurrent = index === currentStatusIndex;

                                    return (
                                        <View
                                            key={step.key}
                                            style={[
                                                styles.statusStep,
                                                isLastItem && styles.statusStepLast
                                            ]}
                                        >
                                            <View style={[
                                                styles.statusDot,
                                                isActive && styles.statusDotActive,
                                                isCurrent && styles.statusDotCurrent
                                            ]}>
                                                {isActive && !isCurrent && (
                                                    <Icon name="check" size={12} color="#fff" />
                                                )}
                                            </View>
                                            <Text style={[
                                                styles.statusStepText,
                                                isActive && styles.statusStepTextActive,
                                                isCurrent && styles.statusStepTextCurrent
                                            ]}>
                                                {step.label}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>
                        </Card.Content>
                    </Card>
                )}

                {/* Product Details Card */}
                {renderProductDetails()}

                {/* Device Images */}
                {renderDeviceImages()}

                {/* Defect Details */}
                {renderDefectDetails()}

                {/* Laptop Order Questions & Answers */}
                {orderType === 'laptop' && order?.questions && order.questions.length > 0 && (
                    <Card style={styles.card}>
                        <Card.Content>
                            <View style={styles.sectionHeader}>
                                <Icon name="help-circle" size={20} color={theme.colors.primary} />
                                <Text style={styles.sectionTitle}>Order Questions & Answers</Text>
                            </View>
                            {order.questions.map((q, idx) => (
                                <View key={q.id || idx} style={{ marginBottom: 8 }}>
                                    <Text style={{ fontWeight: 'bold', color: theme.colors.text.primary }}>{formatQuestionLabel(q.id, q.question)}</Text>
                                    <Text style={{ color: theme.colors.text.secondary }}>{formatAnswerValue(q.answer)}</Text>
                                </View>
                            ))}
                        </Card.Content>
                    </Card>
                )}

                {/* Store Information */}
                <Card style={styles.card}>
                    <Card.Content>
                        <View style={styles.sectionHeader}>
                            <Icon name="store-outline" size={20} color={theme.colors.primary} />
                            <Text style={styles.sectionTitle}>Sold By</Text>
                        </View>
                        <View style={styles.storeContent}>
                            <View style={styles.storeIconContainer}>
                                <Icon name="store" size={24} color={theme.colors.primary} />
                            </View>
                            <View style={styles.storeDetails}>
                                <Text style={styles.storeName}>Official Store</Text>
                                <Text style={styles.storeId}>Store ID: {order?.storeId}</Text>
                            </View>
                            <TouchableOpacity onPress={handleContactSupport} style={styles.contactSellerButton}>
                                <Text style={styles.contactSellerText}>Contact</Text>
                            </TouchableOpacity>
                        </View>
                    </Card.Content>
                </Card>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                    {/* Invoice Button - Only show after order is delivered */}
                    {(order?.status?.toLowerCase() === 'delivered') && (
                        <Button
                            mode="contained"
                            icon="file-document-outline"
                            style={styles.downloadButton}
                            loading={downloading}
                            onPress={() => handleDownloadInvoice(order?.id)}
                        >
                            Download Invoice
                        </Button>
                    )}

                    {/* Confirm/Reject Order Buttons - Only show if order can be confirmed/rejected */}
                    {canConfirmOrReject() && (
                        <View style={styles.actionButtonContainer}>
                            <Text style={{ 
                                fontSize: 16, 
                                fontWeight: '600', 
                                color: theme.colors.textPrimary, 
                                marginBottom: 12,
                                textAlign: 'center'
                            }}>
                                Final Decision Required
                            </Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                                <Button
                                    mode="contained"
                                    icon="check-circle"
                                    style={[styles.confirmButton, { flex: 1 }]}
                                    labelStyle={{ 
                                        fontSize: 14, 
                                        fontWeight: '600',
                                        color: '#fff'
                                    }}
                                    onPress={handleConfirmOrder}
                                    loading={actionLoading}
                                    disabled={actionLoading}
                                >
                                    Accept Offer
                                </Button>
                                <Button
                                    mode="outlined"
                                    icon="close-circle"
                                    style={[styles.rejectButton, { flex: 1 }]}
                                    labelStyle={{ 
                                        fontSize: 14, 
                                        fontWeight: '600',
                                        color: theme.colors.error
                                    }}
                                    onPress={handleRejectOrder}
                                    loading={actionLoading}
                                    disabled={actionLoading}
                                >
                                    Decline Offer
                                </Button>
                            </View>
                            <Text style={{ 
                                fontSize: 12, 
                                color: theme.colors.textSecondary, 
                                marginTop: 8,
                                textAlign: 'center',
                                fontStyle: 'italic'
                            }}>
                                Please make your decision within 24 hours
                            </Text>
                        </View>
                    )}
                </View>

                {/* Cancel Confirmation Modal */}
                {showConfirmCancel && (
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Icon name="alert-circle-outline" size={32} color={theme.colors.error} />
                            <Text style={styles.modalTitle}>Cancel Order?</Text>
                            <Text style={styles.modalText}>
                                Are you sure you want to cancel this order? This action cannot be undone.
                            </Text>
                            <View style={styles.modalButtons}>
                                <TouchableOpacity
                                    style={styles.modalCancelButton}
                                    onPress={() => setShowConfirmCancel(false)}
                                >
                                    <Text style={styles.modalCancelText}>NO, KEEP ORDER</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.modalConfirmButton}
                                // onPress={handleCancelOrder}
                                >
                                    <Text style={styles.modalConfirmText}>YES, CANCEL</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
            </ScrollView>
        </CView>
    );
};

function formatQuestionLabel(id, fallback) {
    // Map known question IDs to readable labels
    const map = {
        original_box: 'Original Box & Accessories',
        purchase_invoice: 'Purchase Invoice/Receipt',
        warranty_status: 'Under Warranty',
        usage_frequency: 'Usage Frequency',
        environment: 'Usage Environment',
        upgrades: 'Hardware Upgrades',
        accidents: 'Dropped or Damaged',
        liquid_damage: 'Liquid/Moisture Exposure',
        repair_history: 'Repair History',
        selling_reason: 'Reason for Selling',
    };
    return map[id] || fallback || id;
}

function formatAnswerValue(val) {
    if (typeof val === 'boolean') return val ? 'Yes' : 'No';
    if (typeof val === 'string') {
        // Capitalize first letter
        return val.charAt(0).toUpperCase() + val.slice(1).replace('_', ' ');
    }
    return String(val);
}

export default OrderDetails;
