import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, StatusBar, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveRadius, responsiveMargin, responsiveHeight } from '../../helpers/responsiveStyles';
import CView from '../common/CView';

export default function ModelSpecsScreen({ navigation, route }) {
  const { model } = route.params;
  const [specs, setSpecs] = useState({ ram: '', storage: '', processor: '' });
  const [focusedField, setFocusedField] = useState(null);

  const handleNext = () => {
    navigation.navigate('DeviceImageUploadScreen', { model, specs });
  };

  const isFormComplete = specs.ram.trim() && specs.storage.trim() && specs.processor.trim();

  const specFields = [
    {
      key: 'ram',
      label: 'RAM',
      placeholder: 'e.g., 8GB, 16GB, 32GB',
      icon: '💾',
      description: 'Memory capacity of your laptop',
      type: 'number'
    },
    {
      key: 'storage',
      label: 'Storage',
      placeholder: 'e.g., 256GB SSD, 1TB HDD',
      icon: '💿',
      description: 'Storage type and capacity',
      type: 'text'
    },
    {
      key: 'processor',
      label: 'Processor',
      placeholder: 'e.g., Intel Core i5, AMD Ryzen 7',
      icon: '⚡',
      description: 'CPU model and generation',
      type: 'text'
    }
  ];

  return (
    <CView edges={['bottom', 'top']} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Laptop Specifications</Text>
          <Text style={styles.subtitle}>Help us understand your {model} better</Text>
        </View>
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Model Info Card */}
          <View style={styles.modelCard}>
            <View style={styles.modelInfo}>
              <Text style={styles.modelLabel}>Selected Model</Text>
              <Text style={styles.modelName}>{model}</Text>
            </View>
          </View>
          {/* Instructions */}
          <View style={styles.instructionCard}>
            <Text style={styles.instructionTitle}>📋 Please provide the following details</Text>
            <Text style={styles.instructionText}>
              These specifications help us provide more accurate pricing and recommendations.
            </Text>
          </View>
          {/* Specs Form */}
          <View style={styles.formContainer}>
            {specFields.map((field) => (
              <View key={field.key} style={styles.inputGroup}>
                <View style={styles.inputHeader}>
                  <Text style={styles.inputLabel}>
                    {field.icon} {field.label}
                  </Text>
                  <Text style={styles.inputDescription}>{field.description}</Text>
                </View>
                <TextInput
                  style={[
                    styles.input,
                    focusedField === field.key && styles.inputFocused,
                    specs[field.key] && styles.inputFilled
                  ]}
                  placeholder={field.placeholder}
                  placeholderTextColor="#888"
                  value={specs[field.key]}
                  keyboardType={field.type === 'number' ? 'numeric' : 'default'}
                  onChangeText={(text) => setSpecs({ ...specs, [field.key]: text })}
                  onFocus={() => setFocusedField(field.key)}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            ))}
          </View>
          {/* Help Text */}
          <View style={styles.helpCard}>
            <Text style={styles.helpTitle}>💡 Need help finding specs?</Text>
            <Text style={styles.helpText}>
              You can usually find these details in:
              {'\n'}• System Settings → About
              {'\n'}• Device Manager (Windows)
              {'\n'}• System Information utility
              {'\n'}• Original purchase receipt
            </Text>
          </View>
        </ScrollView>
        {/* Next Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.nextButton, !isFormComplete && styles.nextButtonDisabled]}
            onPress={handleNext}
            disabled={!isFormComplete}
            activeOpacity={0.8}
          >
            <Text style={[styles.nextButtonText, !isFormComplete && styles.nextButtonTextDisabled]}>
              Continue to Defects
            </Text>
          </TouchableOpacity>
          {!isFormComplete && (
            <Text style={styles.buttonHelpText}>
              Please fill in all specification fields to continue
            </Text>
          )}
        </View>
      </KeyboardAvoidingView>
    </CView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.card.background,
    paddingHorizontal: responsivePadding(20),
    paddingBottom: responsivePadding(16),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.card.border,
    elevation: 2,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: responsiveWidth(24),
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(4),
  },
  subtitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text.secondary,
    fontWeight: '400',
  },
  content: {
    flex: 1,
    paddingHorizontal: responsivePadding(20),
  },
  modelCard: {
    backgroundColor: theme.colors.card.background,
    marginTop: responsiveMargin(16),
    marginBottom: responsiveMargin(16),
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    elevation: 1,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: theme.colors.card.border,
  },
  modelInfo: {
    alignItems: 'center',
  },
  modelLabel: {
    fontSize: responsiveWidth(12),
    color: theme.colors.text.secondary,
    fontWeight: '500',
    marginBottom: responsiveMargin(4),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modelName: {
    fontSize: responsiveWidth(18),
    fontWeight: '600',
    color: theme.colors.primary,
  },
  instructionCard: {
    backgroundColor: theme.colors.badge.background,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    marginBottom: responsiveMargin(20),
    borderWidth: 1,
    borderColor: theme.colors.badge.text,
  },
  instructionTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(8),
  },
  instructionText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text.secondary,
    lineHeight: responsiveHeight(20),
  },
  formContainer: {
    marginBottom: responsiveMargin(20),
  },
  inputGroup: {
    marginBottom: responsiveMargin(20),
  },
  inputHeader: {
    marginBottom: responsiveMargin(8),
  },
  inputLabel: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(4),
  },
  inputDescription: {
    fontSize: responsiveWidth(12),
    color: theme.colors.text.secondary,
    fontWeight: '400',
  },
  input: {
    borderWidth: 1,
    borderRadius: responsiveRadius(8),
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(12),
    fontSize: responsiveWidth(16),
    backgroundColor: theme.colors.card.background,
  },
  inputFocused: {
    borderColor: theme.colors.primary,
  },
  inputFilled: {
    borderColor: theme.colors.success,
    backgroundColor: theme.colors.success.light,
  },
  helpCard: {
    backgroundColor: theme.colors.badge.background,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    marginBottom: responsiveMargin(20),
    borderWidth: 1,
    borderColor: theme.colors.badge.text,
  },
  helpTitle: {
    fontSize: responsiveWidth(14),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(8),
  },
  helpText: {
    fontSize: responsiveWidth(13),
    color: theme.colors.text.secondary,
    lineHeight: responsiveHeight(18),
  },
  buttonContainer: {
    paddingHorizontal: responsivePadding(20),
    paddingVertical: responsivePadding(16),
    backgroundColor: theme.colors.card.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.card.border,
  },
  nextButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: responsivePadding(16),
    borderRadius: responsiveRadius(8),
    alignItems: 'center',
    elevation: 2,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  nextButtonDisabled: {
    backgroundColor: theme.colors.card.border,
    elevation: 0,
    shadowOpacity: 0,
  },
  nextButtonText: {
    color: theme.colors.background,
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  nextButtonTextDisabled: {
    color: theme.colors.textSecondary,
  },
  buttonHelpText: {
    fontSize: responsiveWidth(12),
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: responsiveMargin(8),
  },
});