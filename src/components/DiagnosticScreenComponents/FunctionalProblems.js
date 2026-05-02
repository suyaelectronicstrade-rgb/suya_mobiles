import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import DiagnosticGrid from './DiagnosticGrid';

const FunctionalProblems = ({ deviceDiagnostics, selections, handleSelectionChange }) => (
  <View style={styles.sectionContainer}>
    <Text variant="headlineSmall" style={styles.sectionTitle}>{deviceDiagnostics.functionalProblems.title}</Text>
    <Text variant="bodyMedium" style={styles.sectionDescription}>
      {deviceDiagnostics.functionalProblems.description}
    </Text>

    <DiagnosticGrid
      options={deviceDiagnostics.functionalProblems.options}
      selections={selections}
      sectionId="functionalProblems"
      onSelectionChange={handleSelectionChange}
    />
  </View>
);

export default FunctionalProblems;
