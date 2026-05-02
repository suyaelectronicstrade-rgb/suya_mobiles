import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateStoreId } from '../redux/authSlice';
import { getCurrentUser } from '../../api/authApi';

export const useStoreIdSync = () => {
  const dispatch = useDispatch();
  const { isLoggedIn, storeId } = useSelector(state => state.auth);

  useEffect(() => {
    const syncStoreId = async () => {
      if (isLoggedIn && !storeId) {
        try {
          const { user } = await getCurrentUser();
          if (user?.storeId) {
            dispatch(updateStoreId(user.storeId));
          }
        } catch (error) {
          console.error('Error syncing store ID:', error);
        }
      }
    };

    syncStoreId();
  }, [isLoggedIn, storeId, dispatch]);

  return null;
}; 