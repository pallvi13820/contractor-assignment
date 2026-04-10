import React, { useEffect } from 'react';
import { StatusBar, Platform } from 'react-native';
import { Provider, useDispatch } from 'react-redux';
import RootNavigation from './src/Navigation/RootNavigation';
import { store } from './src/Redux/Store';
import { networkService } from './src/services/networkService';
import { secureStorage } from './src/services/secureStorage';
import { getMyProfile } from './src/Redux/authSlice';

const AppWithNetwork = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    // Initialize network service
    networkService.initialize(dispatch);

    // Check if user is already logged in
    checkPreviousSession();

    return () => {
      networkService.cleanup();
    };
  }, []);

  const checkPreviousSession = async () => {
    try {
      const token = await secureStorage.getToken();
      if (token) {
        // Try to fetch user profile to validate token
        dispatch(getMyProfile());
      }
    } catch (error) {
      console.log('Error checking session:', error);
    }
  };

  return <RootNavigation />;
};

const App = () => {
  return (
    <Provider store={store}>
      <>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#FFFFFF"
          translucent={false}
        />
        <AppWithNetwork />
      </>
    </Provider>
  );
};

export default App;
