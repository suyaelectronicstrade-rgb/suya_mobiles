import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Card, Text as PaperText, RadioButton } from 'react-native-paper';
import { styles } from '../../styles/DiagnosticScreen.styles';
import theme from '../../helpers/theme';

const GeneralQuestions = ({ deviceDiagnostics, selections, handleSelectionChange }) => (
  <View style={styles.sectionContainer}>
    <PaperText variant="headlineSmall" style={styles.sectionTitle}>Basic Information</PaperText>
    <PaperText variant="bodyMedium" style={styles.sectionDescription}>
      Please answer these basic questions to assess your device's general condition.
    </PaperText>

    {deviceDiagnostics.generalQuestions.map((question) => (
      <Card key={question.id} style={styles.card}>
        <Card.Content>
          <PaperText variant="titleMedium" style={styles.cardTitle}>{question.title}</PaperText>
          <PaperText variant="bodySmall" style={styles.cardDescription}>{question.description}</PaperText>

          <View style={styles.radioContainer}>
            {question.options.map((option) => {
              const isSelected = selections[question.id] === option.value;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.radioOption,
                    isSelected && styles.radioOptionSelected
                  ]}
                  onPress={() => handleSelectionChange('generalQuestions', question.id, option.value)}
                  activeOpacity={0.7}
                >
                  <RadioButton.Android
                    value={option.value}
                    status={isSelected ? 'checked' : 'unchecked'}
                    onPress={() => handleSelectionChange('generalQuestions', question.id, option.value)}
                    color={theme.colors.primary}
                    uncheckedColor={theme.colors.textSecondary}
                  />
                  <Text style={[
                    styles.radioLabel,
                    isSelected && styles.radioLabelSelected
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card.Content>
      </Card>
    ))}
  </View>
);

export default GeneralQuestions;
