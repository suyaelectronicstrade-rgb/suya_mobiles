import NetInfo from '@react-native-community/netinfo';

export const checkNetworkConnectivity = async () => {
  const state = await NetInfo.fetch();
  return state.isConnected && state.isInternetReachable;
};

export const subscribeToNetworkChanges = (callback) => {
  return NetInfo.addEventListener(callback);
};
