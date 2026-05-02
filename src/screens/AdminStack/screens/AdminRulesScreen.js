import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Surface, List, Divider, Card, Chip } from 'react-native-paper';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import theme from '../../../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveMargin, responsiveHeight } from '../../../helpers/responsiveStyles';
import CView from '../../../components/common/CView';

const AdminRulesScreen = () => {
  const navigation = useNavigation();
  const { role } = useSelector(state => state.auth);
  const isAdmin = role === 'admin';
  const isSubadmin = role === 'subadmin';

  // Admin Rules
  const adminRules = [
    {
      category: 'User Management',
      rules: [
        'Create, edit, and delete user accounts',
        'Assign roles (admin, subadmin, user)',
        'Manage store ID assignments',
        'View all user profiles and activity',
        'Reset user passwords and access',
        'Monitor user login activity'
      ]
    },
    {
      category: 'Store Management',
      rules: [
        'Create and manage store IDs',
        'Assign store IDs to users',
        'Delete store IDs (when no users assigned)',
        'View all store activities',
        'Manage store-specific settings'
      ]
    },
    {
      category: 'Product Management',
      rules: [
        'Add, edit, and delete products',
        'Manage product categories',
        'Set product prices and availability',
        'Upload product images',
        'Manage product specifications',
        'Control product visibility'
      ]
    },
    {
      category: 'Order Management',
      rules: [
        'View all orders across all stores',
        'Process and approve orders',
        'Cancel or modify orders',
        'Track order status',
        'Generate order reports',
        'Manage refunds and returns'
      ]
    },
    {
      category: 'System Administration',
      rules: [
        'Access system settings',
        'Manage notifications',
        'View system analytics',
        'Generate comprehensive reports',
        'Manage app configurations',
        'Access admin-only features'
      ]
    },
    {
      category: 'Security & Access',
      rules: [
        'Full system access',
        'Manage user permissions',
        'Monitor system security',
        'Access audit logs',
        'Manage data backups',
        'Control API access'
      ]
    }
  ];

  // Subadmin Rules
  const subadminRules = [
    {
      category: 'Store-Specific Management',
      rules: [
        'View orders for assigned store only',
        'Process orders for assigned store',
        'Update order status for store orders',
        'View store-specific analytics',
        'Manage store inventory'
      ]
    },
    {
      category: 'Limited User Management',
      rules: [
        'View user profiles (read-only)',
        'Cannot create or delete users',
        'Cannot assign roles or store IDs',
        'View user activity for assigned store',
        'Cannot modify user permissions'
      ]
    },
    {
      category: 'Product Operations',
      rules: [
        'View product catalog',
        'Update product availability',
        'Cannot add or delete products',
        'Limited product editing capabilities',
        'View product analytics for store'
      ]
    },
    {
      category: 'Order Processing',
      rules: [
        'Process orders for assigned store',
        'Update order status',
        'View order details',
        'Generate store-specific reports',
        'Handle customer inquiries'
      ]
    },
    {
      category: 'Limited System Access',
      rules: [
        'Access store-specific settings',
        'View store analytics',
        'Cannot access system-wide settings',
        'Limited reporting capabilities',
        'Store-specific notifications only'
      ]
    },
    {
      category: 'Restrictions',
      rules: [
        'Cannot manage other stores',
        'Cannot access admin features',
        'Cannot modify system settings',
        'Cannot manage user roles',
        'Cannot access global analytics'
      ]
    }
  ];

  const currentRules = isAdmin ? adminRules : subadminRules;
  const roleTitle = isAdmin ? 'Administrator' : 'Sub Administrator';
  const roleColor = isAdmin ? theme.colors.primary : theme.colors.secondary;

  useEffect(() => {
    navigation.setOptions({
      title: `${roleTitle} Rules`,
      headerStyle: {
        backgroundColor: roleColor,
      },
      headerTintColor: '#FFFFFF',
    });
  }, [navigation, roleTitle, roleColor]);

  const renderRuleCategory = (category, index) => (
    <Surface key={index} style={styles.categoryCard}>
      <View style={styles.categoryHeader}>
        <Text style={styles.categoryTitle}>{category.category}</Text>
        <Chip 
          mode="outlined" 
          textStyle={styles.chipText}
          style={[styles.categoryChip, { borderColor: roleColor }]}
        >
          {category.rules.length} rules
        </Chip>
      </View>
      
      <Divider style={styles.categoryDivider} />
      
      <View style={styles.rulesList}>
        {category.rules.map((rule, ruleIndex) => (
          <List.Item
            key={ruleIndex}
            title={rule}
            titleStyle={styles.ruleText}
            left={props => (
              <List.Icon 
                {...props} 
                icon="check-circle" 
                color={roleColor}
                size={20}
              />
            )}
            style={styles.ruleItem}
          />
        ))}
      </View>
    </Surface>
  );

  return (
    <CView style={styles.mainContainer}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Card */}
        <Surface style={styles.headerCard}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Role-Based Permissions</Text>
            <Text style={styles.headerSubtitle}>
              You are logged in as a {roleTitle.toLowerCase()}
            </Text>
            <Chip 
              mode="contained" 
              textStyle={styles.roleChipText}
              style={[styles.roleChip, { backgroundColor: roleColor }]}
            >
              {roleTitle}
            </Chip>
          </View>
        </Surface>

        {/* Rules Summary */}
        <Surface style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Rules Summary</Text>
          <Text style={styles.summaryText}>
            {isAdmin 
              ? 'As an Administrator, you have full system access and can manage all aspects of the application including users, stores, products, and orders.'
              : 'As a Sub Administrator, you have limited access focused on your assigned store. You can process orders and manage store-specific operations but cannot access system-wide settings.'
            }
          </Text>
        </Surface>

        {/* Rules Categories */}
        <View style={styles.categoriesContainer}>
          {currentRules.map((category, index) => renderRuleCategory(category, index))}
        </View>

        {/* Important Notes */}
        <Surface style={styles.notesCard}>
          <Text style={styles.notesTitle}>Important Notes</Text>
          <List.Item
            title="Security"
            description="All actions are logged and monitored for security purposes"
            left={props => <List.Icon {...props} icon="shield-check" color={theme.colors.primary} />}
            style={styles.noteItem}
          />
          <List.Item
            title="Compliance"
            description="Follow company policies and data protection guidelines"
            left={props => <List.Icon {...props} icon="file-document" color={theme.colors.primary} />}
            style={styles.noteItem}
          />
          <List.Item
            title="Support"
            description="Contact system administrator for access issues or questions"
            left={props => <List.Icon {...props} icon="help-circle" color={theme.colors.primary} />}
            style={styles.noteItem}
          />
        </Surface>
      </ScrollView>
    </CView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  scrollView: {
    flex: 1,
  },

  scrollContentContainer: {
    paddingBottom: responsivePadding(20),
  },

  // Header Card
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    margin: responsiveMargin(16),
  },

  headerContent: {
    padding: responsivePadding(20),
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: '700',
    color: theme.colors.onSurface,
    marginBottom: responsiveMargin(8),
    textAlign: 'center',
  },

  headerSubtitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.onSurfaceVariant,
    marginBottom: responsiveMargin(16),
    textAlign: 'center',
  },

  roleChip: {
    marginTop: responsiveMargin(8),
  },

  roleChipText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // Summary Card
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: responsiveMargin(16),
    marginBottom: responsiveMargin(16),
    padding: responsivePadding(20),
  },

  summaryTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.onSurface,
    marginBottom: responsiveMargin(12),
  },

  summaryText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.onSurfaceVariant,
    lineHeight: 22,
  },

  // Categories Container
  categoriesContainer: {
    paddingHorizontal: responsivePadding(16),
  },

  // Category Card
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: responsiveMargin(16),
  },

  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: responsivePadding(20),
  },

  categoryTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.onSurface,
    flex: 1,
  },

  categoryChip: {
    borderWidth: 1,
  },

  chipText: {
    fontSize: responsiveWidth(12),
    fontWeight: '500',
  },

  categoryDivider: {
    marginHorizontal: responsiveMargin(20),
    backgroundColor: theme.colors.outlineVariant,
  },

  rulesList: {
    paddingBottom: responsivePadding(8),
  },

  ruleItem: {
    paddingHorizontal: responsivePadding(20),
    paddingVertical: responsivePadding(8),
    minHeight: 48,
  },

  ruleText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.onSurface,
    lineHeight: 20,
  },

  // Notes Card
  notesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    margin: responsiveMargin(16),
  },

  notesTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.onSurface,
    padding: responsivePadding(20),
    paddingBottom: responsivePadding(8),
  },

  noteItem: {
    paddingHorizontal: responsivePadding(20),
    paddingVertical: responsivePadding(8),
  },
});

export default AdminRulesScreen; 