import React from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import NetworkStatusIndicator from '../components/NetworkStatusIndicator';

// Landing Screens
import SplashScreen from '../Screens/LandingScreen/SplashScreen';
import WelcomeScreen from '../Screens/LandingScreen/WelcomeScreen';
import LoginScreen from '../Screens/LandingScreen/LoginScreen';
import SignupScreen from '../Screens/LandingScreen/Signup';

// Dashboard Screens
import HomeScreen from '../Screens/DashboardScreens/Home';
import CreateJobScreen from '../Screens/DashboardScreens/CreateJob';
import JobDetailsScreen from '../Screens/DashboardScreens/Job';
import NotesScreen from '../Screens/DashboardScreens/Notes';
import VideoScreen from '../Screens/DashboardScreens/Video';

const Stack = createNativeStackNavigator();

// Auth Stack
const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      animationEnabled: true,
    }}
  >
    <Stack.Screen name="Splash" component={SplashScreen} />
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
  </Stack.Navigator>
);

// Job Management Stack
const JobStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      animationEnabled: true,
    }}
  >
    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name="CreateJob" component={CreateJobScreen} />
    <Stack.Screen name="JobDetails" component={JobDetailsScreen} />
    <Stack.Screen name="Notes" component={NotesScreen} />
    <Stack.Screen name="Video" component={VideoScreen} />
  </Stack.Navigator>
);

// Main App Stack
const AppStack = () => <JobStack />;

// Root Navigation
const Navigation = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <View style={{ flex: 1 }}>
      <NetworkStatusIndicator />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!isAuthenticated ? (
            <Stack.Screen name="AuthStack" component={AuthStack} />
          ) : (
            <Stack.Screen name="AppStack" component={AppStack} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
};

export default Navigation;
