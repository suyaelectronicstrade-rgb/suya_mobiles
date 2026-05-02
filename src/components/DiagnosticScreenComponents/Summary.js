import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Text as PaperText, Button, List, IconButton, TextInput } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import theme from '../../helpers/theme';

const Summary = ({
  deviceDiagnostics,
  selections,
  modelName,
  variant,
  image,
  estimatedPrice: estimatedPriceProp,
  defectPercentages = {},
  onPlaceOrder,
  orderSuccess,
  onDirectConfirm }) => {

  const basePriceFromRoute = Number(estimatedPriceProp) || 0;


  const [expandedSections, setExpandedSections] = useState({
    generalIssues: true, // Start expanded for visibility
    screenIssues: false,
    bodyIssues: false,
    functionalIssues: false,
    additionalBenefits: false
  });
  const [storeId, setStoreId] = useState('');
  const [storeIdError, setStoreIdError] = useState('');
  const [manualDefectMessage, setManualDefectMessage] = useState('');
  const [requestAdminReview, setRequestAdminReview] = useState(false);

  const toggleSection = (sectionName) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionName]: !prev[sectionName]
    }));
  };

  const calculateFinalPrice = () => {
    const basePrice = basePriceFromRoute;
    let deductions = 0;
    let bonuses = 0;

    const generalQuestionIds = ['call_functionality', 'touch_screen', 'original_screen'];
    generalQuestionIds.forEach(id => {
      if (selections[id] === false && defectPercentages[id]) {
        deductions += basePrice * (Number(defectPercentages[id]) / 100);
      }
    });

    const bonusItems = ['warranty', 'gst_bill', 'original_box', 'original_charger'];
    bonusItems.forEach(id => {
      if (selections[id] === true && defectPercentages[id]) {
        bonuses += basePrice * (Number(defectPercentages[id]) / 100);
      }
    });

    Object.entries(selections).forEach(([id, value]) => {
      if (value === true &&
        defectPercentages[id] &&
        !bonusItems.includes(id) &&
        !generalQuestionIds.includes(id)) {
        deductions += basePrice * (Number(defectPercentages[id]) / 100);
      }
    });

    return {
      deductions: Math.min(deductions, basePrice),
      bonuses,
      finalPrice: Math.max(0, basePrice - deductions + bonuses)
    };
  };

  const organizeDefects = () => {
    const defects = {
      generalIssues: [],
      screenIssues: [],
      bodyIssues: [],
      functionalIssues: [],
      bonuses: []
    };

    const { deductions, bonuses } = calculateFinalPrice();
    const basePrice = Number(basePriceFromRoute) || 0;

    const addDefect = (id, label, percentage) => {
      const value = basePrice * (Number(percentage) / 100);
      const defectInfo = { id, label, value };

      if (id.startsWith('screen_') || id.includes('dead_pixels') ||
        id.includes('visible_lines') || id.includes('discoloration')) {
        defects.screenIssues.push(defectInfo);
      } else if (id.startsWith('body_') || id.includes('panel_') ||
        id.includes('device_bent')) {
        defects.bodyIssues.push(defectInfo);
      } else if (deviceDiagnostics.functionalProblems.options.some(opt => opt.id === id)) {
        defects.functionalIssues.push(defectInfo);
      } else if (['warranty', 'gst_bill', 'original_box', 'original_charger'].includes(id)) {
        defects.bonuses.push({ ...defectInfo, isBonus: true });
      } else {
        defects.generalIssues.push(defectInfo);
      }
    };

    Object.entries(selections).forEach(([id, value]) => {
      if (value === true && defectPercentages[id]) {
        const label = getDefectLabel(id);
        addDefect(id, label, defectPercentages[id]);
      }
    });

    return {
      defects,
      totalDeductions: deductions,
      totalBonuses: bonuses,
      finalPrice: Math.max(0, basePrice - deductions + bonuses)
    };
  };

  const getDefectLabel = (defectId) => {
    const findInSection = (section) => {
      if (section.options) {
        const option = section.options.find(opt => opt.id === defectId);
        if (option) return option.label;
      }
      if (section.sections) {
        for (const subsection of section.sections) {
          const label = findInSection(subsection);
          if (label) return label;
        }
      }
      return null;
    };

    for (const key in deviceDiagnostics) {
      if (typeof deviceDiagnostics[key] === 'object') {
        const label = findInSection(deviceDiagnostics[key]);
        if (label) return label;
      }
    }
    return defectId;
  };

  const generalQuestionLabels = {
    call_functionality: 'Call functionality - No',
    touch_screen: 'Touch screen issues',
    original_screen: 'Non-original screen',
    warranty: 'Under Manufacturer Warranty',
    gst_bill: 'GST Bill available'
  };

  const getAllSelectedDefects = () => {
    const selectedDefects = {
      generalQuestions: [],
      screenDefects: [],
      bodyDefects: [],
      functionalDefects: [],
      bonusItems: []
    };

    const generalQuestionIds = ['call_functionality', 'touch_screen', 'original_screen'];
    generalQuestionIds.forEach(id => {
      if (selections[id] === false) {
        selectedDefects.generalQuestions.push({
          id,
          label: generalQuestionLabels[id] || getDefectLabel(id),
          isGeneralIssue: true
        });
      }
    });

    Object.entries(selections).forEach(([id, value]) => {
      if (value === true) {
        const defectInfo = { id, label: getDefectLabel(id) };
        if (['original_box', 'original_charger', 'warranty', 'gst_bill'].includes(id)) {
          selectedDefects.bonusItems.push(defectInfo);
        } else if (!generalQuestionIds.includes(id)) {
          if (id.startsWith('screen_') || id.includes('dead_pixels') ||
            id.includes('visible_lines') || id.includes('discoloration')) {
            selectedDefects.screenDefects.push(defectInfo);
          } else if (id.startsWith('body_') || id.includes('panel_')) {
            selectedDefects.bodyDefects.push(defectInfo);
          } else if (deviceDiagnostics.functionalProblems?.options?.some(opt => opt.id === id)) {
            selectedDefects.functionalDefects.push(defectInfo);
          }
        }
      }
    });

    return selectedDefects;
  };

  const organized = organizeDefects();
  const [localLoading, setLocalLoading] = useState(false);

  const minPrice = Number(variant?.minPrice) || 0;
  const calculatedPrice = Math.round(organized.finalPrice);
  const finalEstimatedPrice = Math.max(calculatedPrice, minPrice);
  const isMinPriceApplied = minPrice > calculatedPrice && minPrice > 0;

  const handleSubmitForAnalysis = () => {
    setStoreIdError('');

    const defectDetails = {
      defectsSummary: organized.defects,
      totalDefects: {
        screenIssues: organized.defects.screenIssues.length,
        bodyIssues: organized.defects.bodyIssues.length,
        functionalIssues: organized.defects.functionalIssues.length,
        total: Object.values(organized.defects).reduce((sum, arr) =>
          sum + (arr.filter(d => !d.isBonus).length), 0)
      },
      totalDeduction: organized.totalDeductions,
      totalBonus: organized.totalBonuses,
      finalPrice: finalEstimatedPrice,
      manualDefectMessage: manualDefectMessage.trim()
    };

    const orderData = {
      defectDetails,
      storeId: storeId.trim(),
      requestAdminReview
    };
    if (manualDefectMessage.trim()) {
      orderData.manualDefectMessage = manualDefectMessage.trim();
    }

    if (!requestAdminReview) {
      setLocalLoading(true);
      onDirectConfirm({
        ...orderData,
        onSuccess: (info) => {
          setLocalLoading(false);
          // Automatically redirect to orders instead of staying on summary
          orderSuccess(info);
        },
        onError: () => setLocalLoading(false)
      });
    } else {
      onPlaceOrder(orderData);
    }
  };

  const selectedDefects = getAllSelectedDefects();

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.summaryContainer}>
          <Text style={styles.summaryTitle}>Diagnostic Summary</Text>

          <View style={styles.deviceCard}>
            <FastImage
              source={{ uri: image, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
              style={styles.deviceImage}
              resizeMode={FastImage.resizeMode.contain}
            />
            <PaperText variant="titleLarge" style={styles.modelTitle}>{modelName}</PaperText>
            <Text style={styles.variantLabel}>
              {variant?.ram ? `${variant.ram} | ` : ''}
              {variant?.storage}
            </Text>

            <View style={styles.priceHighlightContainer}>
              <Text style={styles.priceHighlightLabel}>Expert Valuation Quote</Text>
              <Text style={styles.priceHighlightValue}>₹{finalEstimatedPrice.toLocaleString('en-IN')}</Text>
              <View style={styles.priceHighlightBadge}>
                <IconButton
                  icon={isMinPriceApplied ? "star-circle" : "shield-check"}
                  size={16}
                  iconColor={isMinPriceApplied ? theme.colors.success : theme.colors.primary}
                  style={{ margin: 0 }}
                />
                <Text style={[
                  styles.priceHighlightBadgeText,
                  isMinPriceApplied && { color: theme.colors.success, fontWeight: '700' }
                ]}>
                  {isMinPriceApplied ? "Special Minimum Value Applied" : "Professionally Calculated"}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <View style={{ padding: 16 }}>
              <PaperText variant="titleMedium" style={[styles.cardTitle, { marginBottom: 12 }]}>Order Details</PaperText>

              <TextInput
                label="Preferred Pickup Store (Optional)"
                value={storeId}
                onChangeText={setStoreId}
                mode="outlined"
                style={styles.input}
                outlineColor="#E0E0E0"
                activeOutlineColor={theme.colors.primary}
              />
              {!!storeIdError && <Text style={styles.errorText}>{storeIdError}</Text>}

              <TextInput
                label="Additional Comments (Optional)"
                value={manualDefectMessage}
                onChangeText={setManualDefectMessage}
                multiline
                numberOfLines={3}
                mode="outlined"
                style={[styles.input, { minHeight: 80 }]}
                outlineColor="#E0E0E0"
                activeOutlineColor={theme.colors.primary}
              />
            </View>

            <View style={styles.reviewOptionContainer}>
              <View style={styles.reviewOptionHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewOptionTitle}>Request Manual Review</Text>
                  <Text style={styles.reviewOptionSubtitle}>Think the price is low? Ask an expert to review your device condition.</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setRequestAdminReview(!requestAdminReview)}
                  style={[styles.checkboxBase, requestAdminReview && styles.checkboxChecked]}
                >
                  {requestAdminReview && <IconButton icon="check" size={16} iconColor="#FFF" style={{ margin: 0 }} />}
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.summarySection}>
            <Text style={styles.summaryHeading}>Device Condition</Text>

            {selectedDefects.generalQuestions.length > 0 && (
              <View style={styles.sectionHeader}>
                <TouchableOpacity
                  style={styles.sectionHeaderContent}
                  onPress={() => toggleSection('generalIssues')}
                >
                  <Text style={[styles.sectionTitle, { flex: 1, marginBottom: 0 }]}>Basic Issues</Text>
                  <IconButton
                    icon={expandedSections.generalIssues ? "chevron-up" : "chevron-down"}
                    size={20}
                    iconColor={theme.colors.primary}
                  />
                </TouchableOpacity>
                {expandedSections.generalIssues && (
                  <View style={styles.sectionContent}>
                    {selectedDefects.generalQuestions.map((defect, index) => (
                      <List.Item
                        key={index}
                        title={defect.label}
                        titleStyle={{ fontSize: 14, fontWeight: '500' }}
                        left={props => <List.Icon {...props} color={theme.colors.error} icon="alert-circle-outline" />}
                      />
                    ))}
                  </View>
                )}
              </View>
            )}

            {organized.defects.screenIssues.length > 0 && (
              <View style={styles.sectionHeader}>
                <TouchableOpacity
                  style={styles.sectionHeaderContent}
                  onPress={() => toggleSection('screenIssues')}
                >
                  <Text style={[styles.sectionTitle, { flex: 1, marginBottom: 0 }]}>Screen Condition</Text>
                  <IconButton
                    icon={expandedSections.screenIssues ? "chevron-up" : "chevron-down"}
                    size={20}
                  />
                </TouchableOpacity>
                {expandedSections.screenIssues && (
                  <View style={styles.sectionContent}>
                    {organized.defects.screenIssues.map(defect => (
                      <List.Item
                        key={defect.id}
                        title={defect.label}
                        titleStyle={{ fontSize: 14, fontWeight: '500' }}
                        left={props => <List.Icon {...props} color={theme.colors.error} icon="cellphone-screenshot" />}
                      />
                    ))}
                  </View>
                )}
              </View>
            )}

            {organized.defects.bodyIssues.length > 0 && (
              <View style={styles.sectionHeader}>
                <TouchableOpacity
                  style={styles.sectionHeaderContent}
                  onPress={() => toggleSection('bodyIssues')}
                >
                  <Text style={[styles.sectionTitle, { flex: 1, marginBottom: 0 }]}>Body & Panel</Text>
                  <IconButton
                    icon={expandedSections.bodyIssues ? "chevron-up" : "chevron-down"}
                    size={20}
                  />
                </TouchableOpacity>
                {expandedSections.bodyIssues && (
                  <View style={styles.sectionContent}>
                    {organized.defects.bodyIssues.map(defect => (
                      <List.Item
                        key={defect.id}
                        title={defect.label}
                        titleStyle={{ fontSize: 14, fontWeight: '500' }}
                        left={props => <List.Icon {...props} color={theme.colors.error} icon="cellphone-iphone" />}
                      />
                    ))}
                  </View>
                )}
              </View>
            )}

            {organized.defects.functionalIssues.length > 0 && (
              <View style={styles.sectionHeader}>
                <TouchableOpacity
                  style={styles.sectionHeaderContent}
                  onPress={() => toggleSection('functionalIssues')}
                >
                  <Text style={[styles.sectionTitle, { flex: 1, marginBottom: 0 }]}>Hardware Functions</Text>
                  <IconButton
                    icon={expandedSections.functionalIssues ? "chevron-up" : "chevron-down"}
                    size={20}
                  />
                </TouchableOpacity>
                {expandedSections.functionalIssues && (
                  <View style={styles.sectionContent}>
                    {organized.defects.functionalIssues.map(defect => (
                      <List.Item
                        key={defect.id}
                        title={defect.label}
                        titleStyle={{ fontSize: 14, fontWeight: '500' }}
                        left={props => <List.Icon {...props} color={theme.colors.error} icon="cog-outline" />}
                      />
                    ))}
                  </View>
                )}
              </View>
            )}

            {selectedDefects.bonusItems.length > 0 && (
              <View style={styles.sectionHeader}>
                <TouchableOpacity
                  style={styles.sectionHeaderContent}
                  onPress={() => toggleSection('additionalBenefits')}
                >
                  <Text style={[styles.sectionTitle, { flex: 1, marginBottom: 0 }]}>Included Accessories</Text>
                  <IconButton
                    icon={expandedSections.additionalBenefits ? "chevron-up" : "chevron-down"}
                    size={20}
                  />
                </TouchableOpacity>
                {expandedSections.additionalBenefits && (
                  <View style={styles.sectionContent}>
                    {selectedDefects.bonusItems.map((defect, index) => (
                      <List.Item
                        key={`${defect.id}-${index}`}
                        title={defect.label}
                        titleStyle={{ fontSize: 14, fontWeight: '600', color: theme.colors.success }}
                        left={props => <List.Icon {...props} color={theme.colors.success} icon="check-decagram" />}
                      />
                    ))}
                  </View>
                )}
              </View>
            )}
          </View>

          {selections.deviceImages?.length > 0 && (
            <View style={[styles.summarySection, { marginTop: -20 }]}>
              <Text style={styles.summaryHeading}>Device Photos</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.imagesScrollView}
              >
                {selections.deviceImages.map((image, index) => (
                  image && (
                    <View key={index} style={styles.imageContainer}>
                      <FastImage
                        source={{ uri: image.path, priority: FastImage.priority.normal, cache: FastImage.cacheControl.immutable }}
                        style={styles.devicePhotoThumbnail}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                      <Text style={styles.imageLabel}>
                        {['Front', 'Back', 'Top', 'Bottom', 'Left', 'Right'][index]}
                      </Text>
                    </View>
                  )
                ))}
              </ScrollView>
            </View>
          )}

        </View>
      </ScrollView>

      <View style={styles.summaryFooter}>
        <Button
          mode="contained"
          style={[styles.sellButton, requestAdminReview && { backgroundColor: theme.colors.accent }]}
          labelStyle={styles.nextButtonLabel}
          onPress={handleSubmitForAnalysis}
          loading={localLoading}
          disabled={localLoading}
          icon={requestAdminReview ? "account-search" : "check-circle"}
        >
          {requestAdminReview ? "Request Expert Review" : "Confirm & Place Order"}
        </Button>
      </View>
    </View>
  );
};


export default Summary;
