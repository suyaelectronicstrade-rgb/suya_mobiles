import { StyleSheet, Text, TouchableOpacity, View, Linking, Alert, ScrollView, ToastAndroid, Platform, ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import theme from '../../../helpers/theme';
import { useNavigation } from '@react-navigation/native';
import { responsiveMargin, responsivePadding, responsiveWidth } from '../../../helpers/responsiveStyles';
import { getContactUs } from '../../../../api/productApi';
import CView from '../../../components/common/CView';

const showToast = (message) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Info', message);
  }
};

const Help = () => {
  const navigation = useNavigation();
  const [contacts, setContacts] = useState({
    email: null,
    whatsapp: null,
    facebook: null,
    instagram: null,
    phone: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContacts = async () => {
      try {
        const contactUsData = await getContactUs();

        const updatedContacts = { email: null, whatsapp: null, facebook: null, instagram: null, phone: null };

        contactUsData.forEach(item => {
          if (item.email) updatedContacts.email = item.email;
          if (item.whatsapp) updatedContacts.whatsapp = item.whatsapp;
          if (item.mobile) {
            updatedContacts.whatsapp = updatedContacts.whatsapp || item.mobile;
            updatedContacts.phone = updatedContacts.phone || item.mobile;
          }
          if (item.facebook) updatedContacts.facebook = item.facebook;
          if (item.instagram) updatedContacts.instagram = item.instagram;
        });

        setContacts(updatedContacts);
      } catch (error) {
        console.error('Failed to load contact data', error);
      } finally {
        setLoading(false);
      }
    };

    loadContacts();
  }, []);

  const supportOptions = [
    {
      id: 'email',
      label: 'Email Us',
      icon: 'email',
      color: theme.colors.primary,
      getUrl: () => contacts.email ? `mailto:${contacts.email}?subject=Support Request` : null,
    },
    {
      id: 'whatsapp',
      label: 'Chat on WhatsApp',
      icon: 'whatsapp',
      color: 'green',
      getUrl: () => contacts.whatsapp ? `whatsapp://send?phone=+91${contacts.whatsapp}&text=Hi, I need help.` : null,
    },
    {
      id: 'call',
      label: 'Call Support',
      icon: 'phone',
      color: 'orange',
      getUrl: () => contacts.phone ? `tel:${contacts.phone}` : null,
    },
    {
      id: 'facebook',
      label: 'Message on Facebook',
      icon: 'facebook',
      color: '#3b5998',
      getUrl: () => contacts.facebook || null,
    },
    {
      id: 'instagram',
      label: 'DM on Instagram',
      icon: 'instagram',
      color: '#C13584',
      getUrl: () => contacts.instagram || null,
    },
  ];

  const handlePress = async (getUrl) => {
    const url = getUrl();
    if (!url) {
      showToast('This support option is not available right now.');
      return;
    }

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        showToast('App not available to handle this action.');
      }
    } catch (error) {
      showToast('Error while opening the app.');
      console.error(error);
    }
  };

  return (
    <CView edges={['top', 'bottom']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('DrawerStack')} 
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} />
        ) : (
          <View style={styles.cardContainer}>
            {supportOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.card}
                onPress={() => handlePress(option.getUrl)}
                activeOpacity={0.8}
              >
                <Icon name={option.icon} size={40} color={option.color} />
                <Text style={styles.cardText}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Extra Helpful Info */}
        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>Need more help?</Text>
          <Text style={styles.helpText}>
            - You can track your orders from 'My Orders' section.{'\n\n'}
            - For refund related issues, kindly contact us via Email or WhatsApp.{'\n\n'}
            - For product warranty details, check product description.{'\n\n'}
            - We are available Monday to Saturday, 10 AM to 6 PM.{'\n\n'}
            - Response time may vary during weekends or public holidays.{'\n\n'}
            - For exchange-related queries, please include your order ID in the message.
          </Text>
        </View>
      </ScrollView>
    </CView>
  );
};

export default Help;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsivePadding(16),
    backgroundColor: theme.colors.surface,
    elevation: 4,
  },
  backButton: {
    marginRight: responsiveMargin(16),
  },
  headerTitle: {
    fontSize: responsiveWidth(20),
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
  },
  scrollContainer: {
    padding: responsivePadding(16),
  },
  cardContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: responsiveMargin(16),
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    paddingVertical: responsivePadding(16),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    width: '45%',
    height: 160,
    marginVertical: responsiveMargin(8),
  },
  cardText: {
    marginTop: responsiveMargin(12),
    fontSize: responsiveWidth(14),
    fontWeight: '600',
    textAlign: 'center',
    color: theme.colors.textPrimary,
  },
  helpSection: {
    marginTop: responsiveMargin(24),
    padding: responsivePadding(16),
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    elevation: 4,
  },
  helpTitle: {
    fontSize: responsiveWidth(18),
    fontWeight: 'bold',
    marginBottom: responsiveMargin(8),
    color: theme.colors.primary,
  },
  helpText: {
    fontSize: responsiveWidth(14),
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
});
