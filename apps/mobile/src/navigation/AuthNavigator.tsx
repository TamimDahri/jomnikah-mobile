import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { PersonaSelectScreen } from '../screens/onboarding/PersonaSelectScreen';
import { ProfileSetupScreen } from '../screens/onboarding/ProfileSetupScreen';

export type AuthStackParams = {
  Login: undefined;
  Register: undefined;
  PersonaSelect: undefined;
  ProfileSetup: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParams>();

export function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="PersonaSelect" component={PersonaSelectScreen} />
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
    </Stack.Navigator>
  );
}
