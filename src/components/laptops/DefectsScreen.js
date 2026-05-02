import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, ScrollView } from 'react-native';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveRadius, responsiveMargin, responsiveHeight } from '../../helpers/responsiveStyles';
import CView from '../common/CView';

const defectsList = [
  // Display Issues
  { id: 'broken_screen', name: 'Broken/Cracked Screen', category: 'Display', severity: 'high', icon: '' },
  { id: 'dead_pixels', name: 'Dead Pixels', category: 'Display', severity: 'medium', icon: '' },
  { id: 'screen_flickering', name: 'Screen Flickering', category: 'Display', severity: 'medium', icon: '' },
  { id: 'dim_display', name: 'Dim/Dark Display', category: 'Display', severity: 'medium', icon: '' },
  { id: 'color_distortion', name: 'Color Distortion', category: 'Display', severity: 'low', icon: '' },

  // Power & Battery
  { id: 'battery_issue', name: 'Battery Drain/Won\'t Hold Charge', category: 'Power', severity: 'high', icon: '' },
  { id: 'charging_port', name: 'Charging Port Issues', category: 'Power', severity: 'high', icon: '' },
  { id: 'power_button', name: 'Power Button Not Working', category: 'Power', severity: 'medium', icon: '' },
  { id: 'adapter_issues', name: 'Charger/Adapter Problems', category: 'Power', severity: 'medium', icon: '' },

  // Input Devices
  { id: 'keyboard_fault', name: 'Keyboard Keys Not Working', category: 'Input', severity: 'high', icon: '' },
  { id: 'sticky_keys', name: 'Sticky/Unresponsive Keys', category: 'Input', severity: 'medium', icon: '' },
  { id: 'trackpad_issue', name: 'Trackpad/Mouse Issues', category: 'Input', severity: 'medium', icon: '' },
  { id: 'touchscreen_fault', name: 'Touchscreen Not Working', category: 'Input', severity: 'high', icon: '' },

  // Hardware Issues
  { id: 'overheating', name: 'Overheating Issues', category: 'Hardware', severity: 'high', icon: '' },
  { id: 'fan_noise', name: 'Loud Fan Noise', category: 'Hardware', severity: 'medium', icon: '' },
  { id: 'slow_performance', name: 'Slow Performance', category: 'Hardware', severity: 'medium', icon: '' },
  { id: 'memory_issues', name: 'RAM/Memory Problems', category: 'Hardware', severity: 'high', icon: '' },
  { id: 'storage_failure', name: 'Hard Drive/SSD Issues', category: 'Hardware', severity: 'high', icon: '' },

  // Audio & Connectivity
  { id: 'speaker_issues', name: 'Speaker/Audio Problems', category: 'Audio', severity: 'medium', icon: '' },
  { id: 'microphone_fault', name: 'Microphone Not Working', category: 'Audio', severity: 'medium', icon: '' },
  { id: 'wifi_issues', name: 'WiFi Connectivity Problems', category: 'Connectivity', severity: 'medium', icon: '' },
  { id: 'bluetooth_fault', name: 'Bluetooth Not Working', category: 'Connectivity', severity: 'low', icon: '' },
  { id: 'usb_ports', name: 'USB Ports Not Working', category: 'Connectivity', severity: 'medium', icon: '' },

  // Physical Damage
  { id: 'body_scratch', name: 'Body Scratches/Dents', category: 'Physical', severity: 'low', icon: '' },
  { id: 'hinge_problem', name: 'Hinge Issues/Loose Screen', category: 'Physical', severity: 'medium', icon: '' },
  { id: 'missing_parts', name: 'Missing Keys/Parts', category: 'Physical', severity: 'medium', icon: '' },
  { id: 'water_damage', name: 'Water/Liquid Damage', category: 'Physical', severity: 'high', icon: '' },

  // Software Issues
  { id: 'os_corruption', name: 'Operating System Issues', category: 'Software', severity: 'medium', icon: '' },
  { id: 'virus_malware', name: 'Virus/Malware Infection', category: 'Software', severity: 'medium', icon: '' },
  { id: 'driver_issues', name: 'Driver Problems', category: 'Software', severity: 'low', icon: '' },
];

export default function DefectsScreen({ navigation, route }) {
  const { model, specs, images } = route.params;
  const [selected, setSelected] = useState({});
  const [expandedDefect, setExpandedDefect] = useState(null);

  const toggleDefect = (defectId) => {
    if (selected[defectId]) {
      // Remove defect
      const newSelected = { ...selected };
      delete newSelected[defectId];
      setSelected(newSelected);
      setExpandedDefect(null);
    } else {
      // Add defect and expand for severity selection
      setExpandedDefect(defectId);
    }
  };

  const selectSeverity = (defectId, severity) => {
    setSelected(prev => ({
      ...prev,
      [defectId]: severity
    }));
    setExpandedDefect(null);
  };

  const getSelectedDefects = () => {
    return Object.entries(selected).map(([defectId, severity]) => {
      const defect = defectsList.find(d => d.id === defectId);
      return {
        ...defect,
        selectedSeverity: severity
      };
    });
  };

  const groupedDefects = defectsList.reduce((acc, defect) => {
    if (!acc[defect.category]) {
      acc[defect.category] = [];
    }
    acc[defect.category].push(defect);
    return acc;
  }, {});

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return theme.colors.error;
      case 'medium': return theme.colors.warning;
      case 'low': return theme.colors.success;
      default: return '#666';
    }
  };

  return (
    <CView edges={['bottom', 'top', 'left', 'right']} style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Known Issues & Defects</Text>
        <Text style={styles.subtitle}>Select all issues that apply to your {model}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Be Honest About Issues</Text>
          <Text style={styles.infoText}>
            Selecting known defects helps us provide accurate pricing. Don't worry - we buy laptops in any condition!
          </Text>
        </View>

        {/* Selected Count */}
        {Object.keys(selected).length > 0 && (
          <View style={styles.selectedCard}>
            <Text style={styles.selectedTitle}>
              ✅ {Object.keys(selected).length} issue{Object.keys(selected).length > 1 ? 's' : ''} selected
            </Text>
            <Text style={styles.selectedText}>
              {getSelectedDefects().map(d => `${d.name} (${d.selectedSeverity})`).join(', ')}
            </Text>
          </View>
        )}

        {/* Defects by Category */}
        {Object.entries(groupedDefects).map(([category, defects]) => (
          <View key={category} style={styles.categorySection}>
            <Text style={styles.categoryTitle}>{category} Issues</Text>
            {defects.map((defect) => (
              <View key={defect.id}>
                <TouchableOpacity
                  onPress={() => toggleDefect(defect.id)}
                  style={[
                    styles.defectCard,
                    selected[defect.id] && styles.selectedDefectCard,
                    expandedDefect === defect.id && styles.expandedDefectCard
                  ]}
                  activeOpacity={0.7}
                >
                  <View style={styles.defectContent}>
                    <View style={styles.defectLeft}>
                      <Text style={styles.defectIcon}>{defect.icon}</Text>
                      <View style={styles.defectInfo}>
                        <Text style={[
                          styles.defectText,
                          selected[defect.id] && styles.selectedDefectText
                        ]}>
                          {defect.name}
                        </Text>
                        {selected[defect.id] && (
                          <View style={styles.severityContainer}>
                            <View style={[
                              styles.severityBadge,
                              { backgroundColor: getSeverityColor(selected[defect.id]) }
                            ]}>
                              <Text style={styles.severityText}>
                                {selected[defect.id].toUpperCase()}
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    </View>
                    {selected[defect.id] && (
                      <View style={styles.checkmark}>
                        <Text style={styles.checkmarkText}>✓</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>

                {/* Severity Selection */}
                {expandedDefect === defect.id && (
                  <View style={styles.severitySelector}>
                    <Text style={styles.severitySelectorTitle}>Select severity level:</Text>
                    <View style={styles.severityOptions}>
                      {['low', 'medium', 'high'].map((severity) => (
                        <TouchableOpacity
                          key={severity}
                          style={[
                            styles.severityOption,
                            { borderColor: getSeverityColor(severity) }
                          ]}
                          onPress={() => selectSeverity(defect.id, severity)}
                          activeOpacity={0.7}
                        >
                          <View style={[
                            styles.severityOptionBadge,
                            { backgroundColor: getSeverityColor(severity) }
                          ]}>
                            <Text style={styles.severityOptionText}>
                              {severity.toUpperCase()}
                            </Text>
                          </View>
                          <Text style={styles.severityDescription}>
                            {severity === 'low' && 'Minor issue, doesn\'t affect usage'}
                            {severity === 'medium' && 'Noticeable but manageable'}
                            {severity === 'high' && 'Significantly impacts functionality'}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            ))}
          </View>
        ))}

        {/* No Issues Option */}
        <View style={styles.categorySection}>
          <TouchableOpacity
            onPress={() => {
              setSelected({});
              setExpandedDefect(null);
            }}
            style={[
              styles.noIssuesCard,
              Object.keys(selected).length === 0 && styles.selectedNoIssuesCard
            ]}
            activeOpacity={0.7}
          >
            <View style={styles.defectContent}>
              <View style={styles.defectLeft}>
                <Text style={styles.defectIcon}>✨</Text>
                <View style={styles.defectInfo}>
                  <Text style={[
                    styles.defectText,
                    Object.keys(selected).length === 0 && styles.selectedDefectText
                  ]}>
                    No Issues - Laptop in Perfect Condition
                  </Text>
                </View>
              </View>
              {Object.keys(selected).length === 0 && (
                <View style={styles.checkmark}>
                  <Text style={styles.checkmarkText}>✓</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Next Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.nextButton}
          onPress={() => navigation.navigate('BuyerQuestionsScreen', {
            model,
            specs,
            defects: getSelectedDefects().map(d => ({
              name: d.name,
              severity: d.selectedSeverity,
              category: d.category
            })),
            images
          })}
          activeOpacity={0.8}
        >
          <Text style={styles.nextButtonText}>
            Continue to Questions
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
  infoCard: {
    backgroundColor: theme.colors.success.light,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    marginTop: responsiveMargin(16),
    marginBottom: responsiveMargin(16),
    borderWidth: 1,
    borderColor: theme.colors.success,
  },
  infoTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(8),
  },
  infoText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text.secondary,
    lineHeight: responsiveHeight(20),
  },
  selectedCard: {
    backgroundColor: theme.colors.badge.background,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    marginBottom: responsiveMargin(16),
    borderWidth: 1,
    borderColor: theme.colors.badge.text,
  },
  selectedTitle: {
    fontSize: responsiveWidth(14),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(8),
  },
  selectedText: {
    fontSize: responsiveWidth(13),
    color: theme.colors.text.secondary,
    lineHeight: responsiveHeight(18),
  },
  categorySection: {
    marginBottom: responsiveMargin(20),
  },
  categoryTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(12),
    paddingLeft: responsivePadding(4),
  },
  defectCard: {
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
  selectedDefectCard: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
    elevation: 2,
    shadowOpacity: 0.15,
    backgroundColor: theme.colors.badge.background,
  },
  noIssuesCard: {
    backgroundColor: theme.colors.success.light,
    marginBottom: responsiveMargin(8),
    borderRadius: responsiveRadius(8),
    elevation: 1,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: theme.colors.success,
  },
  selectedNoIssuesCard: {
    borderColor: theme.colors.success,
    borderWidth: 2,
    elevation: 2,
    shadowOpacity: 0.15,
    backgroundColor: theme.colors.success.light,
  },
  defectContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: responsivePadding(16),
    backgroundColor: '#ffffff',
  },
  defectLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  defectIcon: {
    fontSize: responsiveWidth(20),
    marginRight: responsiveMargin(12),
  },
  defectInfo: {
    flex: 1,
  },
  defectText: {
    fontSize: responsiveWidth(16),
    color: theme.colors.text.primary,
    fontWeight: '400',
    marginBottom: responsiveMargin(4),
  },
  selectedDefectText: {
    color: theme.colors.primary,
    fontWeight: '500',
  },
  severityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  severityBadge: {
    paddingHorizontal: responsivePadding(8),
    paddingVertical: responsivePadding(2),
    borderRadius: responsiveRadius(12),
  },
  severityText: {
    fontSize: responsiveWidth(10),
    color: theme.colors.background,
    fontWeight: '600',
  },
  expandedDefectCard: {
    borderColor: theme.colors.info,
    borderWidth: 2,
    backgroundColor: theme.colors.badge.background,
  },
  severitySelector: {
    backgroundColor: theme.colors.card.background,
    marginBottom: responsiveMargin(8),
    borderRadius: responsiveRadius(8),
    padding: responsivePadding(16),
    borderWidth: 1,
    borderColor: theme.colors.info,
    elevation: 2,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  severitySelectorTitle: {
    fontSize: responsiveWidth(14),
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: responsiveMargin(12),
  },
  severityOptions: {
    flexDirection: 'column',
    gap: responsiveMargin(8),
  },
  severityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsivePadding(12),
    borderRadius: responsiveRadius(8),
    borderWidth: 1,
    backgroundColor: theme.colors.background,
  },
  severityOptionBadge: {
    paddingHorizontal: responsivePadding(8),
    paddingVertical: responsivePadding(4),
    borderRadius: responsiveRadius(12),
    marginRight: responsiveMargin(12),
    minWidth: responsiveWidth(60),
    alignItems: 'center',
  },
  severityOptionText: {
    fontSize: responsiveWidth(10),
    color: theme.colors.background,
    fontWeight: '600',
  },
  severityDescription: {
    fontSize: responsiveWidth(13),
    color: theme.colors.text.secondary,
    flex: 1,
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
  nextButtonText: {
    color: theme.colors.background,
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});