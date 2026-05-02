import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import auth from '@react-native-firebase/auth';
import { subscribeToCart } from '../../api/productApi';
import { subscribeToUnreadNotificationCount } from '../../api/notificationApi';
import { getOrders } from '../../api/orderApi';
import { setCartCount, setNotificationCount, setOrderCount } from '../redux/badgeSlice';

export const useBadgeSync = () => {
  const dispatch = useDispatch();
  const { role, isLoggedIn } = useSelector(state => state.auth);
  const firebaseUser = auth().currentUser;

  useEffect(() => {
    let unsubscribeCart = () => { };
    let unsubscribeNotifications = () => { };

    if (isLoggedIn && firebaseUser) {
      // 1. Sync Cart Count
      unsubscribeCart = subscribeToCart(
        firebaseUser.uid,
        (items) => {
          const count = items.reduce((sum, item) => sum + item.quantity, 0);
          dispatch(setCartCount(count));
        },
        (error) => console.error('Error syncing cart count:', error)
      );

      // 2. Sync Notification Count
      const setupNotifications = async () => {
        try {
          unsubscribeNotifications = await subscribeToUnreadNotificationCount(
            (count) => {
              dispatch(setNotificationCount(count));
            },
            (error) => console.error('Error syncing notification count:', error)
          );
        } catch (error) {
          console.error('Error setting up notification subscription:', error);
        }
      };
      setupNotifications();

      // 3. Sync Order Count (Active orders across all types)
      const fetchOrderCount = async () => {
        try {
          const [mobileOrders, tabletOrders, laptopOrders] = await Promise.all([
            getOrders('mobile'),
            getOrders('tablet'),
            require('../../api/laptopOrderApi').getLaptopOrders()
          ]);

          const allOrders = [...mobileOrders, ...tabletOrders, ...laptopOrders];

          const activeOrders = allOrders.filter(o => {
            const isActiveStatus =
              o.status === 'pending' ||
              o.status === 'confirmed' ||
              o.status === 'processing' ||
              o.status === 'shipped' ||
              o.status === 'out_for_delivery';

            if (role === 'admin') {
              return isActiveStatus;
            } else {
              return o.userId === firebaseUser.uid && isActiveStatus;
            }
          });
          dispatch(setOrderCount(activeOrders.length));
        } catch (error) {
          console.error('Error fetching order count:', error);
        }
      };

      fetchOrderCount();
    }

    return () => {
      unsubscribeCart();
      if (typeof unsubscribeNotifications === 'function') {
        unsubscribeNotifications();
      }
    };
  }, [isLoggedIn, role, firebaseUser, dispatch]);
};

