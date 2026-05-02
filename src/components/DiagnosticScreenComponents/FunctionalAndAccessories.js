import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import DiagnosticGrid from './DiagnosticGrid';

const FunctionalAndAccessories = ({ deviceDiagnostics, selections, handleSelectionChange }) => (
  <View style={styles.sectionContainer}>
    <View style={{ marginBottom: 24 }}>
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

    <View>
      <Text variant="headlineSmall" style={styles.sectionTitle}>{deviceDiagnostics.accessories.title}</Text>
      <Text variant="bodyMedium" style={styles.sectionDescription}>
        {deviceDiagnostics.accessories.description}
      </Text>

      <DiagnosticGrid
        options={deviceDiagnostics.accessories.options}
        selections={selections}
        sectionId="accessories"
        onSelectionChange={handleSelectionChange}
        multiSelect={true}
      />
    </View>
  </View>
);

export default FunctionalAndAccessories;
