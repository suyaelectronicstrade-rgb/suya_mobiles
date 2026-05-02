import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Alert } from 'react-native';
import DeviceImageUpload from './DeviceImageUpload';
import theme from '../../helpers/theme';
import { responsivePadding, responsiveRadius, responsiveMargin, responsiveWidth } from '../../helpers/responsiveStyles';
import CView from '../common/CView';

export default function DeviceImageUploadScreen({ navigation, route }) {
  const { model, specs } = route.params;
  const [images, setImages] = useState([null, null, null, null, null, null]);

  const canContinue = true; // Always allow continue, images are optional

  const handleContinue = () => {
    if (!canContinue) {
      Alert.alert('Upload Required', 'Please upload at least 4 images from different angles.');
      return;
    }
    navigation.navigate('DefectsScreen', { model, specs, images });
  };

  return (
    <CView edges={['bottom', 'top']} style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <View style={styles.header}>
        <Text style={styles.title}>Upload Laptop Photos</Text>
        <Text style={styles.subtitle}>Take clear photos from all angles for accurate assessment.</Text>
      </View>
      <DeviceImageUpload images={images} onImagesChange={setImages} />
      <TouchableOpacity
        style={styles.continueButton}
        onPress={() => navigation.navigate('DefectsScreen', { model, specs, images })}
        activeOpacity={0.8}
      >
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>
    </CView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: responsivePadding(20),
    paddingBottom: responsivePadding(12),
    backgroundColor: theme.colors.card.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.card.border,
  },
  title: {
    fontSize: responsiveWidth(22),
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(4),
  },
  subtitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text.secondary,
    fontWeight: '400',
  },
  buttonContainer: {
    paddingHorizontal: responsivePadding(20),
    paddingVertical: responsivePadding(16),
    backgroundColor: theme.colors.card.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.card.border,
  },
  continueButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: responsivePadding(16),
    borderRadius: responsiveRadius(8),
    alignItems: 'center',
    elevation: 2,
  },
  continueButtonText: {
    color: theme.colors.background,
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  disabledButton: {
    backgroundColor: theme.colors.card.border,
    opacity: 0.6,
  },
  helpText: {
    fontSize: responsiveWidth(12),
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: responsiveMargin(8),
  },
}); 