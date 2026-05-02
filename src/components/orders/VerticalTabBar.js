import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import theme from '../../helpers/theme';
import {
    responsiveWidth,
    responsiveHeight,
    responsivePadding,
    responsiveRadius
} from '../../helpers/responsiveStyles';

const VerticalTabBar = ({ tabs, activeTab, onTabPress }) => (
    <ScrollView 
        style={styles.container} 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={styles.horizontalContent}
    >
        {tabs.map((tab) => (
            <TouchableOpacity
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && styles.activeTab]}
                onPress={() => onTabPress(tab.key)}
            >
                <View style={styles.tabContent}>
                    <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
                        {tab.title}
                    </Text>
                    {tab.count > 0 && (
                        <View style={[styles.badge, activeTab === tab.key && styles.activeBadge]}>
                            <Text style={[styles.badgeText, activeTab === tab.key && styles.activeBadgeText]}>
                                {tab.count}
                            </Text>
                        </View>
                    )}
                </View>
                {activeTab === tab.key && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
        ))}
    </ScrollView>
);

const styles = StyleSheet.create({
    container: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    horizontalContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: responsivePadding(12),
    },
    tab: {
        paddingVertical: responsiveHeight(12),
        paddingHorizontal: responsiveWidth(16),
        justifyContent: 'center',
        alignItems: 'center',
    },
    tabContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    activeTab: {
        backgroundColor: '#FFFFFF',
    },
    tabText: {
        fontSize: 13,
        color: '#757575',
        fontWeight: '500',
    },
    activeTabText: {
        color: theme.colors.primary,
        fontWeight: '700',
    },
    badge: {
        backgroundColor: '#F5F5F5',
        paddingHorizontal: responsivePadding(6),
        paddingVertical: responsivePadding(2),
        borderRadius: responsiveRadius(10),
        minWidth: 20,
        alignItems: 'center',
        marginLeft: responsiveWidth(6),
    },
    activeBadge: {
        backgroundColor: theme.colors.primary,
    },
    badgeText: {
        fontSize: 10,
        color: '#757575',
        fontWeight: '700',
    },
    activeBadgeText: {
        color: '#FFFFFF',
    },
    activeIndicator: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 3,
        backgroundColor: theme.colors.primary,
        borderTopLeftRadius: 3,
        borderTopRightRadius: 3,
    }
});

export default React.memo(VerticalTabBar);