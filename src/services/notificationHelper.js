import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

class NotificationHelper {
  constructor() {
    this.unsubscribe = null;
  }

  subscribeToNotifications(callback, onError) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        onError(new Error('No user logged in'));
        return () => {};
      }

      this.unsubscribe = firestore()
        .collection('notifications')
        .where('userId', '==', currentUser.uid)
        .where('read', '==', false)
        .onSnapshot(
          (snapshot) => {
            callback(snapshot.size);
          },
          (error) => {
            console.warn('Notification listener error:', error);
            onError(error);
          }
        );

      return () => {
        if (this.unsubscribe) {
          this.unsubscribe();
          this.unsubscribe = null;
        }
      };
    } catch (error) {
      console.warn('Error setting up notification listener:', error);
      onError(error);
      return () => {};
    }
  }

  cleanup() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }
}

export default new NotificationHelper();
