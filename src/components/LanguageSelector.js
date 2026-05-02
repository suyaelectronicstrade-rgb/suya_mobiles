import React from 'react';
import { View } from 'react-native';
import { RadioButton, Text } from 'react-native-paper';
import { responsiveMargin } from '../helpers/responsiveStyles';

const LanguageSelector = ({ selectedLanguage, onLanguageChange }) => {
  return (
    <View>
      <RadioButton.Group onValueChange={onLanguageChange} value={selectedLanguage}>
        <RadioButton.Item label="English" value="en" />
        <RadioButton.Item label="தமிழ்" value="tm" />
      </RadioButton.Group>
    </View>
  );
};

export default LanguageSelector;
