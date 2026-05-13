import { Tabs } from 'expo-router';
import { Layout, MapPin, Trophy, Users } from 'lucide-react-native';
import { Platform, StatusBar, View } from 'react-native';

export default function AdminLayout() {
  return (
    <>
      <StatusBar barStyle="light-content" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            position: 'absolute',
            bottom: 20,
            left: 20,
            right: 20,
            backgroundColor: '#1b1b1e',
            borderRadius: 24,
            height: 70,
            paddingBottom: Platform.OS === 'ios' ? 20 : 0,
            borderTopWidth: 0,
            elevation: 10,
            shadowColor: '#bef264',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 10,
          },
          tabBarActiveTintColor: '#bef264',
          tabBarInactiveTintColor: '#646365',
          tabBarShowLabel: false,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color, focused }) => (
              <View className={`${focused ? 'bg-[#bef264]/10 p-2 rounded-xl' : ''}`}>
                <Layout size={focused ? 28 : 24} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="users"
          options={{
            title: 'Athletes',
            tabBarIcon: ({ color, focused }) => (
              <View className={`${focused ? 'bg-[#bef264]/10 p-2 rounded-xl' : ''}`}>
                <Users size={focused ? 28 : 24} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="matches"
          options={{
            title: 'Matches',
            tabBarIcon: ({ color, focused }) => (
              <View className={`${focused ? 'bg-[#bef264]/10 p-2 rounded-xl' : ''}`}>
                <Trophy size={focused ? 28 : 24} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="stadiums"
          options={{
            title: 'Stadiums',
            tabBarIcon: ({ color, focused }) => (
              <View className={`${focused ? 'bg-[#bef264]/10 p-2 rounded-xl' : ''}`}>
                <MapPin size={focused ? 28 : 24} color={color} />
              </View>
            ),
          }}
        />
      </Tabs>
    </>
  );
}
