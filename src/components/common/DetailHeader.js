import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveMargin } from '../../helpers/responsiveStyles';

const DetailHeader = ({ title, onBackPress, rightButtons = [], subtitle, rightComponent }) => {
    return (
        <View style={styles.header}>
            <View style={styles.leftContainer}>
                <TouchableOpacity onPress={onBackPress} style={styles.backButton} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Icon name="arrow-left" size={24} color={theme.colors.primary} />
                </TouchableOpacity>
                <View style={styles.titleContainer}>
                    <Text numberOfLines={1} style={styles.headerTitle}>{title}</Text>
                    {subtitle && (
                        <Text numberOfLines={1} style={styles.subtitle}>{subtitle}</Text>
                    )}
                </View>
            </View>
            <View style={styles.rightButtonsContainer}>
                {rightComponent}
                {rightButtons.map((button, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={button.onPress}
                        style={styles.iconButton}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Icon name={button.icon} size={24} color={theme.colors.primary} />
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: responsivePadding(16),
        paddingVertical: responsivePadding(12),
        backgroundColor: '#FFFFFF',
    },
    leftContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    backButton: {
        padding: 4,
        marginRight: responsiveMargin(12),
    },
    titleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: responsiveWidth(18),
        fontWeight: '700',
        color: '#1A1A1A',
        includeFontPadding: false,
    },
    subtitle: {
        fontSize: responsiveWidth(12),
        color: '#868E96',
        marginTop: 2,
        includeFontPadding: false,
    },
    rightButtonsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconButton: {
        padding: 4,
        marginLeft: responsiveMargin(12),
    },
});

export default DetailHeader;
