import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ChevronRight, Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export default function Login() {
  const router = useRouter();
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Champs requis', 'Veuillez remplir tous les champs pour continuer.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        Alert.alert('Échec de connexion', 'Email ou mot de passe incorrect.');
      }
    } catch (err) {
      Alert.alert('Erreur', 'Une erreur inattendue est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      const redirectUri = Linking.createURL('/');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUri,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;

      if (data?.url) {
        const res = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);
        if (res.type === 'success' && res.url) {
          const cleanUrl = res.url.replace('#', '?');
          const urlObj = new URL(cleanUrl);
          const accessToken = urlObj.searchParams.get('access_token');
          const refreshToken = urlObj.searchParams.get('refresh_token');

          if (accessToken && refreshToken) {
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
          }
        }
      }
    } catch (error) {
      Alert.alert('Connexion Google', "Impossible de se connecter avec Google pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <LinearGradient
        colors={[theme.background, theme.surface]}
        className="absolute inset-0"
      />

      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
          >
            {/* Header / Brand */}
            <View className="items-center justify-center pt-10 pb-8">
              <View className="relative">
                <View className="absolute -inset-4 rounded-full blur-3xl opacity-20" style={{ backgroundColor: theme.accent }} />
                <Image
                  source={require('../../assets/images/logoo.png')}
                  className="w-32 h-32"
                  style={{ resizeMode: 'contain', tintColor: theme.isDark ? undefined : theme.accent }}
                />
              </View>
              <Text className="font-black text-4xl mt-4 tracking-tighter" style={{ color: theme.text }}>
                IJA<Text style={{ color: theme.accent }}>KAWER</Text>
              </Text>
              <Text className="font-bold text-xs uppercase tracking-[4px] mt-1" style={{ color: theme.textSecondary }}>
                Elite Football Platform
              </Text>
            </View>

            {/* Login Card */}
            <View className="px-8 mt-4">
              <View className="rounded-[40px] p-8 border shadow-2xl" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                <View className="mb-8">
                  <Text className="text-3xl font-black mb-1" style={{ color: theme.text }}>Connexion</Text>
                  <Text className="font-medium" style={{ color: theme.textSecondary }}>Bon retour parmi nous !</Text>
                </View>

                {/* Email Field */}
                <View className="mb-6">
                  <Text className="font-black text-[10px] uppercase mb-2 ml-1" style={{ color: theme.textSecondary }}>Identifiant Email</Text>
                  <View className="flex-row items-center rounded-2xl px-5 h-16 border" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                    <Mail size={18} color={theme.accent} />
                    <TextInput
                      className="flex-1 ml-4 font-bold"
                      style={{ color: theme.text }}
                      placeholder="nom@exemple.com"
                      placeholderTextColor={theme.textSecondary}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                {/* Password Field */}
                <View className="mb-4">
                  <Text className="font-black text-[10px] uppercase mb-2 ml-1" style={{ color: theme.textSecondary }}>Mot de passe</Text>
                  <View className="flex-row items-center rounded-2xl px-5 h-16 border" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                    <Lock size={18} color={theme.accent} />
                    <TextInput
                      className="flex-1 ml-4 font-bold"
                      style={{ color: theme.text }}
                      placeholder="••••••••"
                      placeholderTextColor={theme.textSecondary}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      {showPassword ? (
                        <EyeOff size={18} color={theme.textSecondary} />
                      ) : (
                        <Eye size={18} color={theme.textSecondary} />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity className="self-end mb-8">
                  <Text className="font-black text-xs uppercase tracking-widest" style={{ color: theme.accent }}>Oublié ?</Text>
                </TouchableOpacity>

                {/* Sign In Button */}
                <TouchableOpacity
                  className="overflow-hidden rounded-2xl mb-8 shadow-xl"
                  onPress={handleLogin}
                  disabled={loading}
                >
                  <LinearGradient
                    colors={[theme.accent, theme.accentDeep]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    className="h-16 flex-row items-center justify-center px-6"
                  >
                    {loading ? (
                      <ActivityIndicator color="#131f00" />
                    ) : (
                      <>
                        <Text className="text-[#131f00] font-black text-lg mr-2 uppercase">Se Connecter</Text>
                        <ChevronRight size={20} color="#131f00" />
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Social Login */}
                <View className="items-center">
                  <View className="flex-row items-center mb-6 w-full">
                    <View className="flex-1 h-[1px]" style={{ backgroundColor: theme.border }} />
                    <Text className="mx-4 font-black text-[10px] uppercase" style={{ color: theme.textSecondary }}>OU CONTINUER AVEC</Text>
                    <View className="flex-1 h-[1px]" style={{ backgroundColor: theme.border }} />
                  </View>

                  <View className="flex-row gap-4">
                    <TouchableOpacity
                      onPress={handleGoogleLogin}
                      className="w-16 h-16 rounded-full items-center justify-center border"
                      style={{ backgroundColor: theme.background, borderColor: theme.border }}
                    >
                      <FontAwesome name="google" size={24} color="#EA4335" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      className="w-16 h-16 rounded-full items-center justify-center border"
                      style={{ backgroundColor: theme.background, borderColor: theme.border }}
                    >
                      <FontAwesome name="apple" size={24} color={theme.text} />
                    </TouchableOpacity>
                  </View>
                </View>

                <View className="flex-row justify-center mt-10">
                  <Text className="font-bold" style={{ color: theme.textSecondary }}>Nouveau sur Ija Kawer ? </Text>
                  <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
                    <Text className="font-black uppercase text-xs" style={{ color: theme.accent }}>Créer un compte</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
