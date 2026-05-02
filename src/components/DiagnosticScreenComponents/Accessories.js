import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import DiagnosticGrid from './DiagnosticGrid';

const Accessories = ({ deviceDiagnostics, selections, handleSelectionChange }) => (
  <View style={styles.sectionContainer}>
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
);

export default Accessories;
