import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Linking, BackHandler } from 'react-native';
import theme from '../helpers/theme';
import { responsiveWidth, responsiveHeight, responsivePadding, responsiveRadius } from '../helpers/responsiveStyles';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; // Ensure you have the correct icon package

const UpdateModal = ({ visible, onClose, storeUrl, forceUpdate = false }) => {
  const handleUpdate = () => {
    Linking.openURL(storeUrl);
    if (forceUpdate) {
      BackHandler.exitApp(); // Close the app after opening the store for forced update
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!forceUpdate) onClose();
      }}
    >
      <View style={styles.container}>
        <View style={styles.content}>
          {/* Update Icon with more elegant size */}
          <Icon name="update" size={50} color={theme.colors.primary} style={styles.icon} />
          <Text style={styles.title}>New Update Available</Text>
          <Text style={styles.message}>
            A new version of the app is available. Please update to enjoy the latest features and improvements. It's quick and easy!
          </Text>

          <View style={styles.buttonContainer}>
            {/* Update Now Button */}
            <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
              <Text style={styles.buttonText}>Update Now</Text>
            </TouchableOpacity>

            {/* Maybe Later Button for Non-Forced Updates */}
            {!forceUpdate && (
              <TouchableOpacity style={styles.laterButton} onPress={onClose}>
                <Text style={styles.laterButtonText}>Maybe Later</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
    container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Slightly darker overlay for a more premium look
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: theme.colors.surface,
    borderRadius: responsiveRadius(20),
    padding: responsivePadding(24),
    width: responsiveWidth(320),
    alignItems: 'center',
    elevation: 8,
    shadowColor: theme.card.shadowColor,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  icon: {
    marginBottom: responsiveHeight(20), // Clean space between icon and text
  },
  title: {
    fontSize: responsiveHeight(20),
    fontWeight: '700',
    marginBottom: responsiveHeight(12),
    color: theme.colors.primary,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginBottom: responsiveHeight(20),
    color: theme.colors.textSecondary,
    fontSize: responsiveHeight(15),
    lineHeight: responsiveHeight(22),
    paddingHorizontal: responsiveWidth(15), // Added horizontal padding for better readability
  },
  buttonContainer: {
    width: '100%',
    flexDirection: 'column',
    gap: responsiveHeight(15),
  },
  updateButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: responsiveHeight(12),
    paddingHorizontal: responsiveWidth(40),
    borderRadius: responsiveRadius(30),
    alignItems: 'center',
    width: '100%',
    elevation: 5,
  },
  laterButton: {
    paddingVertical: responsiveHeight(12),
    paddingHorizontal: responsiveWidth(40),
    borderColor: theme.colors.primary,
    borderWidth: 2,
    borderRadius: responsiveRadius(30),
    alignItems: 'center',
    width: '100%',
  },
  buttonText: {
    color: theme.colors.background,
    textAlign: 'center',
    fontWeight: '600',
    fontSize: responsiveHeight(16),
  },
  laterButtonText: {
    color: theme.colors.primary,
    textAlign: 'center',
    fontSize: responsiveHeight(16),
  },
});

export default UpdateModal;
