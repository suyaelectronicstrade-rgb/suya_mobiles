import { useNavigation } from '@react-navigation/native';
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Alert, ToastAndroid } from 'react-native';
import auth from '@react-native-firebase/auth';
import FastImage from '@d11/react-native-fast-image';
import { useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { subscribeToCart, updateCartQuantity, removeFromCart } from '../../../api/productApi';
import theme from '../../helpers/theme';
import CView from '../../components/common/CView';
import { styles } from './CartScreen.styles';
import { setOrderDetails } from '../../redux/authSlice';

export default function CartScreen({ }) {

    const navigation = useNavigation();
    const [cartItems, setCartItems] = useState([]);
    const [selectedItems, setSelectedItems] = useState({});
    const [loading, setLoading] = useState(true);
    const [coupon, setCoupon] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState('');
    const user = auth().currentUser;
    const dispatch = useDispatch();

    useEffect(() => {
        let unsubscribe = () => { };

        if (user) {
            unsubscribe = subscribeToCart(
                user.uid,
                (items) => {
                    setCartItems(items);

                    // Initialize selected items
                    const initialSelected = {};
                    items.forEach(item => {
                        initialSelected[item.cartItemId] = true; // Default all to selected
                    });
                    setSelectedItems(initialSelected);

                    setLoading(false);
                },
                (error) => {
                    Alert.alert('Error', error.message);
                    setLoading(false);
                }
            );
        } else {
            setLoading(false);
        }

        return () => unsubscribe();
    }, [user]);

    const updateQuantity = async (cartItemId, delta) => {
        if (!user) return;

        const item = cartItems.find(item => item.cartItemId === cartItemId);
        if (item) {
            try {
                await updateCartQuantity(user.uid, cartItemId, item.quantity + delta);
            } catch (error) {
                Alert.alert('Error', error.message);
            }
        }
    };

    const removeItem = async (cartItemId) => {
        if (!user) return;

        try {
            await removeFromCart(user.uid, cartItemId);
            // Remove from selected items
            const updatedSelectedItems = { ...selectedItems };
            delete updatedSelectedItems[cartItemId];
            setSelectedItems(updatedSelectedItems);
        } catch (error) {
            Alert.alert('Error', error.message);
        }
    };

    const toggleItemSelection = (cartItemId) => {
        setSelectedItems(prev => ({
            ...prev,
            [cartItemId]: !prev[cartItemId]
        }));
    };

    // Get only selected items
    const getSelectedItems = () => {
        return cartItems.filter(item => selectedItems[item.cartItemId]);
    };

    // Calculate totals for selected items only
    const selectedCartItems = getSelectedItems();
    const subtotal = selectedCartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = selectedCartItems.length > 0 ? 49 : 0;
    const discount = appliedCoupon && selectedCartItems.length > 0 ? 200 : 0;
    const total = subtotal + shipping - discount;
    const itemCount = selectedCartItems.reduce((sum, item) => sum + item.quantity, 0);

    const proceedToCheckout = () => {
        if (selectedCartItems.length === 0) {
            ToastAndroid.show(`Please select any item to proceed`, ToastAndroid.SHORT);
            return;
        }

        // Serialize items by removing non-serializable fields
        const serializedItems = selectedCartItems.map(item => ({
            cartItemId: item.cartItemId,
            brandName: item.brandName,
            modelName: item.modelName,
            price: item.price,
            quantity: item.quantity,
            imageUrl: item.imageUrl,
            variant: item.variant,
            productId: item.productId,
            stock: item.inStock,
        }));

        dispatch(setOrderDetails({
            items: serializedItems,
            subtotal,
            shipping,
            discount,
            total,
            couponCode: appliedCoupon
        }));

        navigation.navigate('AddressScreen');
    };

    const renderEmptyCart = () => (
        <View style={styles.emptyCartContainer}>
            <Icon
                name="cart-outline"
                size={80}
                color={theme.colors.placeholder}
                style={styles.emptyCartIcon}
            />
            <Text style={styles.emptyCartTitle}>Your Cart is Empty</Text>
            <Text style={styles.emptyCartText}>
                Looks like you haven't added anything to your cart yet. Browse our collection and find something you'll love!
            </Text>
            <TouchableOpacity
                style={[styles.continueShoppingBtn, { backgroundColor: theme.colors.primary }]}
                onPress={() => navigation.navigate('SearchScreen')}
            >
                <Text style={styles.continueShoppingText}>Start Shopping</Text>
            </TouchableOpacity>
        </View>
    );

    const renderHeader = () => (
        <>
            {cartItems.length > 0 && (
                <View style={{ paddingHorizontal: 10, marginBottom: 10 }}>
                    <Text style={styles.sectionHeader}>
                        Shopping Cart ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
                    </Text>
                    <View style={styles.selectionInfo}>
                        <Text style={{ color: theme.colors.textSecondary }}>
                            Select items you wish to purchase ({selectedCartItems.length} selected)
                        </Text>
                    </View>
                </View>
            )}
        </>
    );

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <CView style={styles.container}>
            <FlatList
                data={cartItems}
                keyExtractor={item => item.cartItemId}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={renderHeader}
                renderItem={({ item }) => (
                    <View style={[styles.cartItem, selectedItems[item.cartItemId] && styles.selectedCartItem]}>
                        <TouchableOpacity
                            style={styles.checkbox}
                            onPress={() => toggleItemSelection(item.cartItemId)}
                        >
                            {selectedItems[item.cartItemId] ? (
                                <Icon name="checkbox-marked" size={24} color={theme.colors.primary} />
                            ) : (
                                <Icon name="checkbox-blank-outline" size={24} color={theme.colors.textSecondary} />
                            )}
                        </TouchableOpacity>

                        <FastImage source={{ uri: item.imageUrl , priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable}} style={styles.cartImage} />
                        <View style={styles.itemDetails}>
                            <Text style={styles.cartName} numberOfLines={2}>
                                {item.brandName} {item.modelName}
                            </Text>
                            <Text style={styles.cartPrice}>₹{item.price.toLocaleString()}</Text>
                            <Text style={styles.variantText}>
                                {item.variant.ram} • {item.variant.storage} • {item.variant.condition}
                                {item.variant.color ? ` • ${item.variant.color}` : ''}
                            </Text>

                            {item.stock ? (
                                <Text style={{ color: theme.colors.success, fontSize: 12, marginTop: 2 }}>
                                    In Stock
                                </Text>
                            ) : (
                                <Text style={{ color: theme.colors.error, fontSize: 12, marginTop: 2 }}>
                                    Out of Stock
                                </Text>
                            )}

                            <View style={styles.qtyRow}>
                                <TouchableOpacity
                                    style={styles.qtyButton}
                                    onPress={() => updateQuantity(item.cartItemId, -1)}
                                    disabled={item.quantity <= 1}
                                >
                                    <Icon name="minus" size={16} color={item.quantity <= 1 ? theme.colors.placeholder : theme.colors.text} />
                                </TouchableOpacity>
                                <Text style={styles.qtyText}>{item.quantity}</Text>
                                <TouchableOpacity
                                    style={styles.qtyButton}
                                    onPress={() => updateQuantity(item.cartItemId, 1)}
                                >
                                    <Icon name="plus" size={16} color={theme.colors.text} />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={{ marginLeft: 15 }}
                                    onPress={() => removeItem(item.cartItemId)}
                                >
                                    <Text style={styles.removeText}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
                ListEmptyComponent={renderEmptyCart}
            />

            {cartItems.length > 0 && (
                <>
                    <View style={styles.couponRow}>
                        <TextInput
                            placeholder="Enter promo code"
                            value={coupon}
                            onChangeText={setCoupon}
                            style={styles.couponInput}
                            placeholderTextColor={theme.colors.placeholder}
                        />
                        <TouchableOpacity
                            style={[styles.couponBtn, { borderColor: theme.colors.primary }]}
                            onPress={() => {
                                if (coupon.trim()) {
                                    setAppliedCoupon(coupon);
                                    Alert.alert('Coupon applied', `Discount of ₹200 applied`);
                                }
                            }}
                        >
                            <Text style={[styles.couponBtnText, { color: theme.colors.primary }]}>Apply</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.summaryBox}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal ({itemCount} selected {itemCount === 1 ? 'item' : 'items'})</Text>
                            <Text style={styles.summaryValue}>₹{subtotal.toLocaleString()}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Shipping</Text>
                            <Text style={styles.summaryValue}>{shipping === 0 ? 'Free' : `₹${shipping}`}</Text>
                        </View>
                        {discount > 0 && (
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>Discount</Text>
                                <Text style={[styles.summaryValue, { color: theme.colors.success }]}>-₹{discount}</Text>
                            </View>
                        )}
                        <View style={styles.divider} />
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryTotal}>Order Total</Text>
                            <Text style={styles.summaryTotal}>₹{total.toLocaleString()}</Text>
                        </View>
                        <TouchableOpacity
                            style={[styles.checkoutBtn, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]}
                            onPress={proceedToCheckout}
                        >
                            <Text style={styles.checkoutBtnText}>Proceed to Buy</Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </CView>
    );
}