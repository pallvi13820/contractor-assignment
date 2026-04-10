import AsyncStorage from '@react-native-async-storage/async-storage';

const SECURE_TOKEN_KEY = '@job_app_token';
const SECURE_USER_KEY = '@job_app_user';

export const secureStorage = {
  // Token management
  async setToken(token) {
    try {
      console.log('Saving token...');
      if (token) {
        console.log('Token provided:', token.slice(0, 20) + '...');
        await AsyncStorage.setItem(SECURE_TOKEN_KEY, token);
        console.log('[secureStorage.setToken] Token saved successfully');
      } else {
        console.warn('[secureStorage.setToken] Token is null/undefined - not saving');
      }
    } catch (error) {
      console.error(' [secureStorage.setToken] Error saving token:', error);
    }
  },

  async getToken() {
    try {
      console.log('[secureStorage.getToken] Retrieving token from AsyncStorage...');
      const token = await AsyncStorage.getItem(SECURE_TOKEN_KEY);
      console.log('[secureStorage.getToken] Token found:', token ? `YES (${token.slice(0, 20)}...)` : 'NO (null)');
      return token;
    } catch (error) {
      console.error('[secureStorage.getToken] Error retrieving token:', error);
      return null;
    }
  },

  async clearToken() {
    try {
      await AsyncStorage.removeItem(SECURE_TOKEN_KEY);
    } catch (error) {
      console.error('Error clearing token:', error);
    }
  },

  async hasToken() {
    try {
      const token = await AsyncStorage.getItem(SECURE_TOKEN_KEY);
      return !!token;
    } catch (error) {
      return false;
    }
  },

  // User management
  async setUser(user) {
    try {
      if (user) {
        await AsyncStorage.setItem(SECURE_USER_KEY, JSON.stringify(user));
      }
    } catch (error) {
      console.error('Error saving user:', error);
    }
  },

  async getUser() {
    try {
      const user = await AsyncStorage.getItem(SECURE_USER_KEY);
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error retrieving user:', error);
      return null;
    }
  },

  async clearUser() {
    try {
      await AsyncStorage.removeItem(SECURE_USER_KEY);
    } catch (error) {
      console.error('Error clearing user:', error);
    }
  },

  async clearAll() {
    try {
      await AsyncStorage.multiRemove([SECURE_TOKEN_KEY, SECURE_USER_KEY]);
    } catch (error) {
      console.error('Error clearing all secure storage:', error);
    }
  },
};
