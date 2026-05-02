import React, { useState, useEffect } from 'react';
import { View, ScrollView, Alert, FlatList, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { TextInput, Button, Checkbox, Text, Chip, useTheme } from 'react-native-paper';
import * as ImagePicker from 'react-native-image-picker';
import { uploadImageAndGetUrl, createMobileModel, updateMobileModel, getReferenceData } from '../../../../api/productApi';
import CView from '../../../components/common/CView';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { specDocMap } from '../../../../api/productApi';
import { styles } from '../styles/ProductFormScreen.styles';
import { specGroups } from '../../../helpers/list';

const ProductFormScreen = ({ route, navigation }) => {

  const theme = useTheme();
  const editModel = route.params?.model;
  const brandId = route.params?.brandId;
  const brandName = route.params?.brandName;

  // Initialize form with all possible fields from specDocMap
  const [form, setForm] = useState({
    modelName: '',
    brandId: brandId,
    brandName: brandName,
    launchDate: '',
    price: '',
    ram: '',
    internalStorage: '',
    processorBrand: '',
    processorType: '',
    coreType: '',
    clockSpeed: '',
    gpu: '',
    touchscreen: true,
    expandableStorage: true,
    paymentMethods: [],
    colorOptions: [],
    inTheBox: [],
    formFactor: '',
    imageModel: null,
    otherImages: [],
    todaysDeal: false,
    mostSelling: false,
    availabel_count: 0,
    original_price: 0,
    discount_price: 0,
    conditions: {
      new: {
        original_price: 0,
        discount_price: 0,
        available_count: 0
      },
      used: {
        original_price: 0,
        discount_price: 0,
        available_count: 0
      },
      refurbished: {
        original_price: 0,
        discount_price: 0,
        available_count: 0
      }
    },
    ...Object.keys(specDocMap).reduce((acc, key) => ({ ...acc, [key]: '' }), {}),
    ...editModel
  });

  const [uploading, setUploading] = useState(false);
  const [referenceData, setReferenceData] = useState({});
  const [loadingReference, setLoadingReference] = useState(true);
  const [calculatedDiscount, setCalculatedDiscount] = useState(0);
  const [imageUploading, setImageUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [galleryUploading, setGalleryUploading] = useState({});
  const [galleryProgress, setGalleryProgress] = useState({});

  useEffect(() => {
    async function fetchReference() {
      try {
        const data = await getReferenceData();
        setReferenceData(data);
      } catch (e) {
        setReferenceData({});
      } finally {
        setLoadingReference(false);
      }
    }
    fetchReference();
  }, []);

  const calculateDiscountPercentage = (original, discount) => {
    if (!original || !discount) return 0;
    const percentage = ((original - discount) / original) * 100;
    return Math.round(percentage);
  };

  const handleInputChange = (name, value) => {
    setForm(prev => {
      const newForm = { ...prev, [name]: value };

      // Calculate discount percentage when prices change
      if (name === 'original_price' || name === 'discount_price') {
        const percentage = calculateDiscountPercentage(
          name === 'original_price' ? value : prev.original_price,
          name === 'discount_price' ? value : prev.discount_price
        );
        setCalculatedDiscount(percentage);
      }

      return newForm;
    });
  };

  const removeMainImage = () => {
    setForm(prev => ({
      ...prev,
      imageModel: null
    }));
  };

  const pickMainImage = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1000,
      maxHeight: 1000,
      includeBase64: false,
    };
  
    ImagePicker.launchImageLibrary(options, async (response) => {
      if (response.didCancel) return;
      
      if (response.errorCode) {
        Alert.alert('Error', 'Failed to pick image: ' + response.errorMessage);
        return;
      }
  
      if (response.assets && response.assets.length > 0) {
        try {
          setImageUploading(true);
          const asset = response.assets[0];
          // Upload immediately after picking
          const downloadUrl = await uploadImageAndGetUrl(
            asset.uri,
            'mobileModels',
            editModel?.id || Date.now().toString(),
            (progress) => setUploadProgress(progress)
          );
          
          setForm(prev => ({
            ...prev,
            imageModel: downloadUrl
          }));
        } catch (error) {
          Alert.alert('Error', 'Failed to upload image. Please try again.');
        } finally {
          setImageUploading(false);
          setUploadProgress(0);
        }
      }
    });
  };

  const pickOtherImages = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1000,
      maxHeight: 1000,
      includeBase64: false,
      selectionLimit: 0,  // 0 means unlimited
    };
  
    ImagePicker.launchImageLibrary(options, async (response) => {
      if (response.didCancel) return;
      
      if (response.errorCode) {
        Alert.alert('Error', 'Failed to pick images: ' + response.errorMessage);
        return;
      }
  
      if (response.assets && response.assets.length > 0) {
        try {
          const newUploading = {};
          const newProgress = {};
          
          // First set temporary URIs and prepare uploading state
          const tempUris = response.assets.map(asset => {
            const tempId = Date.now() + Math.random();
            newUploading[tempId] = true;
            newProgress[tempId] = 0;
            return { uri: asset.uri, tempId };
          });

          setGalleryUploading(prev => ({ ...prev, ...newUploading }));
          setGalleryProgress(prev => ({ ...prev, ...newProgress }));

          // Add to form immediately to show loading state
          setForm(prev => ({
            ...prev,
            otherImages: [...prev.otherImages, ...tempUris.map(t => t.uri)]
          }));

          // Upload each image
          const uploadedUrls = await Promise.all(
            tempUris.map(async ({ uri, tempId }) => {
              try {
                const downloadUrl = await uploadImageAndGetUrl(
                  uri,
                  'mobileModels',
                  `${editModel?.id || Date.now()}_gallery`,
                  (progress) => {
                    setGalleryProgress(prev => ({
                      ...prev,
                      [tempId]: progress
                    }));
                  }
                );
                return { tempUri: uri, finalUri: downloadUrl };
              } finally {
                setGalleryUploading(prev => ({
                  ...prev,
                  [tempId]: false
                }));
              }
            })
          );

          // Update form with final URLs
          setForm(prev => ({
            ...prev,
            otherImages: prev.otherImages.map(uri => {
              const uploaded = uploadedUrls.find(u => u.tempUri === uri);
              return uploaded ? uploaded.finalUri : uri;
            })
          }));

        } catch (error) {
          Alert.alert('Error', 'Failed to upload some images. Please try again.');
        }
      }
    });
  };

  const removeImage = (uri) => {
    setForm(prev => ({
      ...prev,
      otherImages: prev.otherImages.filter(item => item !== uri),
    }));
  };

  // --- Condition Pricing State ---
  const defaultConditions = ['new', 'used', 'refurbished'];
  // Build initial pricing state for all RAMs and conditions
  const buildInitialPricing = (rams) => {
    const obj = {};
    rams.forEach(ram => {
      obj[ram] = {};
      defaultConditions.forEach(cond => {
        obj[ram][cond] = { original_price: 0, discount_price: 0, available_count: 0 };
      });
    });
    return obj;
  };

  // On first render, or when RAM changes, update pricing state
  const [pricing, setPricing] = useState(() => buildInitialPricing([]));

  // Keep pricing state in sync with selected RAMs
  useEffect(() => {
    const selectedRams = Array.isArray(form.ram) ? form.ram : form.ram ? [form.ram] : [];
    setPricing(prev => {
      // Add new RAMs
      const updated = { ...prev };
      selectedRams.forEach(ram => {
        if (!updated[ram]) {
          updated[ram] = {};
          defaultConditions.forEach(cond => {
            updated[ram][cond] = { original_price: 0, discount_price: 0, available_count: 0 };
          });
        }
      });
      // Remove RAMs that are no longer selected
      Object.keys(updated).forEach(ram => {
        if (!selectedRams.includes(ram)) {
          delete updated[ram];
        }
      });
      return updated;
    });
  }, [form.ram]);

  // Handler for pricing changes
  const handlePricingChange = (ram, condition, field, value) => {
    setPricing(prev => ({
      ...prev,
      [ram]: {
        ...prev[ram],
        [condition]: {
          ...prev[ram][condition],
          [field]: parseFloat(value) || 0
        }
      }
    }));
  };

  // --- Render Condition Pricing Table ---
  const renderConditionPricing = () => {
    const selectedRams = Array.isArray(form.ram) ? form.ram : form.ram ? [form.ram] : [];
    if (selectedRams.length === 0) return null;
    return (
      <View style={styles.conditionPricingContainer}>
        <Text style={styles.groupHeading}>Condition & Pricing</Text>
        {selectedRams.map(ram => (
          <View key={ram} style={{ marginBottom: 16 }}>
            <Text style={[styles.specInfo, { fontWeight: 'bold', fontSize: 16 }]}>
              {`RAM: ${ram}`}
            </Text>
            {defaultConditions.map(condition => (
              <View key={condition} style={styles.conditionSection}>
                <Text style={styles.conditionTitle}>
                  {capitalizeFirstLetter(condition)}
                </Text>
                <TextInput
                  label="Original Price"
                  value={String(pricing[ram]?.[condition]?.original_price || '')}
                  onChangeText={text => handlePricingChange(ram, condition, 'original_price', text)}
                  keyboardType="numeric"
                  style={styles.input}
                />
                <TextInput
                  label="Discount Price"
                  value={String(pricing[ram]?.[condition]?.discount_price || '')}
                  onChangeText={text => handlePricingChange(ram, condition, 'discount_price', text)}
                  keyboardType="numeric"
                  style={styles.input}
                />
                <TextInput
                  label="Available Count"
                  value={String(pricing[ram]?.[condition]?.available_count || '')}
                  onChangeText={text => handlePricingChange(ram, condition, 'available_count', text)}
                  keyboardType="numeric"
                  style={styles.input}
                />
                {pricing[ram]?.[condition]?.original_price > 0 && pricing[ram]?.[condition]?.discount_price > 0 && (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>
                      {calculateDiscountPercentage(
                        pricing[ram][condition].original_price,
                        pricing[ram][condition].discount_price
                      )}% OFF
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const submitForm = async () => {
    try {
      setUploading(true);

      // Handle main image upload
      let mainImageUrl = form.imageModel;
      if (form.imageModel && !form.imageModel.startsWith('http')) {
        mainImageUrl = await uploadImageAndGetUrl(
          form.imageModel,
          'mobileModels',
          editModel?.id || Date.now().toString()
        );
      }

      // Handle gallery images upload
      const galleryUrls = await Promise.all(
        form.otherImages.map(async (image, index) => {
          if (image && !image.startsWith('http')) {
            return await uploadImageAndGetUrl(
              image,
              'mobileModels',
              `${editModel?.id || Date.now()}_gallery_${index}`
            );
          }
          return image; // Keep existing URLs
        })
      );

      const formattedData = {
        ...form,
        imageModel: mainImageUrl,
        otherImages: galleryUrls.filter(Boolean),
        touchscreen: form.touchscreen ? true : false,
        expandableStorage: form.expandableStorage ? true : false,
        todaysDeal: form.todaysDeal ? true : false,
        mostSelling: form.mostSelling ? true : false,
        availabel_count: form.availabel_count || 0,
        brandId: form.brandId,
        brandName: form.brandName,
        processorBrand: form.processorBrand,
        processorType: form.processorType,
        coreType: form.coreType,
        clockSpeed: form.clockSpeed,
        gpu: form.gpu,
        formFactor: form.formFactor,
        modelName: form.modelName,
        launchDate: form.launchDate,
        price: form.price,
        ram: form.ram,
        internalStorage: form.internalStorage,
        paymentMethods: form.paymentMethods,
        colorOptions: form.colorOptions,
        inTheBox: form.inTheBox,
        // Ensure all chip fields are arrays
        ...Object.keys(specDocMap).reduce((acc, key) => ({
          ...acc,
          [key]: Array.isArray(form[key]) ? form[key] : [form[key]].filter(Boolean)
        }), {}),
        conditionPricing: pricing,
      };

      // Rest of your submit logic
      if (editModel) {
        await updateMobileModel(editModel.id, formattedData);
        Alert.alert('Success', 'Model updated successfully!');
      } else {
        await createMobileModel(formattedData);
        Alert.alert('Success', 'Model created successfully!');
      }

      navigation.goBack();
    } catch (error) {
      console.error('Submit error:', error);
      Alert.alert('Error', 'Failed to save product. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (uploading || loadingReference) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 16, fontSize: 16, color: theme.colors.primary }}>
          {uploading ? 'Uploading...' : 'Loading specifications...'}
        </Text>
      </View>
    );
  }

  // Helper: get options for a spec key from referenceData
  const getOptions = (specKey) => referenceData[specDocMap[specKey]] || [];

  // Update the capitalizeFirstLetter helper function
  const capitalizeFirstLetter = (string) => {
    return string.split(' ').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  };

  // Update the renderSpecGroup function to capitalize titles
  const renderSpecGroup = (title, specs) => (
    <View key={title}>
      <Text style={styles.groupHeading}>
        {capitalizeFirstLetter(title)}
      </Text>
      {specs.map(key => {
        const options = getOptions(key);
        if (options && options.length > 0) {
          return (
            <View key={key}>
              <Text style={styles.label}>
                {capitalizeFirstLetter(key)}
              </Text>
              <View style={styles.chipsContainer}>
                {options.map(option => {
                  // Initialize as array if undefined
                  if (!form[key]) {
                    handleInputChange(key, []);
                  }

                  const currentValue = Array.isArray(form[key]) ? form[key] : [form[key]].filter(Boolean);
                  const isSelected = currentValue.includes(option);

                  return (
                    <Chip
                      key={option}
                      selected={isSelected}
                      onPress={() => {
                        const updatedValues = isSelected
                          ? currentValue.filter(item => item !== option)
                          : [...currentValue, option];
                        handleInputChange(key, updatedValues);
                      }}
                      style={[styles.chip, isSelected && styles.selectedChip]}
                    >
                      {option}
                    </Chip>
                  );
                })}
              </View>
            </View>
          );
        }
        return (
          <TextInput
            key={key}
            label={capitalizeFirstLetter(key)}
            value={form[key]?.toString() || ''}
            onChangeText={text => handleInputChange(key, text)}
            style={styles.input}
          />
        );
      })}
    </View>
  );

  const renderMainImage = () => {
    if (imageUploading) {
      return (
        <View style={styles.uploadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.uploadingText}>
            Uploading... {Math.round(uploadProgress)}%
          </Text>
        </View>
      );
    }

    if (form.imageModel) {
      return (
        <View style={styles.mainImageContainer}>
          <FastImage source={{ uri: form.imageModel, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }} style={styles.mainImage} />
          <TouchableOpacity 
            style={styles.removeImageButton}
            onPress={removeMainImage}
          >
            <Icon name="close-circle" size={24} color={theme.colors.error} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.changeImageButton}
            onPress={pickMainImage}
          >
            <Icon name="camera" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <TouchableOpacity 
        style={styles.imagePlaceholder}
        onPress={pickMainImage}
      >
        <Icon name="camera-plus" size={32} color={theme.colors.primary} />
        <Text style={styles.placeholderText}>Add Main Image</Text>
      </TouchableOpacity>
    );
  };

  const renderGalleryItem = ({ item, index }) => {
    const isUploading = Object.values(galleryUploading).some(v => v);
    const progress = galleryProgress[index] || 0;

    if (isUploading) {
      return (
        <View style={styles.galleryUploadingContainer}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.uploadingText}>{Math.round(progress)}%</Text>
        </View>
      );
    }

    return (
      <View style={styles.galleryImageContainer}>
        <FastImage source={{ uri: item , priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable}} style={styles.galleryImage} />
        <TouchableOpacity 
          style={styles.removeImageButton}
          onPress={() => removeImage(item)}
        >
          <Icon name="close-circle" size={20} color={theme.colors.error} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <CView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, backgroundColor: theme.colors.background }}
      >
        <ScrollView style={styles.container}>
          <Text variant="headlineMedium" style={styles.heading}>
            {editModel ? 'Edit Model' : 'Add New Model'}
          </Text>



          {/* Render other specification groups */}
          {Object.entries(specGroups).map(([title, specs]) =>
            renderSpecGroup(title, specs)
          )}

          <Checkbox.Item
            label="Today's Deal"
            status={form.todaysDeal ? 'checked' : 'unchecked'}
            onPress={() => handleInputChange('todaysDeal', !form.todaysDeal)}
          />

          <Checkbox.Item
            label="Most Selling"
            status={form.mostSelling ? 'checked' : 'unchecked'}
            onPress={() => handleInputChange('mostSelling', !form.mostSelling)}
          />

          <Checkbox.Item
            label="Touchscreen"
            status={form.touchscreen ? 'checked' : 'unchecked'}
            onPress={() => handleInputChange('touchscreen', !form.touchscreen)}
          />
          <Checkbox.Item
            label="Expandable Storage"
            status={form.expandableStorage ? 'checked' : 'unchecked'}
            onPress={() => handleInputChange('expandableStorage', !form.expandableStorage)}
          />

          {/* Render condition pricing first */}
          {renderConditionPricing()}

          <View style={styles.section}>
            <Text style={styles.label}>Main Image</Text>
            {renderMainImage()}
          </View>

          <View style={styles.galleryContainer}>
            <Text style={styles.label}>Gallery Images</Text>
            <FlatList
              horizontal
              data={form.otherImages}
              keyExtractor={(item, index) => index.toString()}
              renderItem={renderGalleryItem}
              ListFooterComponent={
                <TouchableOpacity 
                  style={styles.addGalleryImageButton}
                  onPress={pickOtherImages}
                >
                  <Icon name="plus" size={24} color={theme.colors.primary} />
                </TouchableOpacity>
              }
              showsHorizontalScrollIndicator={false}
            />
          </View>

          <Button mode="contained" style={styles.submitBtn} onPress={submitForm}>
            Submit Product
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </CView>
  );
};

export default ProductFormScreen;
