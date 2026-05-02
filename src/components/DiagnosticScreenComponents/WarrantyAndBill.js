import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import DiagnosticGrid from './DiagnosticGrid';

const WarrantyAndBill = ({ deviceDiagnostics, selections, handleSelectionChange }) => {
  return (
    <View style={styles.sectionContainer}>
      <Text variant="titleLarge" style={styles.sectionTitle}>
        {deviceDiagnostics.warrantyAndBill.title}
      </Text>
      <Text variant="bodyMedium" style={styles.sectionDescription}>
        {deviceDiagnostics.warrantyAndBill.description}
      </Text>

      <DiagnosticGrid
        options={deviceDiagnostics.warrantyAndBill.options}
        selections={selections}
        sectionId="warrantyAndBill"
        onSelectionChange={handleSelectionChange}
        multiSelect={false}
      />
    </View>
  );
};

export default WarrantyAndBill;
