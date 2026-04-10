import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cjmLogo, cjmBackground } from '../../components/Global/GlobalImg';

const WelcomeScreen = ({ navigation }) => {
  return (
    <ImageBackground source={cjmBackground} style={styles.background}>
     
      <SafeAreaView style={styles.container}>
      
          <View style={styles.logoContainer}>
            
              <Image
                source={cjmLogo}
                style={styles.logo}
                resizeMode="contain"
              />
            
            <Text style={styles.title}>CJM</Text>
            <Text style={styles.subtitle}>Contractor Job Management</Text>
          </View>

        

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.signUpButton}
              onPress={() => navigation.navigate('Signup')}
            >
              <Text style={styles.signUpButtonText}>Create Account</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.signInButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.signInButtonText}>Sign In</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.disclaimer}>
            By continuing, you agree to CJM's Terms of Service and Privacy Policy
          </Text>
        
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
  flex: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  logo: {
    width: 100,
    height: 100,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
    fontFamily: 'Inter',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#94A3B8',
    textAlign: 'center',
    fontFamily: 'Inter',
  },
  
  buttonsContainer: {
    width: '100%',
    gap: 16,
    marginTop: 32,
  },
  signUpButton: {
    width: '100%',
    height: 56,
    borderRadius: 16,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 25,
    elevation: 8,
  },
  signUpButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    fontFamily: 'Inter',
  },
  signInButton: {
    width: '100%',
    height: 58,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signInButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    fontFamily: 'Inter',
  },
  disclaimer: {
    fontSize: 12,
    fontWeight: '400',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 16,
    fontFamily: 'Inter',
  },
});

export default WelcomeScreen;
