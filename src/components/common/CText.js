import React from 'react';
import { Text, StyleSheet } from 'react-native';
import theme from '../../helpers/theme';

const CText = ({
  children,
  style,
  color,
  size = 14,
  align = 'left',
  variant = 'primary',
  ...props
}) => {
  const getColor = () => {
    if (color) return color;
    return variant === 'secondary' ? theme.colors.textSecondary : theme.colors.text;
  };

  return (
    <Text
      style={[
        styles.text,
        {
          color: getColor(),
          fontSize: size,
          textAlign: align,
        },
        style,
      ]}
      {...props}>
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontFamily: 'System',
  },
});

export default CText;
