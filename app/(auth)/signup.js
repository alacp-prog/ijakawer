import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ChevronLeft, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../lib/supabase';

export default function Signup() {
  const router = useRouter();
  const theme = useTheme();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [position, setPosition] = useState('Attaquant');
  const [loading, setLoading] = useState(false);

  const positions = ['Attaquant', 'Milieu', 'Défenseur', 'Gardien'];

  const handleSignup = async () => {
    if (!fullName || !email || !password) {
      Alert.alert('Activation Requise', 'Veuillez remplir tous les champs du protocole.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Sécurité Commune', 'Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            position: position,
          },
        },
      });

      if (error) {
        Alert.alert('Échec de Création', error.message);
      } else {
        Alert.alert(
          'Agent Enregistré',
          'Votre compte a été initialisé avec succès. Vous pouvez maintenant accéder à la plateforme.',
          [{ text: 'Accéder au Login', onPress: () => router.replace('/(auth)/login') }]
        );
      }
    } catch (err) {
      Alert.alert('Instabilité Système', 'Une erreur inattendue est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header Area */}
            <View className="px-8 pt-8 pb-10">
              <TouchableOpacity
                className="w-12 h-12 rounded-2xl items-center justify-center border mb-10 shadow-xl"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}
                onPress={() => router.back()}
              >
                <ChevronLeft size={24} color={theme.accent} />
              </TouchableOpacity>

              <View className="flex-row items-center mb-2">
                <View className="w-1 h-8 rounded-full mr-4" style={{ backgroundColor: theme.accent }} />
                <Text className="text-[10px] font-black uppercase tracking-[4px]" style={{ color: theme.accent }}>Nouveau Membre</Text>
              </View>
              <Text className="text-5xl font-black mb-4" style={{ color: theme.text }}>
                REJOINDRE <Text style={{ color: theme.accent }}>L'ÉLITE .</Text>
              </Text>
              <Text className="text-sm font-bold leading-6" style={{ color: theme.textSecondary }}>
                Initialisez votre identité numérique pour accéder aux infrastructures Ija Kawer.
              </Text>
            </View>

            {/* Form Section */}
            <View className="px-8 flex-1">
              <View className="gap-6">
                {/* Full Name */}
                <View>
                  <Text className="text-[9px] font-black uppercase tracking-widest mb-3 ml-1" style={{ color: theme.accent }}>IDENTITÉ COMPLÈTE</Text>
                  <View className="flex-row items-center rounded-[24px] px-5 h-16 border" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                    <User size={20} color={theme.accent} />
                    <TextInput
                      className="flex-1 ml-4 text-base font-bold"
                      style={{ color: theme.text }}
                      placeholder="Nom et Prénom"
                      placeholderTextColor={theme.textSecondary}
                      value={fullName}
                      onChangeText={setFullName}
                      autoCapitalize="words"
                    />
                  </View>
                </View>

                {/* Email */}
                <View>
                  <Text className="text-[9px] font-black uppercase tracking-widest mb-3 ml-1" style={{ color: theme.accent }}>CANAL DE CONTACT</Text>
                  <View className="flex-row items-center rounded-[24px] px-5 h-16 border" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                    <Mail size={20} color={theme.accent} />
                    <TextInput
                      className="flex-1 ml-4 text-base font-bold"
                      style={{ color: theme.text }}
                      placeholder="votre@agence.com"
                      placeholderTextColor={theme.textSecondary}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>

                {/* Position Selection */}
                <View>
                  <Text className="text-[9px] font-black uppercase tracking-widest mb-3 ml-1" style={{ color: theme.accent }}>POSTE SUR LE TERRAIN</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                    {positions.map((p) => (
                      <TouchableOpacity
                        key={p}
                        onPress={() => setPosition(p)}
                        className="px-6 py-3 rounded-full mr-3 border"
                        style={[
                          { borderColor: theme.border },
                          position === p ? { backgroundColor: theme.accent, borderColor: theme.accent } : { backgroundColor: theme.background }
                        ]}
                      >
                        <Text className="text-[10px] font-black uppercase tracking-widest" style={{ color: position === p ? '#131f00' : theme.textSecondary }}>
                          {p}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Password */}
                <View>
                  <Text className="text-[9px] font-black uppercase tracking-widest mb-3 ml-1" style={{ color: theme.accent }}>CLÉ D'ACCÈS</Text>
                  <View className="flex-row items-center rounded-[24px] px-5 h-16 border" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                    <Lock size={20} color={theme.accent} />
                    <TextInput
                      className="flex-1 ml-4 text-base font-bold"
                      style={{ color: theme.text }}
                      placeholder="••••••••"
                      placeholderTextColor={theme.textSecondary}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="p-2">
                      {showPassword ? (
                        <EyeOff size={20} color={theme.textSecondary} />
                      ) : (
                        <Eye size={20} color={theme.textSecondary} />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Submit Action */}
                <TouchableOpacity
                  className="mt-8 shadow-2xl"
                  style={{ shadowColor: theme.accent }}
                  onPress={handleSignup}
                  disabled={loading}
                >
                  <LinearGradient
                    colors={[theme.accent, theme.accentDeep]}
                    className="rounded-[24px] h-16 items-center justify-center flex-row"
                  >
                    {loading ? (
                      <ActivityIndicator color="#131f00" />
                    ) : (
                      <>
                        <ShieldCheck size={20} color="#131f00" className="mr-3" />
                        <Text className="text-[#131f00] font-black text-xs uppercase tracking-widest ml-3">
                          VALIDER MON ENRÔLEMENT
                        </Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Login Redirect */}
                <TouchableOpacity
                  className="items-center py-8 mb-10"
                  onPress={() => router.replace('/(auth)/login')}
                >
                  <Text className="text-xs font-black uppercase tracking-widest" style={{ color: theme.textSecondary }}>
                    DÉJÀ OPÉRATIONNEL ? <Text style={{ color: theme.accent }}>IDENTIFICATION</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
