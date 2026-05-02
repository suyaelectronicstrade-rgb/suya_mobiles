import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Divider, Button, TouchableRipple } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../../../../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveRadius } from '../../../../helpers/responsiveStyles';
import { defectCategories } from '../../../../helpers/list';

// Individual Defect Item Component
const DefectItem = memo(({ label, value }) => (
    <View style={localStyles.defectItem}>
        <View style={localStyles.defectNameContainer}>
            <View style={localStyles.bullet} />
            <Text style={localStyles.defectName}>{label}</Text>
        </View>
        <View style={[
            localStyles.valueBadge,
            { backgroundColor: value > 0 ? `${theme.colors.error}15` : `${theme.colors.primary}10` }
        ]}>
            <Text style={[
                localStyles.defectValue,
                { color: value > 0 ? theme.colors.error : theme.colors.primary }
            ]}>
                {value ?? 0}%
            </Text>
        </View>
    </View>
));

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

const DefectsSection = ({ variant, model, defectPercentages, onEditDefects }) => {

    const getDefectReadableName = (defectId) => {
        // Clean up ID (remove brackets/extra info)
        const cleanId = defectId.split(' (')[0];
        const words = cleanId.split('_');
        return words.map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    };

    return (
        <View style={localStyles.container}>
            <Card style={localStyles.card}>
                <View style={localStyles.header}>
                    <View style={localStyles.headerLeft}>
                        <Text style={localStyles.headerTitle}>
                            {model.name}
                        </Text>
                        <Text style={localStyles.headerSubtitle}>
                            {variant.ram} / {variant.storage} • Defect Impact
                        </Text>
                    </View>
                    <Button
                        mode="contained"
                        onPress={onEditDefects}
                        style={localStyles.editButton}
                        labelStyle={localStyles.editButtonLabel}
                        icon="pencil-outline"
                    >
                        Edit
                    </Button>
                </View>

                <View style={localStyles.content}>
                    {Object.entries(defectCategories).map(([category, defectIds], index) => (
                        <View key={category} style={localStyles.categorySection}>
                            <View style={localStyles.categoryHeader}>
                                <View style={localStyles.categoryIconBg}>
                                    <MaterialCommunityIcons
                                        name={CATEGORY_ICONS[category] || "dots-horizontal"}
                                        size={18}
                                        color={theme.colors.primary}
                                    />
                                </View>
                                <Text style={localStyles.categoryTitle}>{category}</Text>
                            </View>

                            <View style={localStyles.defectsGrid}>
                                {defectIds.map(defectId => (
                                    <DefectItem
                                        key={defectId}
                                        label={getDefectReadableName(defectId)}
                                        value={defectPercentages[defectId]}
                                    />
                                ))}
                            </View>

                            {index < Object.keys(defectCategories).length - 1 && (
                                <Divider style={localStyles.sectionDivider} />
                            )}
                        </View>
                    ))}
                </View>

                <View style={localStyles.footer}>
                    <MaterialCommunityIcons name="information-outline" size={14} color={theme.colors.textSecondary} />
                    <Text style={localStyles.footerText}>
                        Percentages represent the reduction in device value for each defect.
                    </Text>
                </View>
            </Card>
        </View>
    );
};

const localStyles = StyleSheet.create({
    container: {
        paddingHorizontal: responsivePadding(16),
        paddingVertical: responsivePadding(8),
    },
    card: {
        borderRadius: responsiveRadius(20),
        backgroundColor: theme.colors.surface,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: responsivePadding(20),
        backgroundColor: `${theme.colors.primary}05`,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.outline,
    },
    headerLeft: {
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
        marginTop: 2,
        fontWeight: '500',
    },
    editButton: {
        borderRadius: responsiveRadius(10),
        height: 36,
        justifyContent: 'center',
    },
    editButtonLabel: {
        fontSize: responsiveWidth(12),
        fontWeight: '700',
        marginVertical: 0,
    },
    content: {
        padding: responsivePadding(16),
    },
    categorySection: {
        marginBottom: 8,
    },
    categoryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        marginTop: 4,
    },
    categoryIconBg: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: `${theme.colors.primary}12`,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    categoryTitle: {
        fontSize: responsiveWidth(15),
        fontWeight: '700',
        color: theme.colors.text,
        letterSpacing: -0.2,
    },
    defectsGrid: {
        paddingLeft: 4,
    },
    defectItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    defectNameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    bullet: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: theme.colors.outline,
        marginRight: 8,
    },
    defectName: {
        fontSize: responsiveWidth(14),
        color: theme.colors.text,
        fontWeight: '500',
    },
    valueBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        minWidth: 45,
        alignItems: 'center',
    },
    defectValue: {
        fontSize: responsiveWidth(12),
        fontWeight: '800',
    },
    sectionDivider: {
        marginVertical: 16,
        opacity: 0.5,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: responsivePadding(16),
        backgroundColor: '#fafafa',
        borderTopWidth: 1,
        borderTopColor: theme.colors.outline,
        gap: 6,
    },
    footerText: {
        fontSize: responsiveWidth(11),
        color: theme.colors.textSecondary,
        fontWeight: '500',
        flex: 1,
    }
});

export default memo(DefectsSection);