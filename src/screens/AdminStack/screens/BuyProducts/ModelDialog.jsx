import React from 'react';
import { View, ActivityIndicator, ScrollView, Text } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Dialog, Portal, Button, TextInput, IconButton } from 'react-native-paper';
import * as ImagePicker from 'react-native-image-picker';
import { styles } from '../../styles/SellProductMainScreen.styles';
import theme from '../../../../helpers/theme';

const ModelDialog = ({
    visible,
    isEditMode,
    modelName,
    modelBasePrice,
    onModelNameChange,
    onModelBasePriceChange,
    onModelImageChange = () => { }, // Add default empty function
    modelImage,
    existingImageUrl,
    onDismiss,
    onSave,
    isLoading = false, // Add this prop
    loadingMessage = 'Loading...' // Add loading message prop
}) => {
    const handleImagePick = () => {
        ImagePicker.launchImageLibrary({
            mediaType: 'photo',
            quality: 0.8,
            maxWidth: 1000,
            maxHeight: 1000,
        }, (response) => {
            if (response.assets && response.assets[0]?.uri) {
                // Ensure only the string uri is passed
                onModelImageChange(response.assets[0].uri);
            }
        });
    };

    return (
        <Portal>
            <Dialog
                visible={visible}
                onDismiss={onDismiss}
                style={styles.dialog}
            >
                <View style={styles.dialogContent}>
                    <Dialog.Title>
                        {isEditMode ? 'Edit Model' : 'Add New Model'}
                    </Dialog.Title>
                    <ScrollView
                        keyboardShouldPersistTaps="handled"
                        bounces={false}
                    >
                        <View style={styles.imageUploadContainer}>
                            {(modelImage || existingImageUrl) ? (
                                <View style={styles.imagePreviewContainer}>
                                    <FastImage
                                        source={{ uri: modelImage || existingImageUrl, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
                                        style={styles.uploadedImage}
                                    />
                                    <View style={styles.imageActions}>
                                        <IconButton
                                            icon="pencil"
                                            size={20}
                                            onPress={handleImagePick}
                                        />
                                        <IconButton
                                            icon="delete"
                                            size={20}
                                            onPress={() => onModelImageChange(null)}
                                        />
                                    </View>
                                </View>
                            ) : (
                                <Button
                                    icon="camera"
                                    mode="outlined"
                                    onPress={handleImagePick}
                                >
                                    Upload Image
                                </Button>
                            )}
                        </View>
                        <TextInput
                            label="Model Name"
                            value={modelName}
                            onChangeText={(text) => onModelNameChange(text)}
                            onBlur={() => onModelNameChange(modelName.trim())}
                            mode="outlined"
                            style={styles.dialogInput}
                            theme={theme}
                            disabled={isLoading}
                        />
                        <TextInput
                            label="Base Price"
                            value={modelBasePrice}
                            onChangeText={(text) => onModelBasePriceChange(text)}
                            onBlur={() => onModelBasePriceChange(modelBasePrice.trim())}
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
}

export default ModelDialog;