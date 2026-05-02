import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity,  ScrollView, TextInput, Alert, ActivityIndicator, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from '@d11/react-native-fast-image';
import { styles } from '../styles/AddProductScreen.styles';
import theme from '../../../helpers/theme';
import * as ImagePicker from 'react-native-image-picker';
import { updateBrand, deleteBrand, getBrands, addBrand, uploadImageAndGetUrl } from '../../../../api/productApi';
import CView from '../../../components/common/CView';

const BrandList = ({ brands, onBrandsChange }) => {

    const [showAll, setShowAll] = useState(false);
    const [editingBrand, setEditingBrand] = useState(null);
    const [editingName, setEditingName] = useState('');
    const [imageModalVisible, setImageModalVisible] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [loadingAction, setLoadingAction] = useState(false);
    const [newBrandName, setNewBrandName] = useState('');
    const [newBrandImage, setNewBrandImage] = useState(null);
    const scrollViewRef = useRef(null);
    const displayBrands = showAll ? brands : brands.slice(0, 5);

    useEffect(() => {
        if (scrollViewRef.current) {
            scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: true });
        }
    }, [showAll]);

    const handleEditBrand = (brand) => {
        setEditingBrand(String(brand.id));
        setEditingName(brand.name);
    };

    const handleSaveEdit = async (brand) => {
        setLoadingAction(true);
        try {
            await updateBrand(String(brand.id), { name: editingName });
            const updatedBrands = await getBrands();
            onBrandsChange(updatedBrands);
            setEditingBrand(null);
            setEditingName('');
        } catch (e) {
            Alert.alert('Error', 'Failed to update brand');
        } finally {
            setLoadingAction(false);
        }
    };

    const handleDeleteBrand = async (brandId) => {
        Alert.alert('Delete Brand', 'Are you sure you want to delete this brand?', [
            { text: 'Cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    setLoadingAction(true);
                    try {
                        await deleteBrand(String(brandId));
                        const updatedBrands = await getBrands();
                        onBrandsChange(updatedBrands);
                    } catch (e) {
                        Alert.alert('Error', 'Failed to delete brand');
                    } finally {
                        setLoadingAction(false);
                    }
                }
            }
        ]);
    };

    const handleEditBrandImage = (brand) => {
        setSelectedBrand(brand);
        setImageModalVisible(true);
    };

    const handlePickImage = () => {
        const options = {
            mediaType: 'photo',
            quality: 0.8,
            maxWidth: 1000,
            maxHeight: 1000,
            includeBase64: false,
        };
        ImagePicker.launchImageLibrary(options, async (response) => {
            if (response.didCancel || !response.assets) {
                setImageModalVisible(false);
                return;
            }

            if (response.errorCode) {
                setImageModalVisible(false);
                Alert.alert('Error', 'Failed to pick image: ' + response.errorMessage);
                return;
            }

            if (response.assets && response.assets.length > 0) {
                try {
                    setLoadingAction(true);
                    const asset = response.assets[0];
                    // Use uploadImageAndGetUrl instead of updateBrandImage
                    const downloadUrl = await uploadImageAndGetUrl(
                        asset.uri,
                        'brands',
                        String(selectedBrand.id)
                    );
                    
                    // Update brand with the new image URL
                    await updateBrand(String(selectedBrand.id), { image: downloadUrl });
                    const updatedBrands = await getBrands();
                    onBrandsChange(updatedBrands);
                    Alert.alert('Success', 'Brand image updated!');
                } catch (error) {
                    console.error('Upload error:', error);
                    Alert.alert('Upload Failed', 'Failed to upload brand image. Please try again.');
                } finally {
                    setLoadingAction(false);
                    setImageModalVisible(false);
                }
            }
        });
    };

    const handlePickNewBrandImage = () => {
        const options = {
            mediaType: 'photo',
            quality: 0.8,
            maxWidth: 1000,
            maxHeight: 1000,
            includeBase64: false,
        };
        ImagePicker.launchImageLibrary(options, (response) => {
            if (response.didCancel || !response.assets) {
                return;
            }
            if (response.errorCode) {
                Alert.alert('Error', 'Failed to pick image: ' + response.errorMessage);
                return;
            }
            if (response.assets && response.assets.length > 0) {
                setNewBrandImage(response.assets[0]);
            }
        });
    };

    const handleAddBrand = async () => {
        if (!newBrandName.trim()) return;
        setLoadingAction(true);
        try {
            // 1. Add brand without image first
            const brandId = await addBrand({ name: newBrandName.trim() });
            // 2. If image is picked, upload and update brand
            if (newBrandImage && newBrandImage.uri) {
                try {
                    const downloadUrl = await uploadImageAndGetUrl(
                        newBrandImage.uri,
                        'brands',
                        String(brandId)
                    );
                    await updateBrand(String(brandId), { image: downloadUrl });
                } catch (imgErr) {
                    Alert.alert('Image Upload Failed', 'Brand added, but image upload failed.');
                }
            }
            const updatedBrands = await getBrands();
            onBrandsChange(updatedBrands);
            setNewBrandName('');
            setNewBrandImage(null);
            Alert.alert('Success', 'Brand added successfully');
        } catch (e) {
            Alert.alert('Error', 'Failed to add brand');
        } finally {
            setLoadingAction(false);
        }
    };

    const renderBrandItem = (item) => {
        let imageSource = null;
        if (item.image && (item.image.startsWith('http') || item.image.startsWith('file'))) {
            imageSource = { uri: item.image };
        }
        return (
            <CView style={styles.brandItem} key={item.id.toString()}>
                <TouchableOpacity onPress={() => handleEditBrandImage(item)} style={styles.brandLogoWrapper}>
                    <FastImage
                        source={imageSource}
                        style={styles.brandLogoLarge}
                        priority={FastImage.priority.high}
                        cache={FastImage.cacheControl.immutable}
                        resizeMode="cover"
                    />
                    <View style={styles.editImageOverlay}>
                        <Icon name="camera" size={24} color={'#fff'} />
                    </View>
                </TouchableOpacity>
                {editingBrand === String(item.id) ? (
                    <View style={{ width: '100%' }}>
                        <TextInput
                            style={[styles.brandName, { borderWidth: 1, borderColor: theme.colors.primary, borderRadius: 6, paddingHorizontal: 6 }]}
                            value={editingName}
                            onChangeText={setEditingName}
                            onBlur={() => handleSaveEdit(item)}
                            autoFocus
                            editable={!loadingAction}
                        />
                        {loadingAction && (
                            <View style={styles.inlineLoader}>
                                <ActivityIndicator size="small" color={theme.colors.primary} />
                            </View>
                        )}
                    </View>
                ) : (
                    <Text style={styles.brandName} numberOfLines={1}>{item.name}</Text>
                )}
                <View style={styles.brandActions}>
                    <TouchableOpacity onPress={() => handleEditBrand(item)} disabled={loadingAction}>
                        <Icon name="pencil" size={24} color={theme.colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteBrand(item.id)} disabled={loadingAction}>
                        <Icon name="delete" size={24} color={theme.colors.error} />
                    </TouchableOpacity>
                </View>
            </CView>
        );
    };

    return (
        <View style={styles.brandSection}>
            <View style={styles.addSection}>
                <TextInput
                    style={[styles.addInput, { backgroundColor: theme.colors.background, color: '#000' }]}
                    value={newBrandName}
                    onChangeText={setNewBrandName}
                    placeholder="Add new brand"
                    placeholderTextColor={theme.colors.placeholder}
                />
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
                    onPress={handleAddBrand}
                    disabled={loadingAction}
                >
                    <Text style={[styles.addButtonText, { color: theme.colors.background }]}>Add</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: newBrandImage ? theme.colors.success : theme.colors.secondary, marginLeft: 8 }]}
                    onPress={handlePickNewBrandImage}
                    disabled={loadingAction}
                >
                    <Icon name="camera" size={20} color={'#fff'} />
                </TouchableOpacity>
            </View>
            {newBrandImage && (
                <View style={{ alignItems: 'center', marginBottom: 8 }}>
                    <Text style={{ color: theme.colors.text, fontSize: 12 }}>Image selected</Text>
                </View>
            )}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Brands ({brands.length})</Text>
                {brands.length > 5 && (
                    <TouchableOpacity onPress={() => setShowAll(!showAll)} disabled={loadingAction}>
                        <Text style={styles.viewAllButton}>
                            {showAll ? 'Show Less' : 'View More'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
            <ScrollView
                ref={scrollViewRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.brandListContainer}
            >
                {displayBrands.map((item) => renderBrandItem(item))}
            </ScrollView>
            <Modal
                visible={imageModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => !loadingAction && setImageModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Edit Brand Image</Text>
                        {loadingAction ? (
                            <View style={styles.modalLoaderBlock}>
                                <ActivityIndicator size="large" color={theme.colors.primary} />
                                <Text style={{ color: theme.colors.text, marginTop: 12 }}>Uploading...</Text>
                            </View>
                        ) : (
                            <>
                                <TouchableOpacity
                                    style={styles.modalButton}
                                    onPress={handlePickImage}
                                >
                                    <Text style={styles.modalButtonText}>Pick FastImage from Gallery</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.modalButton}
                                    onPress={() => setImageModalVisible(false)}
                                >
                                    <Text style={styles.modalButtonText}>Cancel</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
};

export default BrandList;
