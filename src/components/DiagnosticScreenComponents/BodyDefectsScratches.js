import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import DiagnosticGrid from './DiagnosticGrid';

const BodyDefectsScratches = ({ deviceDiagnostics, selections, handleSelectionChange }) => (
  <View style={styles.sectionContainer}>
    <Text variant="headlineSmall" style={styles.sectionTitle}>{deviceDiagnostics.bodyDefectsScratches.title}</Text>
    <Text variant="bodyMedium" style={styles.sectionDescription}>
      {deviceDiagnostics.bodyDefectsScratches.description}
    </Text>

    {deviceDiagnostics.bodyDefectsScratches.sections.map((section) => (
      <View key={section.id} style={styles.detailSection}>
        <Text variant="titleMedium" style={styles.detailSectionTitle}>{section.title}</Text>
        <Text variant="bodySmall" style={styles.detailSectionDescription}>
          {section.description}
        </Text>

        <DiagnosticGrid
          options={section.options}
          selections={selections}
          sectionId="bodyDefectsScratches"
          onSelectionChange={handleSelectionChange}
          multiSelect={false}
        />
      </View>
    ))}
  </View>
);

export default BodyDefectsScratches;
