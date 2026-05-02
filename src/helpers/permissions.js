import { Platform, Alert } from 'react-native';
import { check, request, PERMISSIONS, RESULTS, openSettings } from 'react-native-permissions';
import notificationService from '../services/NotificationService';

export async function requestAllPermissions() {
  // 1. Notification permission (OS-level)
  let notifPerm = Platform.select({
    ios: PERMISSIONS.IOS.NOTIFICATIONS,
    android: 'android.permission.POST_NOTIFICATIONS',
  });
  if (notifPerm) {
    await requestWithAlert(notifPerm, 'Notification');
  }

  // 2. NotificationService (FCM, Notifee)
  await notificationService.requestPermission();

  // 3. Camera permission
  let cameraPerm = Platform.select({
    ios: PERMISSIONS.IOS.CAMERA,
    android: PERMISSIONS.ANDROID.CAMERA,
  });
  await requestWithAlert(cameraPerm, 'Camera');
}

async function requestWithAlert(permission, name) {
  const status = await check(permission);
  if (status === RESULTS.GRANTED) return true;
  const result = await request(permission);
  if (result === RESULTS.BLOCKED) {
    Alert.alert(
      `${name} Permission Required`,
      `Please enable ${name.toLowerCase()} permission in settings to use this feature.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: openSettings },
      ]
    );
    return false;
  }
  return result === RESULTS.GRANTED;
} 