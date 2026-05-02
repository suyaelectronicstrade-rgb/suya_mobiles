import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ToastAndroid, Linking, Animated } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';
import { getContactUs } from '../../api/productApi';
import { responsivePadding } from '../helpers/responsiveStyles';

const SupportFloatingButton = () => {
  const [contacts, setContacts] = useState({});
  const [showSupportOptions, setShowSupportOptions] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    const loadContacts = async () => {
      try {
        const contactUsData = await getContactUs();
        const updatedContacts = {
          email: null,
          whatsapp: null,
          facebook: null,
          instagram: null,
          phone: null,
        };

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
      }
    };

    loadContacts();
  }, []);

  const supportItems = [
    {
      icon: 'email',
      type: 'email',
      action: () =>
        contacts.email
          ? Linking.openURL(`mailto:${contacts.email}?subject=Support Request`)
          : ToastAndroid.show('Email support not available', ToastAndroid.SHORT),
    },
    {
      icon: 'whatsapp',
      type: 'whatsapp',
      action: () =>
        contacts.whatsapp
          ? Linking.openURL(`whatsapp://send?phone=${contacts.whatsapp}&text=Hi`)
          : ToastAndroid.show('WhatsApp support not available', ToastAndroid.SHORT),
    },
    {
      icon: 'phone',
      type: 'phone',
      action: () =>
        contacts.phone
          ? Linking.openURL(`tel:${contacts.phone}`)
          : ToastAndroid.show('Phone support not available', ToastAndroid.SHORT),
    },
    {
      icon: 'facebook',
      type: 'facebook',
      action: () =>
        contacts.facebook
          ? Linking.openURL(contacts.facebook)
          : ToastAndroid.show('Facebook support not available', ToastAndroid.SHORT),
    },
    {
      icon: 'instagram',
      type: 'instagram',
      action: () =>
        contacts.instagram
          ? Linking.openURL(contacts.instagram)
          : ToastAndroid.show('Instagram support not available', ToastAndroid.SHORT),
    },
  ];

  return (
    <View style={styles.fabContainer}>
      {showSupportOptions &&
        supportItems.map((item, index) => (
          <Animated.View
            key={item.type}
            style={[styles.supportButton, { bottom: 80 + index * 60 }]}
          >
            <IconButton
              icon={item.icon}
              size={24}
              color="white"
              iconColor="white"
              containerColor={theme.colors.primary}
              onPress={item.action}
            />
          </Animated.View>
        ))}
      <IconButton
        icon={showSupportOptions ? 'close' : 'headset'}
        size={28}
        style={styles.fab}
        mode="contained"
        iconColor="white"
        containerColor={theme.colors.primary}
        onPress={() => setShowSupportOptions(!showSupportOptions)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  fabContainer: {
    position: 'absolute',
    right: responsivePadding(16),
    bottom: responsivePadding(16),
    alignItems: 'flex-end',
  },
  fab: {
    elevation: 6,
    marginBottom: responsivePadding(8),
  },
  supportButton: {
    position: 'absolute',
    right: 0,
  },
});

export default SupportFloatingButton;
