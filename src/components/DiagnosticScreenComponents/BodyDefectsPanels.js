import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import DiagnosticGrid from './DiagnosticGrid';

const BodyDefectsPanels = ({ deviceDiagnostics, selections, handleSelectionChange }) => (
  <View style={styles.sectionContainer}>
    <Text variant="headlineSmall" style={styles.sectionTitle}>{deviceDiagnostics.bodyDefectsPanels.title}</Text>
    <Text variant="bodyMedium" style={styles.sectionDescription}>
      {deviceDiagnostics.bodyDefectsPanels.description}
    </Text>

    {deviceDiagnostics.bodyDefectsPanels.sections.map((section) => (
      <View key={section.id} style={styles.detailSection}>
        <Text variant="titleMedium" style={styles.detailSectionTitle}>{section.title}</Text>
        <Text variant="bodySmall" style={styles.detailSectionDescription}>
          {section.description}
        </Text>

        <DiagnosticGrid
          options={section.options}
          selections={selections}
          sectionId="bodyDefectsPanels"
          onSelectionChange={handleSelectionChange}
          multiSelect={false}
        />
      </View>
    ))}
  </View>
);

export default BodyDefectsPanels;
