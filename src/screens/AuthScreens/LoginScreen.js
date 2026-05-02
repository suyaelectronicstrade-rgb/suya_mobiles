import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ImageBackground,
  Animated,
  ToastAndroid,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import CView from '../../components/common/CView';
import { TextInput, Button, Text, Card, useTheme, ActivityIndicator, Modal, Portal } from 'react-native-paper';
import { useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import auth from '@react-native-firebase/auth';
import { useNavigation } from '@react-navigation/native';
import { login } from '../../redux/authSlice';
import { responsiveWidth, responsiveHeight, responsivePadding, responsiveRadius } from '../../helpers/responsiveStyles';
import theme from '../../helpers/theme';
import { loginWithMobile } from '../../../api/authApi';
import { AUTH_TOKEN, USER_ROLE } from '../../localStorage/keys';
import { requestAllPermissions, requestWithAlert } from '../../helpers/permissions';
import notificationService from '../../services/NotificationService';
import { PERMISSIONS, request, check, requestNotifications, RESULTS } from 'react-native-permissions';

const { width, height } = Dimensions.get('window');

export default function ModernLoginScreen() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(59);
  const [canResend, setCanResend] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [showOtpSection, setShowOtpSection] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const dispatch = useDispatch();
  const currentTheme = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const otpSlideAnim = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();
  const otpHiddenInputRef = useRef(null);

  useEffect(() => {
    // Enhanced entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  // OTP section animation
  useEffect(() => {
    if (showOtpSection) {
      Animated.timing(otpSlideAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [showOtpSection]);

  // Timer for resend OTP
  useEffect(() => {
    let timer;
    if (confirmationResult && !canResend && resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [confirmationResult, canResend, resendTimer]);

  // Handle Firebase auth state changes
  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(user => {
      if (user) {
        handleAuthSuccess(user);
      }
    });
    return subscriber;
  }, []);

  const handleAuthSuccess = async (user) => {
    setIsProcessing(true);
    try {
      const { role } = await loginWithMobile(`+91${phone}`, null, user);
      const token = user.uid;
      await AsyncStorage.multiSet([
        [AUTH_TOKEN, token],
        [USER_ROLE, role],
      ]);
      dispatch(login({ token, role }));
      ToastAndroid.show('Login successful! 🎉', ToastAndroid.SHORT);
      // Request notification permission using correct API for each platform
      let notifGranted = true;
      if (Platform.OS === 'ios') {
        const { status } = await requestNotifications(['alert', 'sound', 'badge']);
        notifGranted = status === RESULTS.GRANTED;
      } else if (Platform.OS === 'android' && Platform.Version >= 33) {
        const result = await request('android.permission.POST_NOTIFICATIONS');
        notifGranted = result === RESULTS.GRANTED;
      }
      if (notifGranted) {
        // Initialize notification service (register FCM, save token)
        await notificationService.initialize();
      } else {
        ToastAndroid.show('Notification permission denied. You can enable it later in settings.', ToastAndroid.LONG);
      }
      if (role === 'admin' || role === 'subadmin') {
        navigation.replace('AdminsBottomTab');
      } else {
        navigation.replace('BottomTabs');
      }
      // Request all permissions after navigation
      setTimeout(() => { requestAllPermissions(); }, 500);
    } catch (error) {
      console.error('Auth success handling error:', error);
      ToastAndroid.show(error.message || 'Login failed. Please try again.', ToastAndroid.SHORT);
    } finally {
      setIsProcessing(false);
    }
  };

  const completeLogin = async (user, role) => {
    setIsProcessing(true);
    try {
      const token = user.uid;
      await AsyncStorage.multiSet([
        [AUTH_TOKEN, token],
        [USER_ROLE, role],
      ]);

      // Simplified login without store ID handling - this will be handled in AppStack
      dispatch(login({ token, role, storeId: null }));
      ToastAndroid.show('Login successful! 🎉', ToastAndroid.SHORT);

      // Request notification permission using correct API for each platform
      let notifGranted = true;
      if (Platform.OS === 'ios') {
        const { status } = await requestNotifications(['alert', 'sound', 'badge']);
        notifGranted = status === RESULTS.GRANTED;
      } else if (Platform.OS === 'android' && Platform.Version >= 33) {
        const result = await request('android.permission.POST_NOTIFICATIONS');
        notifGranted = result === RESULTS.GRANTED;
      }
      if (notifGranted) {
        // Initialize notification service (register FCM, save token)
        await notificationService.initialize();
      } else {
        ToastAndroid.show('Notification permission denied. You can enable it later in settings.', ToastAndroid.LONG);
      }

      if (role === 'admin' || role === 'subadmin') {
        navigation.replace('AdminsBottomTab');
      } else {
        navigation.replace('BottomTabs');
      }
      // Request all permissions after navigation
      setTimeout(() => { requestAllPermissions(); }, 500);
    } catch (error) {
      console.error('Login completion error:', error);
      ToastAndroid.show(error.message || 'Login failed. Please try again.', ToastAndroid.SHORT);
    } finally {
      setIsProcessing(false);
    }
  };

  const validatePhone = () => {
    const cleaned = phone.replace(/[^0-9]/g, '');
    return cleaned.length === 10;
  };

  const sendOtp = async (isResend = false) => {
    if (!validatePhone()) {
      ToastAndroid.show('Please enter a valid 10-digit phone number.', ToastAndroid.SHORT);
      return;
    }
    setLoading(true);
    try {
      // Request notification permission before sending OTP (if not already granted)
      let notifGranted = true;
      if (Platform.OS === 'ios') {
        const { status } = await check('ios.permission.NOTIFICATIONS');
        if (status !== RESULTS.GRANTED) {
          const { status: reqStatus } = await requestNotifications(['alert', 'sound', 'badge']);
          notifGranted = reqStatus === RESULTS.GRANTED;
        }
      } else if (Platform.OS === 'android' && Platform.Version >= 33) {
        const status = await check('android.permission.POST_NOTIFICATIONS');
        if (status !== RESULTS.GRANTED) {
          const result = await request('android.permission.POST_NOTIFICATIONS');
          notifGranted = result === RESULTS.GRANTED;
        }
      }
      if (!notifGranted) {
        ToastAndroid.show('Notification permission denied. You can enable it later in settings.', ToastAndroid.LONG);
      }
      // Continue with OTP flow
      const formattedPhone = `+91${phone}`;
      setConfirmationResult(null);
      const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
      setConfirmationResult(confirmation);
      setShowOtpSection(true);
      setResendTimer(59);
      setCanResend(false);
      setOtp('');
      ToastAndroid.show(
        isResend ? 'OTP resent successfully! 📱' : 'OTP sent to your phone! 📱',
        ToastAndroid.SHORT
      );
      setTimeout(() => otpHiddenInputRef.current?.focus(), 500);
    } catch (error) {
      console.error('Send OTP Error:', error);
      handleSendOtpError(error);
    } finally {
      setLoading(false);
    }
  };

  const confirmOtp = async () => {
    if (!validateOtp()) return;
    setVerifyLoading(true);
    try {
      await confirmationResult.confirm(otp);
      // Auth state change listener will handle the success
    } catch (error) {
      console.error('Verify OTP Error:', error);
      handleConfirmOtpError(error);
    } finally {
      setVerifyLoading(false);
    }
  };

  const validateOtp = () => {
    if (otp.length !== 6) {
      ToastAndroid.show('OTP must be 6 digits.', ToastAndroid.SHORT);
      return false;
    }
    if (!confirmationResult) {
      ToastAndroid.show('Session expired. Please request OTP again.', ToastAndroid.SHORT);
      setConfirmationResult(null);
      setOtp('');
      setShowOtpSection(false);
      return false;
    }
    return true;
  };

  const handleSendOtpError = (error) => {
    if (error.code === 'auth/too-many-requests') {
      ToastAndroid.show('Too many attempts. Please try again later.', ToastAndroid.LONG);
    } else {
      ToastAndroid.show(error.message || 'Failed to send OTP.', ToastAndroid.SHORT);
    }
    setConfirmationResult(null);
    setShowOtpSection(false);
  };

  const handleConfirmOtpError = (error) => {
    if (error.code === 'auth/invalid-verification-code') {
      ToastAndroid.show('Invalid OTP. Please check and try again.', ToastAndroid.SHORT);
      setOtp('');
    } else if (error.code === 'auth/session-expired') {
      ToastAndroid.show('Session expired. Please request OTP again.', ToastAndroid.LONG);
      setConfirmationResult(null);
      setOtp('');
      setShowOtpSection(false);
    } else {
      ToastAndroid.show(error.message || 'Verification failed. Please try again.', ToastAndroid.SHORT);
    }
  };

  const editPhoneNumber = () => {
    setConfirmationResult(null);
    setShowOtpSection(false);
    setOtp('');
    setCanResend(false);
    setResendTimer(59);
  };

  // Enhanced OTP cell renderer
  const renderOtpCells = () => {
    const digits = otp.split('');
    return (
      <TouchableOpacity
        activeOpacity={1}
        style={styles.otpCellContainer}
        onPress={() => otpHiddenInputRef.current?.focus()}
      >
        {[...Array(6)].map((_, idx) => (
          <Animated.View
            key={idx}
            style={[
              styles.otpCell,
              otp.length === idx ? styles.otpCellActive : {},
              otp.length > idx ? styles.otpCellFilled : {},
              {
                transform: [{
                  scale: otp.length === idx ? 1.05 : 1
                }]
              }
            ]}
          >
            <Text style={[
              styles.otpCellText,
              otp.length > idx ? styles.otpCellTextFilled : {}
            ]}>
              {digits[idx] || ''}
            </Text>
          </Animated.View>
        ))}
        <TextInput
          ref={otpHiddenInputRef}
          value={otp}
          onChangeText={text => {
            const cleanedText = text.replace(/[^0-9]/g, '').slice(0, 6);
            setOtp(cleanedText);
            setOtpError('');
          }}
          keyboardType="number-pad"
          maxLength={6}
          style={styles.otpHiddenInput}
          autoFocus
          textContentType="oneTimeCode"
          selectionColor={currentTheme.colors.primary}
          underlineColor="transparent"
          caretHidden
          importantForAccessibility="no"
        />
      </TouchableOpacity>
    );
  };

  return (
    <CView style={styles.safeArea} scroll={false}>
      {/* <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" /> */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ImageBackground
            source={require('../../assets/images/images/background.png')}
            style={styles.background}
            resizeMode="cover"
          >
            {/* Gradient Overlay */}
            <View style={styles.gradientOverlay} />

            <Animated.View style={[
              styles.container,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}>
              {/* App Logo/Brand Section */}
              <View style={styles.brandSection}>
                <View style={styles.logoContainer}>
                  <Text style={styles.logoText}>🛍️</Text>
                </View>
                <Text style={styles.brandText}>Welcome to Suya Mobiles</Text>
                <Text style={styles.taglineText}>Your favorite shopping companion</Text>
              </View>

              {/* Main Login Card */}
              <Card style={[styles.card, { backgroundColor: currentTheme.colors.surface }]}>
                <Card.Content style={styles.cardContent}>
                  {/* Header */}
                  <View style={styles.headerSection}>
                    <Text style={[styles.title, { color: currentTheme.colors.onSurface }]}>
                      {showOtpSection ? 'Verify OTP' : 'Login or Sign Up'}
                    </Text>
                    <Text style={[styles.subtitle, { color: currentTheme.colors.onSurfaceVariant }]}>
                      {showOtpSection
                        ? `We've sent a 6-digit code to +91${phone}`
                        : 'Enter your mobile number to continue'
                      }
                    </Text>
                  </View>

                  {/* Phone Input Section */}
                  <View style={styles.inputSection}>
                    <View style={styles.phoneInputContainer}>
                      <View style={styles.countryCodeContainer}>
                        <Text style={styles.countryCodeText}>🇮🇳 +91</Text>
                      </View>
                      <TextInput
                        label="Mobile Number"
                        value={phone}
                        onChangeText={(text) => setPhone(text.replace(/[^0-9]/g, ''))}
                        keyboardType="phone-pad"
                        maxLength={10}
                        mode="outlined"
                        style={styles.phoneInput}
                        disabled={!!confirmationResult}
                        theme={{
                          colors: {
                            placeholder: currentTheme.colors.onSurfaceVariant,
                            outline: currentTheme.colors.outline
                          }
                        }}
                        outlineStyle={styles.inputOutline}
                        contentStyle={styles.inputContent}
                      />
                      {showOtpSection && (
                        <TouchableOpacity
                          style={styles.editButton}
                          onPress={editPhoneNumber}
                        >
                          <Text style={styles.editButtonText}>Edit</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>

                  {/* OTP Section */}
                  {showOtpSection && (
                    <Animated.View style={[
                      styles.otpSection,
                      {
                        opacity: otpSlideAnim,
                        transform: [{
                          translateY: otpSlideAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [20, 0]
                          })
                        }]
                      }
                    ]}>
                      <Text style={styles.otpLabel}>Enter OTP</Text>
                      {renderOtpCells()}

                      {!!otpError && (
                        <Text style={styles.otpErrorText}>{otpError}</Text>
                      )}

                      {/* Resend Section */}
                      <View style={styles.resendSection}>
                        <Text style={styles.resendText}>
                          Didn't receive code?
                        </Text>
                        <TouchableOpacity
                          onPress={() => sendOtp(true)}
                          disabled={!canResend}
                          style={[
                            styles.resendButton,
                            !canResend && styles.resendButtonDisabled
                          ]}
                        >
                          <Text style={[
                            styles.resendButtonText,
                            !canResend && styles.resendButtonTextDisabled
                          ]}>
                            {canResend ? 'Resend OTP' : `Resend in ${resendTimer}s`}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </Animated.View>
                  )}

                  {/* Action Button */}
                  <View style={styles.actionSection}>
                    {!showOtpSection ? (
                      <Button
                        mode="contained"
                        onPress={() => sendOtp(false)}
                        loading={loading}
                        disabled={!validatePhone()}
                        style={[
                          styles.primaryButton,
                          !validatePhone() && styles.primaryButtonDisabled
                        ]}
                        labelStyle={styles.primaryButtonText}
                        contentStyle={styles.buttonContent}
                      >
                        {loading ? 'Sending OTP...' : 'Send OTP'}
                      </Button>
                    ) : (
                      <Button
                        mode="contained"
                        onPress={confirmOtp}
                        loading={verifyLoading}
                        disabled={verifyLoading || otp.length !== 6}
                        style={[
                          styles.primaryButton,
                          (verifyLoading || otp.length !== 6) && styles.primaryButtonDisabled
                        ]}
                        labelStyle={styles.primaryButtonText}
                        contentStyle={styles.buttonContent}
                      >
                        {verifyLoading ? 'Verifying...' : 'Verify & Continue'}
                      </Button>
                    )}
                  </View>

                  {/* Trust Indicators */}
                  <View style={styles.trustSection}>
                    <View style={styles.trustItem}>
                      <Text style={styles.trustIcon}>🔒</Text>
                      <Text style={styles.trustText}>Secure & Encrypted</Text>
                    </View>
                    <View style={styles.trustItem}>
                      <Text style={styles.trustIcon}>⚡</Text>
                      <Text style={styles.trustText}>Instant Verification</Text>
                    </View>
                  </View>
                </Card.Content>
              </Card>

              {/* Terms and Policy */}
              <View style={styles.policyContainer}>
                <Text style={styles.policyText}>
                  By continuing, you agree to our{' '}
                  <Text
                    style={styles.policyLink}
                    onPress={() => navigation.navigate('TermsandConditions')}>
                    Terms of Service
                  </Text>{' '}
                  and{' '}
                  <Text
                    style={styles.policyLink}
                    onPress={() => navigation.navigate('PrivacyPolicy')}>
                    Privacy Policy
                  </Text>
                </Text>
              </View>
            </Animated.View>
          </ImageBackground>
        </ScrollView>
      </KeyboardAvoidingView>

      <Portal>
        <Modal
          visible={isProcessing}
          dismissable={false}
          contentContainerStyle={styles.loaderModal}
        >
          <View style={styles.loaderContent}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loaderText}>Finalizing Login...</Text>
          </View>
        </Modal>
      </Portal>
    </CView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000ff',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  background: {
    flex: 1,
    width: '100%',
    minHeight: height,
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: responsivePadding(20),
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: responsiveHeight(40),
  },
  logoContainer: {
    width: responsiveWidth(80),
    height: responsiveWidth(80),
    borderRadius: responsiveWidth(40),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(20),
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  logoText: {
    fontSize: responsiveHeight(40),
  },
  brandText: {
    fontSize: responsiveHeight(22),
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: responsiveHeight(8),
  },
  taglineText: {
    fontSize: responsiveHeight(13),
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: responsiveWidth(380),
    borderRadius: responsiveRadius(24),
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  cardContent: {
    padding: responsivePadding(24),
  },
  headerSection: {
    marginBottom: responsiveHeight(24),
  },
  title: {
    fontSize: responsiveHeight(24),
    fontWeight: '700',
    marginBottom: responsiveHeight(8),
    textAlign: 'center',
  },
  subtitle: {
    fontSize: responsiveHeight(15),
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: responsivePadding(8),
  },
  inputSection: {
    marginBottom: responsiveHeight(20),
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  countryCodeContainer: {
    paddingRight: responsivePadding(12),
    paddingVertical: responsivePadding(16),
  },
  countryCodeText: {
    fontSize: responsiveHeight(16),
    fontWeight: '600',
    color: '#333',
  },
  phoneInput: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  inputOutline: {
    borderRadius: responsiveRadius(12),
    borderWidth: 2,
  },
  inputContent: {
    fontSize: responsiveHeight(16),
    paddingHorizontal: responsivePadding(16),
  },
  editButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -10 }],
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  editButtonText: {
    color: theme.colors.primary,
    fontSize: responsiveHeight(14),
    fontWeight: '600',
  },
  otpSection: {
    marginBottom: responsiveHeight(20),
  },
  otpLabel: {
    fontSize: responsiveHeight(16),
    fontWeight: '600',
    marginBottom: responsiveHeight(16),
    textAlign: 'center',
    color: '#333',
  },
  otpCellContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(20),
    paddingHorizontal: responsivePadding(8),
  },
  otpCell: {
    width: responsiveWidth(45),
    height: responsiveHeight(56),
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: responsiveRadius(12),
    backgroundColor: '#fafafa',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2,
  },
  otpCellActive: {
    borderColor: theme.colors.primary,
    backgroundColor: '#f0f8ff',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  otpCellFilled: {
    borderColor: theme.colors.primary,
    backgroundColor: '#ffffff',
  },
  otpCellText: {
    fontSize: responsiveHeight(20),
    fontWeight: '700',
    color: '#666',
  },
  otpCellTextFilled: {
    color: theme.colors.primary,
  },
  otpHiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
    left: -1000,
    top: -1000,
  },
  otpErrorText: {
    textAlign: 'center',
    color: '#d32f2f',
    fontSize: responsiveHeight(14),
    marginTop: responsiveHeight(-8),
    marginBottom: responsiveHeight(12),
  },
  resendSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  resendText: {
    fontSize: responsiveHeight(14),
    color: '#666',
    marginRight: 4,
  },
  resendButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  resendButtonDisabled: {
    opacity: 0.6,
  },
  resendButtonText: {
    fontSize: responsiveHeight(14),
    fontWeight: '600',
    color: theme.colors.primary,
  },
  resendButtonTextDisabled: {
    color: '#999',
  },
  actionSection: {
    marginBottom: responsiveHeight(20),
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: responsiveRadius(16),
    elevation: 3,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  primaryButtonDisabled: {
    backgroundColor: '#e0e0e0',
    elevation: 0,
    shadowOpacity: 0,
  },
  primaryButtonText: {
    fontSize: responsiveHeight(16),
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: responsiveHeight(20),
    paddingVertical: responsivePadding(5),
  },
  trustSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: responsiveHeight(16),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  trustItem: {
    alignItems: 'center',
    flex: 1,
  },
  trustIcon: {
    fontSize: responsiveHeight(20),
    marginBottom: responsiveHeight(4),
  },
  trustText: {
    fontSize: responsiveHeight(12),
    color: '#666',
    textAlign: 'center',
  },
  policyContainer: {
    marginTop: responsiveHeight(24),
    alignItems: 'center',
    paddingHorizontal: responsivePadding(20),
  },
  policyText: {
    textAlign: 'center',
    fontSize: responsiveHeight(13),
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 20,
  },
  policyLink: {
    color: '#ffffff',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  loaderModal: {
    margin: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderContent: {
    backgroundColor: '#ffffff',
    padding: responsivePadding(30),
    borderRadius: responsiveRadius(24),
    alignItems: 'center',
    width: responsiveWidth(200),
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  loaderText: {
    marginTop: responsiveHeight(16),
    fontSize: responsiveHeight(16),
    fontWeight: '700',
    color: '#052a51',
    textAlign: 'center',
  },
});