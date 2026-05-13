import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { Home, MessageSquare, PlusCircle, Trophy, User } from 'lucide-react-native';
import { Platform, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

export default function TabLayout() {
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: '#237D2C',
        tabBarInactiveTintColor: '#FFFFFF',
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: Platform.OS === 'ios' ? 'transparent' : '#237D2C',
          borderTopWidth: 0,
          elevation: 0,
          height: 65,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarBackground: () =>
          Platform.OS === 'ios' ? (
            <BlurView intensity={100} tint="dark" style={{ flex: 1, backgroundColor: 'rgba(35, 125, 44, 0.85)', borderTopLeftRadius: 30, borderTopRightRadius: 30, overflow: 'hidden' }} />
          ) : (
            <View style={{ flex: 1, backgroundColor: '#237D2C', borderTopLeftRadius: 30, borderTopRightRadius: 30, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' }} />
          ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'ELITE',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ backgroundColor: focused ? '#FFFFFF' : 'transparent', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 24 }}>
              <Home size={26} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="stadiums"
        options={{
          title: 'VENUES',
          href: null,
          tabBarIcon: ({ color, focused }) => (
            <View style={{ backgroundColor: focused ? '#FFFFFF' : 'transparent', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 24 }}>
              <Trophy size={26} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'NEW',
          tabBarStyle: { display: 'none' },
          tabBarIcon: ({ color }) => (
            <View className="w-14 h-14 rounded-full items-center justify-center shadow-lg" style={{ backgroundColor: '#131f00', bottom: 10 }}>
              <PlusCircle size={34} color="#C4F26B" />
            </View>
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'CHAT',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ backgroundColor: focused ? '#FFFFFF' : 'transparent', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 24 }}>
              <MessageSquare size={26} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'SQUAD',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ backgroundColor: focused ? '#FFFFFF' : 'transparent', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 24 }}>
              <User size={26} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="match/[id]"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
    </Tabs>
  );
}
