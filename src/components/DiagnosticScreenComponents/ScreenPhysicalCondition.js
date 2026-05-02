import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import DiagnosticGrid from './DiagnosticGrid';

const ScreenPhysicalCondition = ({ deviceDiagnostics, selections, handleSelectionChange }) => (
  <View style={styles.sectionContainer}>
    <Text variant="headlineSmall" style={styles.sectionTitle}>{deviceDiagnostics.screenPhysicalCondition.title}</Text>
    <Text variant="bodyMedium" style={styles.sectionDescription}>
      {deviceDiagnostics.screenPhysicalCondition.description}
    </Text>

    <DiagnosticGrid
      options={deviceDiagnostics.screenPhysicalCondition.options}
      selections={selections}
      sectionId="screenPhysicalCondition"
      onSelectionChange={handleSelectionChange}
      multiSelect={false}
    />
  </View>
);

export default ScreenPhysicalCondition;
