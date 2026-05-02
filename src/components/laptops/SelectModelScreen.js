import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, Button, Keyboard, StatusBar } from 'react-native';
import theme from '../../helpers/theme';
import { responsiveWidth, responsiveHeight, responsivePadding, responsiveMargin, responsiveRadius } from '../../helpers/responsiveStyles';
import CView from '../common/CView';

const modelList = {
    "HP": [
        "Pavilion x360",
        "Victus 15",
        "Victus 16",
        "Omen 16",
        "Envy x360",
        "Spectre x360",
        "ProBook 440 G10",
        "EliteBook 840 G10"
    ],
    "Dell": [
        "Inspiron 14",
        "Inspiron 16",
        "Vostro 3520",
        "Latitude 7440",
        "G15 5530",
        "Alienware m16",
        "XPS 13 Plus",
        "XPS 15 9530"
    ],
    "Lenovo": [
        "IdeaPad Slim 3",
        "IdeaPad Slim 5",
        "ThinkPad X1 Carbon Gen 12",
        "ThinkBook 16 G6",
        "Yoga 7i Gen 8",
        "Legion 5 Pro",
        "LOQ 15IRH8",
        "Legion Slim 7i"
    ],
    "Acer": [
        "Aspire 3",
        "Aspire 5",
        "Swift Go 14",
        "Swift X 14",
        "Nitro 5",
        "Predator Helios Neo 16",
        "Spin 5",
        "Extensa 15"
    ],
    "Asus": [
        "Vivobook 15 OLED",
        "Vivobook S15 OLED",
        "Zenbook 14 OLED",
        "ROG Zephyrus G14",
        "ROG Strix G16",
        "TUF Gaming F15",
        "ExpertBook B3 Flip",
        "Chromebook C523"
    ],
    "Apple": [
        "MacBook Air M2",
        "MacBook Air M3",
        "MacBook Pro 14 M3",
        "MacBook Pro 16 M3 Max",
        "MacBook Air M1"
    ],
    "MSI": [
        "Modern 14 C13M",
        "Modern 15 B13M",
        "Katana 15 B13",
        "Stealth 14 Studio",
        "Prestige 16 AI Evo",
        "Titan GT77 HX"
    ],
    "Samsung": [
        "Galaxy Book4 360",
        "Galaxy Book4 Pro",
        "Galaxy Book3 Pro 360",
        "Galaxy Book Go",
        "Galaxy Book2 Business",
        "Galaxy Book Ion"
    ],
    "Xiaomi": [
        "Mi Notebook Ultra",
        "Mi Notebook Pro",
        "RedmiBook 15 Pro",
        "RedmiBook e-Learning Edition",
        "RedmiBook 14 (2025)",
        "RedmiBook 16 (2025)"
    ],
};

export default function SelectModelScreen({ route, navigation }) {
    const { brand } = route.params;
    const models = modelList[brand] || [];
    const [selectedModel, setSelectedModel] = useState(null);
    const [otherModel, setOtherModel] = useState('');
    const [error, setError] = useState('');

    const handleModelSelect = (model) => {
        setSelectedModel(model);
        setOtherModel('');
        setError('');
    };

    const handleOtherModelChange = (text) => {
        setOtherModel(text);
        setSelectedModel(null);
        setError('');
    };

    const handleNext = () => {
        if (selectedModel) {
            navigation.navigate('ModelSpecsScreen', { model: selectedModel });
        } else if (otherModel.trim()) {
            navigation.navigate('ModelSpecsScreen', { model: otherModel.trim() });
        } else {
            setError('Please select or enter a model to continue.');
        }
    };

    return (
        <CView edges={['bottom', 'top', 'left', 'right']} style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Choose Your {brand} Model</Text>
                <Text style={styles.subtitle}>Select from popular models or enter your specific model</Text>
            </View>

            {/* Search/Input Section */}
            <View style={styles.searchSection}>
                <Text style={styles.searchLabel}>Can't find your model? Enter it here:</Text>
                <TextInput
                    style={[styles.searchInput, otherModel ? styles.searchInputActive : null]}
                    placeholder={`Type your ${brand} model name...`}
                    value={otherModel}
                    onChangeText={handleOtherModelChange}
                    onFocus={() => setSelectedModel(null)}
                    onSubmitEditing={Keyboard.dismiss}
                    placeholderTextColor="#888"
                />
            </View>

            {/* Divider */}
            <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR CHOOSE FROM POPULAR MODELS</Text>
                <View style={styles.dividerLine} />
            </View>

            {/* Models List */}
            <FlatList
                data={models}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[styles.modelCard, selectedModel === item && styles.selectedModelCard]}
                        onPress={() => handleModelSelect(item)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.modelCardContent}>
                            <Text style={[styles.modelText, selectedModel === item && styles.selectedModelText]}>
                                {item}
                            </Text>
                            {selectedModel === item && (
                                <View style={styles.checkmark}>
                                    <Text style={styles.checkmarkText}>✓</Text>
                                </View>
                            )}
                        </View>
                    </TouchableOpacity>
                )}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
            />

            {/* Error Message */}
            {error ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            ) : null}

            {/* Next Button */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={[styles.nextButton, !(selectedModel || otherModel.trim()) && styles.nextButtonDisabled]}
                    onPress={handleNext}
                    disabled={!(selectedModel || otherModel.trim())}
                    activeOpacity={0.8}
                >
                    <Text style={[styles.nextButtonText, !(selectedModel || otherModel.trim()) && styles.nextButtonTextDisabled]}>
                        Continue
                    </Text>
                </TouchableOpacity>
            </View>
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
        paddingTop: responsivePadding(20),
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
    searchSection: {
        backgroundColor: theme.colors.card.background,
        paddingHorizontal: responsivePadding(20),
        paddingVertical: responsivePadding(16),
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.card.border,
    },
    searchLabel: {
        fontSize: responsiveWidth(14),
        color: theme.colors.text.primary,
        marginBottom: responsiveMargin(8),
        fontWeight: '500',
    },
    searchInput: {
        height: responsiveHeight(48),
        borderWidth: 1,
        borderColor: theme.colors.card.border,
        borderRadius: responsiveRadius(8),
        paddingHorizontal: responsivePadding(16),
        fontSize: responsiveWidth(16),
        backgroundColor: theme.colors.card.background,
        color: theme.colors.text.primary,
    },
    searchInputActive: {
        borderColor: theme.colors.primary,
        borderWidth: 2,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: responsivePadding(20),
        paddingVertical: responsivePadding(16),
        backgroundColor: theme.colors.background,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: theme.colors.card.border,
    },
    dividerText: {
        fontSize: responsiveWidth(12),
        color: theme.colors.text.secondary,
        marginHorizontal: responsiveMargin(16),
        fontWeight: '500',
        letterSpacing: 0.5,
    },
    listContainer: {
        paddingHorizontal: responsivePadding(20),
        paddingBottom: responsivePadding(20),
    },
    modelCard: {
        backgroundColor: theme.colors.card.background,
        marginBottom: responsiveMargin(8),
        borderRadius: responsiveRadius(8),
        elevation: 1,
        shadowColor: theme.card.shadowColor,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        borderWidth: 1,
        borderColor: theme.colors.card.border,
    },
    selectedModelCard: {
        borderColor: theme.colors.primary,
        borderWidth: 2,
        elevation: 2,
        shadowOpacity: 0.15,
    },
    modelCardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: responsivePadding(16),
    },
    modelText: {
        fontSize: responsiveWidth(16),
        color: theme.colors.text.primary,
        fontWeight: '400',
        flex: 1,
    },
    selectedModelText: {
        color: theme.colors.primary,
        fontWeight: '500',
    },
    checkmark: {
        width: responsiveWidth(24),
        height: responsiveWidth(24),
        borderRadius: responsiveRadius(12),
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: responsiveMargin(12),
    },
    checkmarkText: {
        color: theme.colors.background,
        fontSize: responsiveWidth(14),
        fontWeight: 'bold',
    },
    errorContainer: {
        paddingHorizontal: responsivePadding(20),
        paddingVertical: responsivePadding(8),
    },
    errorText: {
        color: theme.colors.error,
        fontSize: responsiveWidth(14),
        textAlign: 'center',
        backgroundColor: '#fed7d7',
        padding: responsivePadding(12),
        borderRadius: responsiveRadius(8),
        borderWidth: 1,
        borderColor: '#feb2b2',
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
});