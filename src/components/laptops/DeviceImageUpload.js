import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Linking, Platform, Alert, ActionSheetIOS } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import theme from '../../helpers/theme';
import { request as requestPermission, PERMISSIONS, RESULTS, check } from 'react-native-permissions';
import { 
    responsiveWidth, 
    responsiveHeight, 
    responsivePadding, 
    responsiveMargin, 
    responsiveRadius 
} from '../../helpers/responsiveStyles';

const REQUIRED_ANGLES = [
    'Front View',
    'Back View',
    'Top View',
    'Bottom View',
    'Left Side',
    'Right Side'
];

const checkCameraPermission = async () => {
    const cameraPerm = Platform.select({
        ios: PERMISSIONS.IOS.CAMERA,
        android: PERMISSIONS.ANDROID.CAMERA,
    });
    const status = await check(cameraPerm);
    if (status === RESULTS.GRANTED) return true;
    const result = await requestPermission(cameraPerm);
    if (result === RESULTS.GRANTED) return true;
    if (result === RESULTS.BLOCKED) {
        Alert.alert(
            'Camera Permission Required',
            'Please enable camera permission in settings to use this feature.',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ]
        );
    }
    return false;
};

const DeviceImageUpload = ({ images = [], onImagesChange }) => {
    const showImagePickerOptions = (index) => {
        if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                {
                    options: ['Cancel', 'Take Photo', 'Choose from Gallery'],
                    cancelButtonIndex: 0,
                },
                (buttonIndex) => {
                    if (buttonIndex === 1) {
                        handleImagePick(index);
                    } else if (buttonIndex === 2) {
                        handleImagePickFromGallery(index);
                    }
                }
            );
        } else {
            Alert.alert(
                'Select Image',
                'Choose how you want to add an image',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Take Photo', onPress: () => handleImagePick(index) },
                    { text: 'Choose from Gallery', onPress: () => handleImagePickFromGallery(index) },
                ]
            );
        }
    };

    const handleImagePick = async (index) => {
        try {
            const hasPermission = await checkCameraPermission();
            if (!hasPermission) return;

            const options = {
                mediaType: 'photo',
                quality: 0.8,
                maxWidth: 1000,
                maxHeight: 1000,
                saveToPhotos: true,
                includeBase64: false,
                includeExtra: true,
                ...(Platform.OS === 'android' && {
                    android: {
                        useCustomCamera: false,
                        cameraType: 'back',
                        videoQuality: 'low',
                        orientation: 'portrait',
                        showCropGuidelines: false,
                        hideBottomControls: false,
                        useFrontCamera: false,
                    }
                })
            };

            const result = await launchCamera(options);

            if (!result || result.errorCode) {
                console.log('Camera error:', result?.errorCode, result?.errorMessage);
                Alert.alert(
                    'Camera Issue',
                    'Camera is not working properly. Would you like to select from gallery instead?',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { 
                            text: 'Select from Gallery', 
                            onPress: () => handleImagePickFromGallery(index) 
                        }
                    ]
                );
                return;
            }

            if (result.didCancel || !result.assets?.[0]) return;

            const asset = result.assets[0];
            if (!asset.uri) return;

            const newImages = [...images];
            newImages[index] = {
                path: asset.uri,
                type: asset.type || 'image/jpeg',
                fileName: asset.fileName || `device_photo_${index}.jpg`,
            };
            onImagesChange(newImages);
        } catch (error) {
            console.log('Image picker error:', error);
            Alert.alert(
                'Camera Error',
                'Camera crashed. Would you like to select from gallery instead?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { 
                        text: 'Select from Gallery', 
                        onPress: () => handleImagePickFromGallery(index) 
                    }
                ]
            );
        }
    };

    const handleImagePickFromGallery = async (index) => {
        try {
            const options = {
                mediaType: 'photo',
                quality: 0.8,
                maxWidth: 1000,
                maxHeight: 1000,
                includeBase64: false,
                includeExtra: true,
                ...(Platform.OS === 'android' && {
                    android: {
                        useCustomCamera: false,
                        selectionLimit: 1,
                    }
                })
            };

            const result = await launchImageLibrary(options);

            if (result.didCancel || !result.assets?.[0]) return;

            const asset = result.assets[0];
            if (!asset.uri) return;

            const newImages = [...images];
            newImages[index] = {
                path: asset.uri,
                type: asset.type || 'image/jpeg',
                fileName: asset.fileName || `device_photo_${index}.jpg`,
            };
            onImagesChange(newImages);
        } catch (error) {
            console.log('Gallery picker error:', error);
            Alert.alert(
                'Error',
                'Failed to select image from gallery. Please try again.',
                [{ text: 'OK' }]
            );
        }
    };

    const removeImage = (index) => {
        const newImages = [...images];
        newImages[index] = null;
        onImagesChange(newImages);
    };

    return (
        <View style={styles.container}>
            <View style={styles.imageGrid}>
                {REQUIRED_ANGLES.map((angle, index) => (
                    <View key={index} style={styles.imageContainer}>
                        <Text style={styles.angleLabel}>{angle}</Text>
                        {images?.[index] ? (
                            <View style={styles.imageWrapper}>
                                <FastImage
                                    source={{ 
                                        uri: images[index].path, 
                                        priority: FastImage.priority.normal, 
                                        cache: FastImage.cacheControl.immutable 
                                    }}
                                    style={styles.image}
                                    resizeMode={FastImage.resizeMode.cover}
                                />
                                <TouchableOpacity
                                    style={styles.removeButton}
                                    onPress={() => removeImage(index)}
                                >
                                    <Icon name="close" size={16} color="#FFFFFF" />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity
                                style={styles.uploadButton}
                                onPress={() => showImagePickerOptions(index)}
                            >
                                <Icon name="camera-plus" size={28} color={theme.colors.primary} />
                                <Text style={styles.uploadText}>Add Photo</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: responsivePadding(16),
    },
    imageGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    imageContainer: {
        width: (responsiveWidth(390) - responsivePadding(48)) / 2,
        marginBottom: responsiveMargin(16),
    },
    angleLabel: {
        fontSize: responsiveWidth(12),
        marginBottom: responsiveMargin(6),
        color: '#444',
        fontWeight: '600',
        textAlign: 'center',
    },
    imageWrapper: {
        position: 'relative',
        borderRadius: responsiveRadius(12),
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    image: {
        width: '100%',
        height: responsiveHeight(120),
    },
    removeButton: {
        position: 'absolute',
        top: 6,
        right: 6,
        backgroundColor: 'rgba(0,0,0,0.5)',
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    uploadButton: {
        width: '100%',
        height: responsiveHeight(120),
        borderWidth: 1.5,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
        borderRadius: responsiveRadius(12),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FBFBFB',
    },
    uploadText: {
        marginTop: responsiveMargin(6),
        color: theme.colors.primary,
        fontSize: responsiveWidth(12),
        fontWeight: '600',
    },
});

export default DeviceImageUpload;