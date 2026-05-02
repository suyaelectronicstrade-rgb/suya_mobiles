import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import DiagnosticGrid from './DiagnosticGrid';

const DefectsSelection = ({ deviceDiagnostics, selections, handleSelectionChange }) => (
  <View style={styles.sectionContainer}>
    <Text variant="headlineSmall" style={styles.sectionTitle}>{deviceDiagnostics.defectsSelection.title}</Text>
    <Text variant="bodyMedium" style={styles.sectionDescription}>
      {deviceDiagnostics.defectsSelection.description}
    </Text>

    <DiagnosticGrid
      options={deviceDiagnostics.defectsSelection.options}
      selections={selections}
      sectionId="defectsSelection"
      onSelectionChange={handleSelectionChange}
    />
  </View>
);

export default DefectsSelection;
