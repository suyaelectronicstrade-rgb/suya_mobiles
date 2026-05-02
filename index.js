/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import notifee, { EventType } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';

// Register Notifee background event handler
notifee.onBackgroundEvent(async ({ type, detail }) => {
  // console.log('[Notifee] Background event:', type, detail);
  // You can handle notification tap, dismiss, etc. here
  if (type === EventType.ACTION_PRESS) {
    // Handle action press
  }
});

// Register FCM background message handler
messaging().setBackgroundMessageHandler(async remoteMessage => {
  // Optionally show a local notification using Notifee
  // Example:
  // import notifee from '@notifee/react-native';
  // await notifee.displayNotification({
  //   title: remoteMessage.notification?.title || 'Mobifix',
  //   body: remoteMessage.notification?.body || 'You have a new notification',
  //   android: {
  //     channelId: remoteMessage.data?.type === 'test' ? 'test_notifications' : 'general_notifications',
  //     smallIcon: 'ic_launcher',
  //     color: '#FF6B35',
  //   },
  //   data: remoteMessage.data,
  // });
});

AppRegistry.registerComponent(appName, () => App);
