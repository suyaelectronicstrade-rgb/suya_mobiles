import { Alert } from 'react-native';

export const getDefectScreenSequence = (selections, deviceDiagnostics) => {
  const sequence = [];

  if (deviceDiagnostics.screenPhysicalCondition.condition(selections)) {
    sequence.push('screenPhysicalCondition');
  }
  if (deviceDiagnostics.screenDefectsDetails.condition(selections)) {
    sequence.push('screenDefectsDetails');
  }
  if (deviceDiagnostics.bodyDefectsScratches.condition(selections)) {
    sequence.push('bodyDefectsScratches');
  }
  if (deviceDiagnostics.bodyDefectsPanels.condition(selections)) {
    sequence.push('bodyDefectsPanels');
  }

  return sequence;
};

export const handleNextSection = (currentSection, selections, deviceDiagnostics, defectSequence = [], currentDefectIndex = -1) => {
  switch (currentSection) {
    case 'generalQuestions':
      // Go to deviceImages after general questions
      return 'deviceImages';

    case 'deviceImages':
      // After deviceImages, go to warrantyAndBill only if warranty is "Yes"
      return selections.warranty === true ? 'warrantyAndBill' : 'defectsSelection';

    case 'warrantyAndBill':
      // Check if any warranty option is selected
      const warrantyOptionSelected = deviceDiagnostics.warrantyAndBill.options
        .some(opt => selections[opt.id]);
      if (!warrantyOptionSelected) {
        Alert.alert('Required', 'Please select your device age');
        return null;
      }
      return 'defectsSelection';

    case 'defectsSelection':
      // Get defect sequence and validate
      const sequence = getDefectScreenSequence(selections, deviceDiagnostics);
      return sequence.length > 0 ? sequence[0] : 'functionalAndAccessories';

    case 'screenPhysicalCondition':
      // Check if at least one screen physical condition option is selected
      const screenPhysicalSelected = deviceDiagnostics.screenPhysicalCondition.options
        .some(opt => selections[opt.id]);
      if (!screenPhysicalSelected) {
        Alert.alert('Required', 'Please select at least one screen physical condition option');
        return null;
      }
      // Continue to next screen in sequence
      if (defectSequence.includes(currentSection)) {
        const currentIndex = defectSequence.indexOf(currentSection);
        if (currentIndex < defectSequence.length - 1) {
          return defectSequence[currentIndex + 1];
        }
        return 'functionalAndAccessories';
      }
      return 'functionalAndAccessories';

    case 'screenDefectsDetails':
      // Check if at least one option is selected from any section
      const anySectionHasSelection = deviceDiagnostics.screenDefectsDetails.sections.some(section =>
        section.options.some(opt => selections[opt.id])
      );
      if (!anySectionHasSelection) {
        Alert.alert('Required', 'Please select at least one option from any section');
        return null;
      }
      // Continue to next screen in sequence
      if (defectSequence.includes(currentSection)) {
        const currentIndex = defectSequence.indexOf(currentSection);
        if (currentIndex < defectSequence.length - 1) {
          return defectSequence[currentIndex + 1];
        }
        return 'functionalAndAccessories';
      }
      return 'functionalAndAccessories';

    case 'bodyDefectsScratches':
      // Check if at least one option is selected from any section
      const bodyScratchesSelected = deviceDiagnostics.bodyDefectsScratches.sections.some(section =>
        section.options.some(opt => selections[opt.id])
      );
      if (!bodyScratchesSelected) {
        Alert.alert('Required', 'Please select at least one option from any section');
        return null;
      }
      // Continue to next screen in sequence
      if (defectSequence.includes(currentSection)) {
        const currentIndex = defectSequence.indexOf(currentSection);
        if (currentIndex < defectSequence.length - 1) {
          return defectSequence[currentIndex + 1];
        }
        return 'functionalAndAccessories';
      }
      return 'functionalAndAccessories';

    case 'bodyDefectsPanels':
      // Check if at least one option is selected from any section
      const bodyPanelsSelected = deviceDiagnostics.bodyDefectsPanels.sections.some(section =>
        section.options.some(opt => selections[opt.id])
      );
      if (!bodyPanelsSelected) {
        Alert.alert('Required', 'Please select at least one option from any section');
        return null;
      }
      // Continue to next screen in sequence
      if (defectSequence.includes(currentSection)) {
        const currentIndex = defectSequence.indexOf(currentSection);
        if (currentIndex < defectSequence.length - 1) {
          return defectSequence[currentIndex + 1];
        }
        return 'functionalAndAccessories';
      }
      return 'functionalAndAccessories';

    case 'functionalAndAccessories':
      return 'summary';

    default:
      // Handle other defect detail screens
      if (defectSequence.includes(currentSection)) {
        const currentIndex = defectSequence.indexOf(currentSection);
        if (currentIndex < defectSequence.length - 1) {
          return defectSequence[currentIndex + 1];
        }
        return 'functionalAndAccessories';
      }
      return currentSection;
  }
};
