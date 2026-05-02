import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import DiagnosticGrid from './DiagnosticGrid';

const ScreenDefectsDetails = ({ deviceDiagnostics, selections, handleSelectionChange }) => (
  <View style={styles.sectionContainer}>
    <Text variant="headlineSmall" style={styles.sectionTitle}>{deviceDiagnostics.screenDefectsDetails.title}</Text>
    <Text variant="bodyMedium" style={styles.sectionDescription}>
      {deviceDiagnostics.screenDefectsDetails.description}
    </Text>

    {deviceDiagnostics.screenDefectsDetails.sections.map((section) => (
      <View key={section.id} style={styles.detailSection}>
        <Text variant="titleMedium" style={styles.detailSectionTitle}>{section.title}</Text>
        <Text variant="bodySmall" style={styles.detailSectionDescription}>
          {section.description}
        </Text>

        <DiagnosticGrid
          options={section.options}
          selections={selections}
          sectionId="screenDefectsDetails"
          onSelectionChange={handleSelectionChange}
          multiSelect={false}
        />
      </View>
    ))}
  </View>
);

export default ScreenDefectsDetails;
