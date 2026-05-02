import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from '../../styles/DiagnosticScreen.styles';
import FastImage from '@d11/react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../../helpers/theme';



const DiagnosticGrid = ({ options, selections, sectionId, onSelectionChange, multiSelect = true }) => {
  return (
    <View style={styles.defectCardsContainer}>
      {options.map((option) => {
        const isSelected = selections[option.id];
        return (
          <TouchableOpacity
            key={option.id}
            activeOpacity={0.8}
            onPress={() => onSelectionChange(sectionId, option.id, multiSelect ? !isSelected : true)}
            style={[
              styles.defectCard,
              isSelected && styles.defectCardSelected
            ]}
          >
            {isSelected && (
              <View style={styles.checkboxContainer}>
                <View style={styles.checkmark}>
                  <Text style={styles.checkmarkText}>✓</Text>
                </View>
              </View>
            )}
            {option.images ? (
              <FastImage
                source={option.images}
                style={styles.defectImage}
                resizeMode={FastImage.resizeMode.contain}
                priority={FastImage.priority.high}
                cache={FastImage.cacheControl.immutable}
              />
            ) : (
              <View style={[styles.defectImage, { justifyContent: 'center', alignItems: 'center' }]}>
                <Icon
                  name="cellphone-information"
                  size={48}
                  color={theme.colors.primary}
                  style={{ opacity: 0.5 }}
                />
              </View>
            )}

            <View style={styles.defectTextContainer}>
              <Text style={[
                styles.defectLabel,
                isSelected && styles.defectLabelSelected
              ]}>
                {option.label}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default DiagnosticGrid;
