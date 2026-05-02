import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Linking, Platform, ToastAndroid, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { quickActionsStyles } from './styles';
import { getContactUs } from '../../../../../api/productApi';

const showToast = (message) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Info', message);
  }
};

const QuickActions = () => {
  const [contacts, setContacts] = useState({
    email: null,
    whatsapp: null,
    facebook: null,
    instagram: null,
    phone: null,
  });

  useEffect(() => {
    loadContacts();
  }, []);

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
    }
  };

  const actions = [
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      icon: 'whatsapp',
      color: '#25D366',
      getUrl: () => contacts.whatsapp ? `whatsapp://send?phone=+91${contacts.whatsapp}&text=Hi, I need help.` : null,
    },
    {
      id: 'call',
      title: 'Call Us',
      icon: 'phone',
      color: '#FF9800',
      getUrl: () => contacts.phone ? `tel:${contacts.phone}` : null,
    },
    {
      id: 'email',
      title: 'Email',
      icon: 'email',
      color: '#EA4335',
      getUrl: () => contacts.email ? `mailto:${contacts.email}?subject=Support Request` : null,
    },
    {
      id: 'facebook',
      title: 'Facebook',
      icon: 'facebook',
      color: '#3b5998',
      getUrl: () => contacts.facebook || null,
    },
    {
      id: 'instagram',
      title: 'Instagram',
      icon: 'instagram',
      color: '#C13584',
      getUrl: () => contacts.instagram || null,
    },
  ];

  const handlePress = async (action) => {
    const url = action.getUrl();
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
    <View style={quickActionsStyles.container}>
      <View style={quickActionsStyles.header}>
        <Text style={quickActionsStyles.title}>Contact Support</Text>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={quickActionsStyles.scrollContent}
      >
        {actions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={quickActionsStyles.actionCard}
            onPress={() => handlePress(action)}
            activeOpacity={0.8}
          >
            <View style={[quickActionsStyles.iconContainer, { backgroundColor: action.color }]}>
              <Icon name={action.icon} size={24} color="white" />
            </View>
            <Text style={quickActionsStyles.actionText}>{action.title}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default QuickActions;