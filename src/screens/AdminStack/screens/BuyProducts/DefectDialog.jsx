import React, { useEffect, useState, memo, useCallback, useMemo } from 'react';
import { View, ActivityIndicator, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Dialog, Portal, Button, TextInput, Text, Divider, IconButton } from 'react-native-paper';
import { FlashList } from '@shopify/flash-list';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../../../../helpers/theme';
import { defectCategories } from '../../../../helpers/list';
import { responsiveWidth, responsivePadding, responsiveRadius } from '../../../../helpers/responsiveStyles';

const CATEGORY_ICONS = {
    "General Questions": "help-circle-outline",
    "Defects Selection": "alert-decagram-outline",
    "Screen Physical Condition": "cellphone-screenshot",
    "Screen Defects Details": "monitor-dashboard",
    "Body defects and Scratches": "phone-rotate-landscape",
    "Body defects and Panels": "layers-outline",
    "Functionals Related": "cog-outline",
    "Warranty and Bill": "file-document-outline",
    "Missing Items": "package-variant-closed"
};

// Memoized individual input component for optimal performance
const DefectInput = memo(({ label, id, value, onChange }) => {
    const [localVal, setLocalVal] = useState(String(value || '0'));

    useEffect(() => {
        setLocalVal(String(value || '0'));
    }, [value]);

    const handleChange = (text) => {
        const numeric = text.replace(/[^0-9]/g, '');
        if (numeric === '' || (parseInt(numeric) <= 100)) {
            setLocalVal(numeric);
            onChange(id, numeric);
        }
    };

    return (
        <View style={localStyles.inputRow}>
            <View style={localStyles.inputLabelContainer}>
                <View style={localStyles.inputBullet} />
                <Text style={localStyles.inputLabel}>{label}</Text>
            </View>
            <TextInput
                value={localVal}
                onChangeText={handleChange}
                mode="outlined"
                keyboardType="numeric"
                style={localStyles.percentageInput}
                dense
                right={<TextInput.Affix text="%" />}
                maxLength={3}
                outlineColor={theme.colors.outline}
                activeOutlineColor={theme.colors.primary}
            />
        </View>
    );
});

const DefectDialog = ({
    visible,
    defectPercentages,
    onDismiss,
    onSave,
    isLoading = false,
    loadingMessage = 'Updating impact values...'
}) => {
    const [localPercentages, setLocalPercentages] = useState({});

    useEffect(() => {
        if (visible) {
            setLocalPercentages({ ...defectPercentages });
        }
    }, [visible, defectPercentages]);

    const handleUpdatePercentage = useCallback((defectId, value) => {
        setLocalPercentages(prev => ({
            ...prev,
            [defectId]: parseInt(value) || 0
        }));
    }, []);

    const getDefectReadableName = (defectId) => {
        const cleanId = defectId.split(' (')[0];
        const words = cleanId.split('_');
        return words.map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    };

    // Flatten data for FlashList
    const flattenedData = useMemo(() => {
        const data = [];
        Object.entries(defectCategories).forEach(([category, defectIds]) => {
            data.push({ type: 'header', title: category });
            defectIds.forEach(id => {
                data.push({ type: 'item', id, category });
            });
        });
        return data;
    }, []);

    const renderItem = useCallback(({ item }) => {
        if (item.type === 'header') {
            return (
                <View style={localStyles.catHeader}>
                    <View style={localStyles.catIconContainer}>
                        <MaterialCommunityIcons
                            name={CATEGORY_ICONS[item.title] || "dots-horizontal"}
                            size={16}
                            color={theme.colors.primary}
                        />
                    </View>
                    <Text style={localStyles.catTitle}>{item.title}</Text>
                </View>
            );
        }

        return (
            <DefectInput
                id={item.id}
                label={getDefectReadableName(item.id)}
                value={localPercentages[item.id]}
                onChange={handleUpdatePercentage}
            />
        );
    }, [localPercentages, handleUpdatePercentage]);

    return (
        <Portal>
            <Dialog
                visible={visible}
                onDismiss={onDismiss}
                style={localStyles.dialog}
            >
                <View style={localStyles.dialogHeader}>
                    <View style={localStyles.headerIconBg}>
                        <MaterialCommunityIcons name="pencil-ruler" size={20} color={theme.colors.primary} />
                    </View>
                    <View style={localStyles.headerTextContainer}>
                        <Text style={localStyles.headerTitle}>Edit Impact Factors</Text>
                        <Text style={localStyles.headerSubtitle}>Set deduction % per defect</Text>
                    </View>
                    <IconButton icon="close" size={20} onPress={onDismiss} style={localStyles.closeBtn} />
                </View>

                <Divider />

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={localStyles.keyboardView}
                >
                    <View style={localStyles.listContainer}>
                        <FlashList
                            data={flattenedData}
                            renderItem={renderItem}
                            estimatedItemSize={60}
                            keyExtractor={(item, index) => item.type === 'header' ? `h-${item.title}` : `i-${item.id}`}
                            stickyHeaderIndices={useMemo(() => flattenedData.map((item, index) => item.type === 'header' ? index : -1).filter(i => i !== -1), [flattenedData])}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={localStyles.scrollContent}
                            showsVerticalScrollIndicator={false}
                            extraData={localPercentages}
                        />
                    </View>
                </KeyboardAvoidingView>

                <Divider />

                <Dialog.Actions style={localStyles.actions}>
                    <Button
                        onPress={onDismiss}
                        disabled={isLoading}
                        mode="outlined"
                        style={localStyles.footerBtn}
                    >
                        Cancel
                    </Button>
                    <Button
                        onPress={() => onSave(localPercentages)}
                        disabled={isLoading}
                        mode="contained"
                        style={[localStyles.footerBtn, { marginLeft: 12 }]}
                        loading={isLoading}
                    >
                        Save Changes
                    </Button>
                </Dialog.Actions>

                {isLoading && (
                    <View style={localStyles.loadingOverlay}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                        <Text style={localStyles.loadingText}>{loadingMessage}</Text>
                    </View>
                )}
            </Dialog>
        </Portal>
    );
};

const localStyles = StyleSheet.create({
    dialog: {
        borderRadius: responsiveRadius(24),
        backgroundColor: theme.colors.surface,
        maxHeight: '85%',
        overflow: 'hidden',
    },
    dialogHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: responsivePadding(16),
        paddingRight: 8,
    },
    headerIconBg: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: `${theme.colors.primary}10`,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    headerTextContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: responsiveWidth(18),
        fontWeight: '800',
        color: theme.colors.text,
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: responsiveWidth(12),
        color: theme.colors.textSecondary,
        fontWeight: '500',
    },
    closeBtn: {
        margin: 0,
    },
    keyboardView: {
        maxHeight: '100%',
        minHeight: 400,
    },
    listContainer: {
        height: 500, // Explicit height for FlashList in Dialog
        maxWidth: '100%',
    },
    scrollContent: {
        paddingHorizontal: responsivePadding(20),
        paddingBottom: 20,
    },
    catHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        backgroundColor: '#fff',
        marginTop: 4,
    },
    catIconContainer: {
        marginRight: 8,
    },
    catTitle: {
        fontSize: responsiveWidth(13),
        fontWeight: '800',
        color: theme.colors.primary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    inputLabelContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 16,
    },
    inputBullet: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: theme.colors.outline,
        marginRight: 10,
    },
    inputLabel: {
        fontSize: responsiveWidth(14),
        color: theme.colors.text,
        fontWeight: '500',
        lineHeight: 20,
    },
    percentageInput: {
        width: 85,
        height: 38,
        backgroundColor: '#fff',
        fontSize: responsiveWidth(13),
    },
    actions: {
        padding: 16,
        backgroundColor: '#fafafa',
    },
    footerBtn: {
        borderRadius: 10,
        height: 40,
        justifyContent: 'center',
        flex: 1,
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    loadingText: {
        marginTop: 12,
        color: theme.colors.text,
        fontWeight: '600',
        fontSize: responsiveWidth(13),
    }
});

export default memo(DefectDialog);


