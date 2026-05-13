import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { Alert } from 'react-native';
import '../global.css';
import { supabase } from '../lib/supabase';
import { AuthProvider, useAuth } from '../providers/AuthProvider';

function RootLayoutNav() {
  const { session, profile, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inAdminGroup = segments[0] === '(admin)';

    // Account activation check
    if (session && profile && profile.is_active === false) {
      supabase.auth.signOut();
      Alert.alert(
        "Compte désactivé",
        "Votre accès a été suspendu. Veuillez contacter l'administrateur.",
        [{ text: "OK" }]
      );
      return;
    }

    if (!session && !inAuthGroup) {
      // Not signed in — redirect to onboarding
      router.replace('/(auth)/onboarding');
    } else if (session && inAuthGroup) {
      // Signed in — redirect based on role
      if (profile?.role === 'admin') {
        router.replace('/(admin)');
      } else {
        router.replace('/(tabs)');
      }
    } else if (session && !inAdminGroup && profile?.role === 'admin' && segments[0] === '(tabs)') {
      // Admin trying to access player tabs — redirect to admin
      router.replace('/(admin)');
    }
  }, [session, profile, loading, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(admin)" options={{ headerShown: false }} />
    </Stack>
  );
}


export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
