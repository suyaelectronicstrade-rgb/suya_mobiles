import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StatusBar, Alert } from 'react-native';
import CView from '../../../components/common/CView';
import { ProgressBar, Button, IconButton } from 'react-native-paper';
import deviceDiagnostics from '../../../test/defects';
import { handleNextSection, getDefectScreenSequence } from '../../../utils/navigationHandler';
import GeneralQuestions from '../../../components/DiagnosticScreenComponents/GeneralQuestions';
import DefectsSelection from '../../../components/DiagnosticScreenComponents/DefectsSelection';
import ScreenPhysicalCondition from '../../../components/DiagnosticScreenComponents/ScreenPhysicalCondition';
import ScreenDefectsDetails from '../../../components/DiagnosticScreenComponents/ScreenDefectsDetails';
import BodyDefectsScratches from '../../../components/DiagnosticScreenComponents/BodyDefectsScratches';
import BodyDefectsPanels from '../../../components/DiagnosticScreenComponents/BodyDefectsPanels';
import FunctionalAndAccessories from '../../../components/DiagnosticScreenComponents/FunctionalAndAccessories';
import Summary from '../../../components/DiagnosticScreenComponents/Summary';
import WarrantyAndBill from '../../../components/DiagnosticScreenComponents/WarrantyAndBill';
import DeviceImageUpload from '../../../components/DiagnosticScreenComponents/DeviceImageUpload';
import { styles } from '../../../styles/DiagnosticScreen.styles';
import theme from '../../../helpers/theme';
import { placeOrder, ORDER_STATUSES } from '../../../../api/orderApi';
import auth from '@react-native-firebase/auth';

const DiagnosticScreen = ({ route, navigation }) => {
  const { modelName, variant, image, estimatedPrice, defectPercentages, deviceType } = route.params;

  const [currentSection, setCurrentSection] = useState('generalQuestions');
  const [selections, setSelections] = useState({});
  const [progress, setProgress] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);
  const [defectSequence, setDefectSequence] = useState([]);
  const [currentDefectIndex, setCurrentDefectIndex] = useState(-1);

  // Core sections that are always present
  const baseSections = [
    'generalQuestions',
    'deviceImages',
    'defectsSelection',
    'functionalAndAccessories',
    'summary'
  ];

  // Calculate dynamic sections and total steps
  useEffect(() => {
    const sequence = getDefectScreenSequence(selections, deviceDiagnostics);
    setDefectSequence(sequence);

    let total = baseSections.length;
    total += sequence.length;
    if (selections.warranty === true) total += 1;

    setTotalSteps(total);
  }, [selections.warranty, currentSection === 'defectsSelection']);

  // Update progress calculation
  useEffect(() => {
    if (totalSteps > 0) {
      const allPossibleSections = [
        'generalQuestions',
        'deviceImages',
        ...(selections.warranty === true ? ['warrantyAndBill'] : []),
        'defectsSelection',
        ...defectSequence,
        'functionalAndAccessories',
        'summary'
      ];

      const currentIndex = allPossibleSections.indexOf(currentSection);
      const step = currentIndex + 1;

      setCurrentStep(step);
      setProgress(step / totalSteps);
    }
  }, [currentSection, totalSteps, defectSequence]);

  const handleSelectionChange = (sectionId, optionId, value) => {
    setSelections(prev => {
      const newSelections = { ...prev };

      // Handle exclusivity for specific diagnostic sections
      const exclusiveSections = ['screenDefectsDetails', 'bodyDefectsPanels', 'screenPhysicalCondition'];

      if (exclusiveSections.includes(sectionId)) {
        const section = deviceDiagnostics[sectionId];
        if (section.sections) {
          const group = section.sections.find(s => s.options.some(opt => opt.id === optionId));
          if (group) {
            group.options.forEach(opt => {
              if (opt.id !== optionId) newSelections[opt.id] = false;
            });
          }
        } else if (section.options) {
          section.options.forEach(opt => {
            if (opt.id !== optionId) newSelections[opt.id] = false;
          });
        }
      }

      newSelections[optionId] = value;
      return newSelections;
    });
  };

  const handleNext = () => {
    if (currentSection === 'generalQuestions') {
      const requiredQuestions = deviceDiagnostics.generalQuestions.map(q => q.id);
      const allAnswered = requiredQuestions.every(qid => selections[qid] !== undefined);
      if (!allAnswered) {
        Alert.alert('Incomplete', 'Please answer all required questions.');
        return;
      }
    }

    const nextSection = handleNextSection(
      currentSection,
      selections,
      deviceDiagnostics,
      defectSequence,
      currentDefectIndex
    );

    if (!nextSection) return;

    if (currentSection === 'defectsSelection') {
      setCurrentDefectIndex(0);
    } else if (defectSequence.includes(currentSection)) {
      setCurrentDefectIndex(prev => prev + 1);
    }

    setCurrentSection(nextSection);
  };

  const handleBack = () => {
    if (currentSection === 'generalQuestions') {
      navigation.goBack();
      return;
    }

    // Determine previous section
    const allPossibleSections = [
      'generalQuestions',
      'deviceImages',
      ...(selections.warranty === true ? ['warrantyAndBill'] : []),
      'defectsSelection',
      ...defectSequence,
      'functionalAndAccessories',
      'summary'
    ];

    const currentIndex = allPossibleSections.indexOf(currentSection);
    if (currentIndex > 0) {
      const previousSection = allPossibleSections[currentIndex - 1];
      setCurrentSection(previousSection);
      if (defectSequence.includes(previousSection)) {
        setCurrentDefectIndex(defectSequence.indexOf(previousSection));
      } else if (previousSection === 'defectsSelection') {
        setCurrentDefectIndex(-1);
      }
    }
  };

  const renderCurrentSection = () => {
    const commonProps = { deviceDiagnostics, selections, handleSelectionChange };

    switch (currentSection) {
      case 'generalQuestions': return <GeneralQuestions {...commonProps} />;
      case 'deviceImages': return <DeviceImageUpload selections={selections} handleSelectionChange={handleSelectionChange} />;
      case 'defectsSelection': return <DefectsSelection {...commonProps} />;
      case 'screenPhysicalCondition': return <ScreenPhysicalCondition {...commonProps} />;
      case 'screenDefectsDetails': return <ScreenDefectsDetails {...commonProps} />;
      case 'bodyDefectsScratches': return <BodyDefectsScratches {...commonProps} />;
      case 'bodyDefectsPanels': return <BodyDefectsPanels {...commonProps} />;
      case 'functionalAndAccessories': return <FunctionalAndAccessories {...commonProps} />;
      case 'warrantyAndBill': return <WarrantyAndBill {...commonProps} />;
      case 'summary':
        return (
          <Summary
            {...commonProps}
            modelName={modelName}
            variant={variant}
            image={image}
            estimatedPrice={estimatedPrice}
            defectPercentages={defectPercentages}
            orderSuccess={(orderInfo) => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'BottomTabs', params: { screen: 'Orders', params: { refresh: true } } }],
              });
            }}
            onDirectConfirm={async (orderData) => {
              try {
                const currentUser = auth().currentUser;
                if (!currentUser) throw new Error('Not logged in');

                const clientRequestId = [
                  currentUser.uid,
                  route.params.modelId || 'm',
                  route.params.variantId || 'v',
                  Date.now()
                ].join('_');

                const fullOrderData = {
                  userId: currentUser.uid,
                  modelId: route.params.modelId,
                  brandId: route.params.brandId,
                  variantId: route.params.variantId,
                  modelName: route.params.modelName,
                  variant: route.params.variant,
                  image: route.params.image,
                  storeId: orderData.storeId,
                  phoneNumber: currentUser.phoneNumber || '',
                  deviceType: route.params.deviceType || 'mobile',
                  defectDetails: {
                    selections,
                    defectPercentages: route.params.defectPercentages,
                    summary: orderData.defectDetails.defectsSummary,
                    statistics: orderData.defectDetails.totalDefects,
                    deductions: orderData.defectDetails.totalDeduction,
                    bonuses: orderData.defectDetails.totalBonus,
                    finalPrice: orderData.defectDetails.finalPrice
                  },
                  estimatedPrice: route.params.estimatedPrice,
                  deviceImages: selections.deviceImages,
                  manualDefectMessage: orderData.manualDefectMessage,
                  clientRequestId,
                  status: ORDER_STATUSES.CONFIRMED,
                  modifiedByAdmin: true
                };

                const order = await placeOrder(fullOrderData);
                if (order) {
                  orderData.onSuccess(order);
                } else {
                  throw new Error('Placement failed');
                }
              } catch (error) {
                console.error('Direct confirm error:', error);
                Alert.alert('Order Failed', error.message || 'Failed to place order');
                orderData.onError();
              }
            }}
            onPlaceOrder={(orderData) => {
              navigation.navigate('OrderConfirmation', {
                ...route.params,
                selections,
                defectDetails: orderData.defectDetails,
                deviceImages: selections.deviceImages,
                storeId: orderData.storeId,
                manualDefectMessage: orderData.manualDefectMessage,
                requestAdminReview: orderData.requestAdminReview,
              });
            }}
          />
        );
      default: return null;
    }
  };

  return (
    <CView
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.container}
      scroll={false}
      statusBarStyle="light-content"
      backgroundColor={theme.colors.primary}
    >

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <IconButton
            icon="chevron-left"
            iconColor='#FFFFFF'
            size={32}
            onPress={handleBack}
          />
        </View>

        <Text style={styles.headerTitle}>Diagnostics</Text>

        <View style={styles.headerRight}>
          <Text style={styles.headerProgress}>
            {currentStep}/{totalSteps}
          </Text>
        </View>
      </View>

      <View style={styles.progressBarContainer}>
        <ProgressBar
          progress={progress}
          color="#FFFFFF"
          style={styles.progressBar}
        />
      </View>

      {currentSection === 'summary' ? (
        renderCurrentSection()
      ) : (
        <>
          <ScrollView
            style={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {renderCurrentSection()}
          </ScrollView>

          <View style={styles.footer}>
            <Button
              mode="contained"
              style={styles.nextButton}
              labelStyle={styles.nextButtonLabel}
              onPress={handleNext}
            >
              {currentSection === 'functionalAndAccessories' ? 'View Summary' : 'Next Step'}
            </Button>
          </View>
        </>
      )}
    </CView>
  );
};


export default DiagnosticScreen;