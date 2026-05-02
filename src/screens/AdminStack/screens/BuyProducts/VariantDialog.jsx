import React from 'react';
import { View, ActivityIndicator, ScrollView, Text } from 'react-native';
import { Dialog, Portal, Button, TextInput } from 'react-native-paper';
import { styles } from '../../styles/SellProductMainScreen.styles';
import theme from '../../../../helpers/theme';

const VariantDialog = ({
  visible,
  isEditMode,
  ram,
  storage,
  basePrice,
  minPrice,
  onRamChange,
  onStorageChange,
  onBasePriceChange,
  onMinPriceChange,
  onDismiss,
  onSave,
  isLoading = false,
  loadingMessage = 'Loading...' // Add loading message prop
}) => {
  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={onDismiss}
        style={styles.dialog}
      >
        <View style={styles.dialogContent}>
          <Dialog.Title>
            {isEditMode ? 'Edit Variant' : 'Add New Variant'}
          </Dialog.Title>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            <TextInput
              label="RAM (e.g. 4GB)"
              value={ram}
              onChangeText={(text) => onRamChange(text.trim())}
              onBlur={() => onRamChange(ram.trim())}
              mode="outlined"
              style={styles.dialogInput}
              theme={theme}
              disabled={isLoading}
            />
            <TextInput
              label="Storage (e.g. 64GB)"
              value={storage}
              onChangeText={(text) => onStorageChange(text.trim())}
              onBlur={() => onStorageChange(storage.trim())}
              mode="outlined"
              style={styles.dialogInput}
              theme={theme}
              disabled={isLoading}
            />
            <TextInput
              label="Base Price"
              value={basePrice}
              onChangeText={(text) => onBasePriceChange(text.trim())}
              onBlur={() => onBasePriceChange(basePrice.trim())}
              mode="outlined"
              keyboardType="numeric"
              style={styles.dialogInput}
              theme={theme}
              disabled={isLoading}
            />
            <TextInput
              label="Min Price"
              value={minPrice}
              onChangeText={(text) => onMinPriceChange(text.trim())}
              onBlur={() => onMinPriceChange(minPrice.trim())}
              mode="outlined"
              keyboardType="numeric"
              style={styles.dialogInput}
              theme={theme}
              disabled={isLoading}
            />
          </ScrollView>
          <Dialog.Actions>
            <Button onPress={onDismiss} disabled={isLoading}>Cancel</Button>
            <Button onPress={onSave} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save'}
            </Button>
          </Dialog.Actions>
        </View>
        {isLoading && (
          <View style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999,
          }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={{ color: '#fff', marginTop: 10 }}>{loadingMessage}</Text>
          </View>
        )}
      </Dialog>
    </Portal>
  );
};

export default VariantDialog;
