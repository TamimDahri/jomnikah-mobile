import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { BrowseScreen } from '../screens/browse/BrowseScreen';
import { ProfileDetailScreen } from '../screens/browse/ProfileDetailScreen';
import { MatchesScreen } from '../screens/matches/MatchesScreen';
import { ChatListScreen } from '../screens/chat/ChatListScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { MyProfileScreen } from '../screens/profile/MyProfileScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { SubscriptionScreen } from '../screens/subscription/SubscriptionScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function BrowseStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Browse" component={BrowseScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ProfileDetail" component={ProfileDetailScreen} options={{ title: 'Profil' }} />
    </Stack.Navigator>
  );
}

function ChatStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ChatList" component={ChatListScreen} options={{ title: 'Mesej' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: (route.params as any)?.name || 'Chat' })} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MyProfile" component={MyProfileScreen} options={{ title: 'Profil Saya' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Tetapan' }} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} options={{ title: 'Langganan' }} />
    </Stack.Navigator>
  );
}

export function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { borderTopColor: colors.border, paddingBottom: 4 },
        tabBarIcon: ({ color, size, focused }) => {
          const icons: Record<string, string> = {
            BrowseTab: focused ? 'search' : 'search-outline',
            MatchesTab: focused ? 'heart' : 'heart-outline',
            ChatTab: focused ? 'chatbubbles' : 'chatbubbles-outline',
            ProfileTab: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={icons[route.name] as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="BrowseTab" component={BrowseStack} options={{ title: 'Cari' }} />
      <Tab.Screen name="MatchesTab" component={MatchesScreen} options={{ title: 'Padanan', headerShown: true }} />
      <Tab.Screen name="ChatTab" component={ChatStack} options={{ title: 'Mesej' }} />
      <Tab.Screen name="ProfileTab" component={ProfileStack} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
}
