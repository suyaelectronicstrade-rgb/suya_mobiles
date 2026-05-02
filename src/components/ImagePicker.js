import React from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, Platform, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { launchImageLibrary } from 'react-native-image-picker';
import FastImage from '@d11/react-native-fast-image';
import { responsiveWidth, responsiveHeight, responsivePadding, responsiveRadius } from '../helpers/responsiveStyles';
import theme from '../helpers/theme';
import CView from './common/CView';

const ImagePicker = ({ selectedImages = [], onImageSelect, onImageRemove }) => {
  const handleImagePick = async () => {
    try {
      // Enhanced configuration for Android tablets
      const options = {
        mediaType: 'photo',
        quality: 1,
        selectionLimit: 5,
        multiple: true,
        includeBase64: false,
        includeExtra: true,
        // Android specific options to prevent crashes
        ...(Platform.OS === 'android' && {
          android: {
            // Disable custom UI to prevent tablet crashes
            useCustomCamera: false,
            // Use default gallery behavior
            selectionLimit: 5,
            // Disable custom UI elements that might cause issues
            showCropGuidelines: false,
            hideBottomControls: false,
          }
        })
      };

      const result = await launchImageLibrary(options);

      // Enhanced error handling for tablet crashes
      if (!result || result.errorCode) {
        console.log('Gallery error:', result?.errorCode, result?.errorMessage);
        Alert.alert(
          'Gallery Error',
          'Failed to open gallery. Please try again.',
          [{ text: 'OK' }]
        );
        return;
      }

      if (!result.didCancel && result.assets) {
        const newImages = result.assets.map(asset => ({
          uri: asset.uri,
          type: asset.type || 'image/jpeg',
          name: asset.fileName || `image_${Date.now()}.jpg`,
        }));
        onImageSelect(newImages);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert(
        'Error',
        'Failed to select images. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <CView style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {selectedImages.map((image, index) => (
          <View key={index} style={styles.imageContainer}>
            <FastImage 
              source={{ 
                uri: image.uri, 
                priority: FastImage.priority.high, 
                cache: FastImage.cacheControl.immutable 
              }} 
              style={styles.image}
              resizeMode={FastImage.resizeMode.cover}
            />
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => onImageRemove(index)}
            >
              <Icon name="close" size={20} color={theme.colors.error} />
            </TouchableOpacity>
          </View>
        ))}
        {selectedImages.length < 5 && (
          <TouchableOpacity style={styles.addButton} onPress={handleImagePick}>
            <Icon name="add-photo-alternate" size={32} color={theme.colors.primary} />
          </TouchableOpacity>
        )}
      </ScrollView>
    </CView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: responsiveHeight(theme.spacing.md),
  },
  imageContainer: {
    marginRight: responsiveWidth(theme.spacing.sm),
    position: 'relative',
  },
  image: {
    width: responsiveWidth(100),
    height: responsiveWidth(100),
    borderRadius: responsiveRadius(theme.card.borderRadius),
  },
  removeButton: {
    position: 'absolute',
    right: responsiveWidth(-8),
    top: responsiveHeight(-8),
    backgroundColor: theme.colors.surface,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(4),
    elevation: 3,
  },
  addButton: {
    width: responsiveWidth(100),
    height: responsiveWidth(100),
    borderRadius: responsiveRadius(theme.card.borderRadius),
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ImagePicker;
