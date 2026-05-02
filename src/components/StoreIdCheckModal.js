import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import { getCurrentUser, checkUserStoreId, verifyStoreIdForUser } from '../../api/authApi';
import theme from '../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveRadius } from '../helpers/responsiveStyles';

const StoreIdCheckModal = ({ visible, onComplete }) => {
  const [userStoreId, setUserStoreId] = useState('');
  const [enteredStoreId, setEnteredStoreId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState('');
  
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  useEffect(() => {
    if (visible) {
      loadData();
    }
  }, [visible]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Get current user data
      const { user } = await getCurrentUser();
      setUserData(user);
      
      // Check if user already has a store ID assigned and verified
      try {
        const hasStoreId = await checkUserStoreId(user.uid);
        if (hasStoreId && user.storeId) {
          // User has store ID and it's verified, close modal
          onComplete();
          return;
        }
      } catch (error) {
        console.error('Error checking user store ID:', error);
        // Continue to show store ID entry modal
      }
      
      // User doesn't have store ID assigned, show error
      if (!user.storeId) {
        setError('No store ID assigned. Please contact administrator.');
        setLoading(false);
        return;
      }
      
      // User has store ID but not verified, show verification modal
      setUserStoreId(user.storeId);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load user data. Please try again.');
      setLoading(false);
    }
  };

  const handleStoreIdSubmit = async () => {
    if (!enteredStoreId.trim()) {
      setError('Please enter your store ID');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      
      // Use the new verification function
      const { verified } = await verifyStoreIdForUser(userData.uid, enteredStoreId.trim());
      
      if (verified) {
        Alert.alert('Success', 'Store ID verified successfully!', [
          {
            text: 'OK',
            onPress: () => onComplete()
          }
        ]);
      }
    } catch (error) {
      console.error('Error verifying store ID:', error);
      setError(error.message || 'Failed to verify store ID. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Modal visible={visible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Loading store information...</Text>
          </View>
        </View>
      </Modal>
    );
  }

  if (error && !userStoreId) {
    return (
      <Modal visible={visible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Ionicons name="alert-circle-outline" size={32} color={theme.colors.error} />
              <Text style={styles.modalTitle}>Store ID Required</Text>
              <Text style={styles.modalSubtitle}>
                {role === 'admin' ? 'Admin' : 'Sub Admin'} users must have a store ID assigned
              </Text>
            </View>

            <View style={styles.modalContent}>
              <View style={styles.errorContainer}>
                <Ionicons name="information-circle-outline" size={20} color={theme.colors.error} />
                <Text style={styles.errorText}>
                  {error}
                </Text>
              </View>
              
              <View style={styles.infoContainer}>
                <Ionicons name="information-circle-outline" size={20} color={theme.colors.textSecondary} />
                <Text style={styles.infoText}>
                  Please contact your administrator to get your assigned store ID.
                </Text>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={loadData}
              >
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} transparent={true} animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Ionicons name="business-outline" size={32} color={theme.colors.primary} />
            <Text style={styles.modalTitle}>Store ID Verification</Text>
            <Text style={styles.modalSubtitle}>
              {role === 'admin' ? 'Admin' : 'Sub Admin'} users must verify their store ID
            </Text>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={styles.storeVerificationContainer}>
              <Text style={styles.sectionTitle}>Enter Your Assigned Store ID:</Text>
              
              <View style={styles.inputContainer}>
                <TextInput
                  style={[
                    styles.storeIdInput,
                    error && styles.inputError
                  ]}
                  placeholder="Enter your store ID"
                  value={enteredStoreId}
                  onChangeText={(text) => {
                    setEnteredStoreId(text.toUpperCase());
                    setError('');
                  }}
                  autoCapitalize="characters"
                  autoCorrect={false}
                />
                {error ? (
                  <Text style={styles.errorMessage}>{error}</Text>
                ) : null}
              </View>

              <View style={styles.infoContainer}>
                <Ionicons name="information-circle-outline" size={20} color={theme.colors.textSecondary} />
                <Text style={styles.infoText}>
                  Your store ID has been assigned by the administrator. Please enter the correct store ID to continue.
                </Text>
              </View>

              <View style={styles.contactInfoContainer}>
                <Ionicons name="call-outline" size={20} color={theme.colors.primary} />
                <Text style={styles.contactInfoText}>
                  If you don't have your store ID, please contact your administrator.
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={[
                styles.submitButton,
                !enteredStoreId.trim() && styles.submitButtonDisabled
              ]}
              onPress={handleStoreIdSubmit}
              disabled={!enteredStoreId.trim() || submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Verify Store ID</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = {
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    backgroundColor: theme.colors.surface,
    padding: responsivePadding(40),
    borderRadius: responsiveRadius(16),
    alignItems: 'center',
  },
  loadingText: {
    marginTop: responsivePadding(16),
    fontSize: responsiveWidth(16),
    color: theme.colors.textSecondary,
  },
  modalContainer: {
    backgroundColor: theme.colors.surface,
    margin: responsivePadding(20),
    borderRadius: responsiveRadius(16),
    maxHeight: '80%',
    width: '90%',
  },
  modalHeader: {
    alignItems: 'center',
    padding: responsivePadding(24),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outline,
  },
  modalTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: responsivePadding(12),
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textSecondary,
    marginTop: responsivePadding(8),
    textAlign: 'center',
  },
  modalContent: {
    padding: responsivePadding(24),
  },
  storeVerificationContainer: {
    marginBottom: responsivePadding(20),
  },
  sectionTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: responsivePadding(16),
  },
  inputContainer: {
    marginBottom: responsivePadding(16),
  },
  storeIdInput: {
    borderWidth: 2,
    borderColor: theme.colors.outline,
    borderRadius: responsiveRadius(12),
    padding: responsivePadding(16),
    fontSize: responsiveWidth(16),
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
    textAlign: 'center',
    fontWeight: '600',
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  errorMessage: {
    color: theme.colors.error,
    fontSize: responsiveWidth(14),
    marginTop: responsivePadding(8),
    textAlign: 'center',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: responsivePadding(16),
    backgroundColor: '#ffebee',
    borderRadius: responsiveRadius(12),
    marginBottom: responsivePadding(16),
  },
  errorText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.error,
    marginLeft: responsivePadding(8),
    flex: 1,
    lineHeight: 20,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: responsivePadding(16),
    backgroundColor: '#f0f8ff',
    borderRadius: responsiveRadius(12),
    marginTop: responsivePadding(8),
  },
  infoText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textSecondary,
    marginLeft: responsivePadding(8),
    flex: 1,
    lineHeight: 20,
  },
  contactInfoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: responsivePadding(16),
    backgroundColor: '#fff3e0',
    borderRadius: responsiveRadius(12),
    marginTop: responsivePadding(12),
  },
  contactInfoText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textSecondary,
    marginLeft: responsivePadding(8),
    flex: 1,
    lineHeight: 20,
  },
  modalActions: {
    padding: responsivePadding(24),
    borderTopWidth: 1,
    borderTopColor: theme.colors.outline,
  },
  retryButton: {
    padding: responsivePadding(12),
    borderRadius: responsiveRadius(8),
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
  },
  retryButtonText: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: '#fff',
  },
  submitButton: {
    padding: responsivePadding(12),
    borderRadius: responsiveRadius(8),
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: theme.colors.outline,
  },
  submitButtonText: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: '#fff',
  },
};

export default StoreIdCheckModal; 