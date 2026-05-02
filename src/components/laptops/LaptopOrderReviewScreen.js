import React, { useRef, useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Animated, Dimensions, Alert, ActivityIndicator } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../../helpers/theme';
import { responsiveWidth, responsivePadding, responsiveRadius, responsiveMargin, responsiveHeight } from '../../helpers/responsiveStyles';
import auth from '@react-native-firebase/auth';
import { placeLaptopOrder } from '../../../api/laptopOrderApi';
import { getAllAdminUserIdsWithFcm, sendNotificationToMultipleUsers } from '../../../api/notificationApi';
import CView from '../common/CView';

const { width } = Dimensions.get('window');

export default function LaptopOrderReviewScreen({ navigation, route }) {
  const { model, specs, defects, answers, images, storeId } = route.params;
  const [loading, setLoading] = useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const cardAnimations = useRef(
    Array.from({ length: 4 }, () => ({
      opacity: new Animated.Value(0),
      translateY: new Animated.Value(30)
    }))
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      })
    ]).start();
    cardAnimations.forEach((anim, index) => {
      Animated.parallel([
        Animated.timing(anim.opacity, {
          toValue: 1,
          duration: 500,
          delay: index * 150,
          useNativeDriver: true,
        }),
        Animated.timing(anim.translateY, {
          toValue: 0,
          duration: 600,
          delay: index * 150,
          useNativeDriver: true,
        })
      ]).start();
    });
  }, []);

  // Cleanup effect to reset state when component unmounts
  useEffect(() => {
    return () => {
      setLoading(false);
    };
  }, []);

  const handleSubmitOrder = async () => {
    // Prevent multiple submissions
    if (loading) {
      return;
    }

    setLoading(true);
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        setLoading(false);
        Alert.alert('Authentication Error', 'You must be logged in to place an order');
        return;
      }

      const phoneNumber = currentUser.phoneNumber || '';
      const orderData = {
        userId: currentUser.uid,
        model,
        specs,
        defects,
        answers,
        deviceImages: images || [],
        storeId,
        phoneNumber
      };

      console.log('[User] Attempting to place laptop order with data:', orderData);
      const order = await placeLaptopOrder(orderData);
      if (!order) throw new Error('Failed to create laptop order');
      console.log('[User] Laptop order placed successfully:', order.id);

      // Navigate to confirmation screen
      navigation.replace('LaptopOrderConfirmationScreen', {
        orderId: order.id
      });
    } catch (error) {
      console.error('[User] Error creating laptop order:', error);

      if (error.message.includes('already have a pending laptop order')) {
        Alert.alert('Order Already Exists', 'You already have a pending laptop order for this device. Please wait for the current order to be processed.');
      } else {
        Alert.alert('Order Failed', error.message || 'Failed to place order. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderAnimatedCard = (children, index, icon, title) => (
    <Animated.View
      style={[
        styles.sectionCard,
        {
          opacity: cardAnimations[index].opacity,
          transform: [{ translateY: cardAnimations[index].translateY }]
        }
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons
            name={icon}
            size={24}
            color={theme.colors.primary}
          />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 16 }}>Processing...</Text>
      </View>
    );
  }

  return (
    <CView edges={['bottom', 'top', 'left', 'right']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.primary} />
      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={theme.colors.textOnPrimary}
          />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Review Details</Text>
          <Text style={styles.subtitle}>Verify information before analysis</Text>
        </View>
      </Animated.View>
      {/* Content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Model Info */}
          {renderAnimatedCard(
            <View style={styles.modelContainer}>
              <Text style={styles.modelText}>{model}</Text>
              <View style={styles.verifiedBadge}>
                <MaterialCommunityIcons
                  name="check-circle"
                  size={16}
                  color={theme.colors.success}
                />
                <Text style={styles.verifiedText}>Verified Model</Text>
              </View>
            </View>,
            0,
            "laptop",
            "Laptop Model"
          )}
          {/* Specifications */}
          {renderAnimatedCard(
            <View style={styles.specContainer}>
              {specs && Object.entries(specs).map(([key, value], idx) => (
                <View key={idx} style={styles.specRow}>
                  <Text style={styles.specKey}>{key.toUpperCase()}</Text>
                  <Text style={styles.specValue}>{value}</Text>
                </View>
              ))}
            </View>,
            1,
            "cog",
            "Specifications"
          )}
          {/* Defects */}
          {renderAnimatedCard(
            <View style={styles.defectContainer}>
              {defects && defects.length > 0 ? (
                defects.map((defect, idx) => (
                  <View key={idx} style={styles.defectRow}>
                    <MaterialCommunityIcons
                      name="alert-circle"
                      size={16}
                      color={theme.colors.warning}
                    />
                    <Text style={styles.defectText}>
                      {defect.name} ({defect.severity})
                    </Text>
                  </View>
                ))
              ) : (
                <View style={styles.noDefectRow}>
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={16}
                    color={theme.colors.success}
                  />
                  <Text style={styles.noDefectText}>No defects reported</Text>
                </View>
              )}
            </View>,
            2,
            "wrench",
            "Condition Report"
          )}
          {/* Additional Questions */}
          {renderAnimatedCard(
            <View style={styles.answerContainer}>
              {answers && Object.entries(answers).map(([key, value], idx) => (
                <View key={idx} style={styles.answerRow}>
                  <Text style={styles.answerKey}>{key}</Text>
                  <Text style={styles.answerValue}>{String(value)}</Text>
                </View>
              ))}
            </View>,
            3,
            "help-circle",
            "Additional Information"
          )}
          {/* Images */}
          <Animated.View
            style={[
              styles.sectionCard,
              {
                opacity: cardAnimations[3]?.opacity || 1,
                transform: [{ translateY: cardAnimations[3]?.translateY || 0 }]
              }
            ]}
          >
            <View style={styles.cardHeader}>
              <View style={styles.iconContainer}>
                <MaterialCommunityIcons
                  name="camera"
                  size={24}
                  color={theme.colors.primary}
                />
              </View>
              <Text style={styles.sectionTitle}>Photos</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.imageScroll}
            >
              {images && images.filter(Boolean).length > 0 ? (
                images.filter(Boolean).map((img, idx) => (
                  <View key={idx} style={styles.imageContainer}>
                    {img && (img.path || typeof img === 'string') ? (
                      <FastImage
                        source={{ uri: img.path || img, priority: FastImage.priority.normal, cache: FastImage.cacheControl.immutable }}
                        style={styles.imageThumb}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                    ) : (
                      <MaterialCommunityIcons
                        name="laptop"
                        size={64}
                        color={theme.colors.primary}
                        style={styles.imageThumb}
                      />
                    )}
                    <View style={styles.imageOverlay}>
                      <MaterialCommunityIcons
                        name="magnify"
                        size={20}
                        color={theme.colors.textOnOverlay}
                      />
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.noImageContainer}>
                  <MaterialCommunityIcons
                    name="laptop"
                    size={64}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.noImageText}>No images uploaded</Text>
                </View>
              )}
            </ScrollView>
          </Animated.View>
        </ScrollView>
      </Animated.View>
      {/* Footer */}
      <Animated.View
        style={[
          styles.footer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <TouchableOpacity
          style={[styles.submitButton, loading && { opacity: 0.6 }]}
          onPress={handleSubmitOrder}
          activeOpacity={0.8}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size={20} color={theme.colors.textOnAccent} />
          ) : (
            <MaterialCommunityIcons
              name="send"
              size={20}
              color={theme.colors.textOnAccent}
            />
          )}
          <Text style={styles.submitButtonText}>
            {loading ? 'Submitting...' : 'Submit for Analysis'}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </CView>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsivePadding(20),
    paddingHorizontal: responsivePadding(16),
    backgroundColor: theme.colors.primary,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.backButton,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveMargin(16),
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: responsiveWidth(20),
    fontWeight: '700',
    color: theme.colors.textOnPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: responsiveWidth(14),
    color: theme.colors.accent,
    fontWeight: '400',
  },
  content: {
    flex: 1,
    paddingHorizontal: responsivePadding(16),
  },
  scrollContent: {
    paddingVertical: responsivePadding(20),
  },
  sectionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: responsiveRadius(12),
    marginBottom: responsiveMargin(16),
    padding: responsivePadding(16),
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveMargin(16),
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveMargin(12),
  },
  sectionTitle: {
    fontSize: responsiveWidth(16),
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  modelContainer: {
    alignItems: 'center',
  },
  modelText: {
    fontSize: responsiveWidth(18),
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: responsiveMargin(8),
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.successBackground,
    paddingHorizontal: responsivePadding(12),
    paddingVertical: responsivePadding(6),
    borderRadius: responsiveRadius(16),
  },
  verifiedText: {
    fontSize: responsiveWidth(12),
    color: theme.colors.success,
    fontWeight: '600',
    marginLeft: 4,
  },
  specContainer: {
    gap: 8,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsivePadding(8),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  specKey: {
    fontSize: responsiveWidth(14),
    fontWeight: '600',
    color: theme.colors.textSecondary,
    flex: 1,
  },
  specValue: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  defectContainer: {
    gap: 8,
  },
  defectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsivePadding(8),
  },
  defectText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    marginLeft: 8,
    flex: 1,
  },
  noDefectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsivePadding(8),
  },
  noDefectText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.success,
    marginLeft: 8,
    fontWeight: '500',
  },
  answerContainer: {
    gap: 8,
  },
  answerRow: {
    paddingVertical: responsivePadding(8),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  answerKey: {
    fontSize: responsiveWidth(14),
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  answerValue: {
    fontSize: responsiveWidth(14),
    color: theme.colors.text,
    fontWeight: '500',
  },
  imageScroll: {
    marginTop: 8,
  },
  imageContainer: {
    position: 'relative',
    marginRight: responsiveMargin(12),
  },
  imageThumb: {
    width: 100,
    height: 100,
    borderRadius: responsiveRadius(8),
    backgroundColor: theme.colors.background,
  },
  imageOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsivePadding(24),
    width: width - 64,
  },
  noImageText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textDisabled,
    marginTop: 8,
  },
  footer: {
    paddingHorizontal: responsivePadding(16),
    paddingVertical: responsivePadding(20),
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
    paddingVertical: responsivePadding(16),
    borderRadius: responsiveRadius(8),
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  submitButtonText: {
    color: theme.colors.textOnAccent,
    fontSize: responsiveWidth(16),
    fontWeight: '700',
    marginLeft: 8,
  },
};