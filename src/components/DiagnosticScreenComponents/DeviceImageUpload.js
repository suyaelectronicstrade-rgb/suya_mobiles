import React from 'react';
import { View, TouchableOpacity, Platform, Alert, ActionSheetIOS } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import theme from '../../helpers/theme';
import { request as requestPermission, PERMISSIONS, RESULTS, check } from 'react-native-permissions';
import { Linking } from 'react-native';
import { styles } from '../../styles/DiagnosticScreen.styles';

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

const DeviceImageUpload = ({ selections, handleSelectionChange }) => {
  const REQUIRED_ANGLES = [
    'Front View',
    'Back View',
    'Top View',
    'Bottom View',
    'Left Side',
    'Right Side'
  ];

  const showImagePickerOptions = (index) => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Take Photo', 'Choose from Gallery'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) handleImagePick(index);
          else if (buttonIndex === 2) handleImagePickFromGallery(index);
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
        includeExtra: true
      };

      const result = await launchCamera(options);
      if (result.didCancel || !result.assets?.[0]) return;

      const asset = result.assets[0];
      const images = [...(selections.deviceImages || [])];
      images[index] = {
        path: asset.uri,
        type: asset.type || 'image/jpeg',
        fileName: asset.fileName || `device_photo_${index}.jpg`,
      };
      handleSelectionChange('deviceImages', 'deviceImages', images);
    } catch (error) {
      console.log('Camera error:', error);
    }
  };

  const handleImagePickFromGallery = async (index) => {
    try {
      const options = {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1000,
        maxHeight: 1000,
        includeExtra: true
      };

      const result = await launchImageLibrary(options);
      if (result.didCancel || !result.assets?.[0]) return;

      const asset = result.assets[0];
      const images = [...(selections.deviceImages || [])];
      images[index] = {
        path: asset.uri,
        type: asset.type || 'image/jpeg',
        fileName: asset.fileName || `device_photo_${index}.jpg`,
      };
      handleSelectionChange('deviceImages', 'deviceImages', images);
    } catch (error) {
      console.log('Gallery error:', error);
    }
  };

  const removeImage = (index) => {
    const images = [...(selections.deviceImages || [])];
    images[index] = null;
    handleSelectionChange('deviceImages', 'deviceImages', images);
  };

  return (
    <View style={styles.sectionContainer}>
      <Text variant="headlineSmall" style={styles.sectionTitle}>Device Photos</Text>
      <Text variant="bodyMedium" style={styles.sectionDescription}>
        Take clear photos of your device from all angles for an accurate assessment.
      </Text>

      <View style={styles.imageUploadGrid}>
        {REQUIRED_ANGLES.map((angle, index) => (
          <View key={index} style={styles.imageUploadCard}>
            <Text style={styles.imageAngleLabel}>{angle}</Text>
            {selections.deviceImages?.[index] ? (
              <View style={styles.uploadImageWrapper}>
                <FastImage
                  source={{
                    uri: selections.deviceImages[index].path,
                    priority: FastImage.priority.normal,
                    cache: FastImage.cacheControl.immutable
                  }}
                  style={styles.uploadedImage}
                  resizeMode={FastImage.resizeMode.stretch}
                />
                <TouchableOpacity
                  style={styles.imageRemoveBadge}
                  onPress={() => removeImage(index)}
                >
                  <Icon name="close" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.imageUploadPlaceholder}
                onPress={() => showImagePickerOptions(index)}
              >
                <Icon name="camera-plus" size={28} color={theme.colors.primary} />
                <Text style={styles.uploadPlaceholderText}>Add Photo</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>
    </View>
  );
};

export default DeviceImageUpload;
