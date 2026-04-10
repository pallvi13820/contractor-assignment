import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { secureStorage } from '../../services/secureStorage';
import { getMyProfile } from '../../Redux/authSlice';

const SplashScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    checkAuthentication();
  }, [dispatch, navigation]);

  const checkAuthentication = async () => {
    try {
      const token = await secureStorage.getToken();
     
      
      setTimeout(() => {
        if (token) {
          
          dispatch(getMyProfile());
          // Navigation will automatically update based on Redux auth state
        } else {
         
          navigation.replace('Login');
        }
      }, 1500);
    } catch (error) {
      
      // Navigate to Login on error
      setTimeout(() => {
        navigation.replace('Login');
      }, 1500);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Codobux</Text>
      <ActivityIndicator size="large" color="#2E7D32" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, color: '#2E7D32' },
});

export default SplashScreen;
