import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Activity, Award, Calendar, ChevronRight, LogOut, Phone, Settings, Shield, User as UserIcon, X, Zap } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../providers/AuthProvider';

function StatCard({ label, value, icon: Icon, color, theme }) {
  return (
    <View className="flex-1 rounded-[24px] p-4 border items-center" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
      <View
        className="w-10 h-10 rounded-xl items-center justify-center mb-3"
        style={{ backgroundColor: color + '15' }}
      >
        <Icon size={18} color={color} />
      </View>
      <Text className="text-xl font-black" style={{ color: theme.text }}>{value}</Text>
      <Text className="text-[9px] font-black uppercase tracking-widest mt-1 text-center" style={{ color: theme.textSecondary }}>{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { profile, user, refreshProfile } = useAuth();
  const theme = useTheme();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [myMatches, setMyMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Form state
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    position: profile?.position || 'Attaquant',
    phone: profile?.phone || '',
  });

  const positions = ['Attaquant', 'Milieu', 'Défenseur', 'Gardien'];

  const displayName = profile?.full_name ?? user?.email?.split('@')[0] ?? 'Agent';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  useEffect(() => {
    if (!user) return;
    const fetchMyMatches = async () => {
      const { data } = await supabase
        .from('matches')
        .select('*, stadiums(name, location)')
        .eq('creator_id', user.id)
        .order('scheduled_at', { ascending: false });

      setMyMatches(data ?? []);
      setLoadingMatches(false);
    };
    fetchMyMatches();
  }, [user]);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        position: profile.position || 'Attaquant',
        phone: profile.phone || '',
      });
    }
  }, [profile]);

  const handleUpdateProfile = async () => {
    if (!form.full_name) {
      Alert.alert('Erreur', 'Le nom est requis.');
      return;
    }

    setUpdating(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: form.full_name,
          position: form.position,
          phone: form.phone,
        })
        .eq('id', user.id);

      if (error) throw error;

      await refreshProfile();
      setEditModalVisible(false);
      Alert.alert('Succès', 'Profil mis à jour avec succès.');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de mettre à jour le profil.');
    } finally {
      setUpdating(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Mettre fin à la session ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);
            await supabase.auth.signOut();
            setLoggingOut(false);
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <StatusBar barStyle="light-content" backgroundColor="#237D2C" />
      <SafeAreaView style={{ backgroundColor: '#237D2C' }} edges={['top']}>
        {/* Header */}
        <View className="px-6 pt-4 pb-6 flex-row justify-between items-center" style={{ backgroundColor: '#237D2C' }}>
          <View className="flex-row items-center gap-3">
            <Image source={require('../../assets/images/logoo.png')} style={{ width: 40, height: 40, resizeMode: 'contain' }} />
            <Text className="text-2xl font-black mt-1" style={{ color: '#FFFFFF' }}>{displayName}</Text>
          </View>
          <View className="flex-row items-center gap-3">
            <TouchableOpacity
              onPress={() => setEditModalVisible(true)}
              className="w-12 h-12 rounded-2xl items-center justify-center border shadow-xl"
              style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)' }}
            >
              <Settings size={18} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleLogout}
              disabled={loggingOut}
              className="w-12 h-12 rounded-2xl items-center justify-center border"
              style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
            >
              <LogOut size={22} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <View className="flex-1">
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          {/* Profile Hero */}
          <View
            className="mx-6 rounded-[40px] p-8 border mb-8 relative overflow-hidden shadow-2xl"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
          >
            <LinearGradient
              colors={[theme.accent + '0a', 'transparent']}
              className="absolute inset-0"
            />
            <View className="items-center">
              <View className="w-24 h-24 rounded-3xl items-center justify-center mb-6 border shadow-2xl" style={{ backgroundColor: theme.background, borderColor: theme.accent + '20' }}>
                <Text className="text-4xl font-black tracking-tighter" style={{ color: theme.accent }}>{initials}</Text>
              </View>
              <Text className="text-2xl font-black mb-1" style={{ color: theme.text }}>{displayName}</Text>
              <Text className="text-xs font-bold mb-6 italic" style={{ color: theme.textSecondary }}>{profile?.position || 'Joueur Standard'}</Text>

              <View className="flex-row gap-2">
                <View className="rounded-full px-4 py-1.5 border" style={{ backgroundColor: theme.accent + '10', borderColor: theme.accent + '20' }}>
                  <Text className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.accent }}>
                    Statut: {profile?.is_active ? 'Actif' : 'En Pause'}
                  </Text>
                </View>
                {profile?.role === 'admin' && (
                  <TouchableOpacity
                    onPress={() => router.push('/(admin)')}
                    className="rounded-full px-4 py-1.5 border flex-row items-center"
                    style={{ backgroundColor: theme.red + '10', borderColor: theme.red + '20' }}
                  >
                    <Shield size={10} color={theme.red} />
                    <Text className="text-[10px] font-black uppercase tracking-widest ml-1.5" style={{ color: theme.red }}>Admin</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>

          {/* Activity Matrix */}
          <View className="px-6 mb-8">
            <View className="flex-row justify-between items-end mb-6 px-1">
              <View>
                <Text className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.accent }}>Performances</Text>
                <Text className="text-xl font-black" style={{ color: theme.text }}>VOS STATISTIQUES</Text>
              </View>
            </View>
            <View className="flex-row gap-3">
              <StatCard
                label="Matchs"
                value={loadingMatches ? '...' : myMatches.length}
                icon={Calendar}
                color={theme.accent}
                theme={theme}
              />
              <StatCard
                label="Niveau"
                value="ELITE"
                icon={Award}
                color={theme.accentDeep}
                theme={theme}
              />
              <StatCard
                label="Forme"
                value="98%"
                icon={Activity}
                color={theme.accent}
                theme={theme}
              />
            </View>
          </View>

          {/* Operational History */}
          <View className="px-6">
            <Text className="text-[10px] font-black uppercase tracking-widest mb-4 px-1" style={{ color: theme.textSecondary }}>Historique des Matchs</Text>

            {loadingMatches ? (
              <ActivityIndicator color={theme.accent} />
            ) : myMatches.length === 0 ? (
              <View className="rounded-[32px] p-8 border border-dashed items-center" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                <Zap size={32} color={theme.textSecondary} opacity={0.5} />
                <Text className="font-black text-xs uppercase mt-4" style={{ color: theme.textSecondary }}>Aucune donnée historique</Text>
              </View>
            ) : (
              myMatches.map((match) => {
                const date = new Date(match.scheduled_at);
                const dateStr = date.toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                });
                return (
                  <TouchableOpacity
                    key={match.id}
                    className="rounded-[24px] p-5 mb-3 border flex-row justify-between items-center"
                    style={{ backgroundColor: theme.surface, borderColor: theme.border }}
                  >
                    <View className="flex-1">
                      <Text className="font-bold text-base leading-tight mb-1" style={{ color: theme.text }} numberOfLines={1}>
                        {match.title || match.stadiums?.name || 'Match Tactical'}
                      </Text>
                      <View className="flex-row items-center">
                        <Text className="text-[10px] font-black uppercase" style={{ color: theme.textSecondary }}>{dateStr}</Text>
                        <Text className="mx-2" style={{ color: theme.border }}>•</Text>
                        <Text className="text-[10px] font-black uppercase" style={{ color: theme.textSecondary }}>{match.format}</Text>
                      </View>
                    </View>
                    <View className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: theme.background }}>
                      <ChevronRight size={16} color={theme.accent} opacity={0.3} />
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        </ScrollView>
      </View>

      {/* Edit Profile Modal */}
      <Modal visible={isEditModalVisible} animationType="slide" transparent>
        <View className="flex-1 justify-end" style={{ backgroundColor: theme.isDark ? 'rgba(19,19,22,0.95)' : 'rgba(0,0,0,0.5)' }}>
          <View className="rounded-t-[40px] p-8 h-[80%] border-t shadow-2xl" style={{ backgroundColor: theme.surface, borderTopColor: theme.accent + '20' }}>
            <View className="flex-row justify-between items-center mb-10">
              <View>
                <Text className="text-[10px] font-black uppercase mb-1 tracking-widest" style={{ color: theme.accent }}>Modification Profil</Text>
                <Text className="text-3xl font-black" style={{ color: theme.text }}>ÉDITER</Text>
              </View>
              <TouchableOpacity
                onPress={() => setEditModalVisible(false)}
                className="w-12 h-12 rounded-2xl items-center justify-center border"
                style={{ backgroundColor: theme.background, borderColor: theme.border }}
              >
                <X size={20} color={theme.accent} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="space-y-8">
              {/* Full Name */}
              <View>
                <Text className="text-[9px] font-black uppercase tracking-widest mb-3 ml-1" style={{ color: theme.accent }}>IDENTITÉ</Text>
                <View className="flex-row items-center rounded-[24px] px-5 h-16 border" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                  <UserIcon size={20} color={theme.accent} />
                  <TextInput
                    className="flex-1 ml-4 text-base font-bold"
                    style={{ color: theme.text }}
                    placeholder="Nom complet"
                    placeholderTextColor={theme.textSecondary}
                    value={form.full_name}
                    onChangeText={(t) => setForm({ ...form, full_name: t })}
                  />
                </View>
              </View>

              {/* Phone */}
              <View>
                <Text className="text-[9px] font-black uppercase tracking-widest mb-3 ml-1" style={{ color: theme.accent }}>CONTACT</Text>
                <View className="flex-row items-center rounded-[24px] px-5 h-16 border" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                  <Phone size={20} color={theme.accent} />
                  <TextInput
                    className="flex-1 ml-4 text-base font-bold"
                    style={{ color: theme.text }}
                    placeholder="Téléphone"
                    placeholderTextColor={theme.textSecondary}
                    value={form.phone}
                    onChangeText={(t) => setForm({ ...form, phone: t })}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              {/* Position */}
              <View>
                <Text className="text-[9px] font-black uppercase tracking-widest mb-3 ml-1" style={{ color: theme.accent }}>POSTE PRÉFÉRÉ</Text>
                <View className="flex-row flex-wrap gap-2">
                  {positions.map((p) => (
                    <TouchableOpacity
                      key={p}
                      onPress={() => setForm({ ...form, position: p })}
                      className="px-6 py-3 rounded-full border"
                      style={[
                        { borderColor: theme.border },
                        form.position === p ? { backgroundColor: theme.accent, borderColor: theme.accent } : { backgroundColor: theme.background }
                      ]}
                    >
                      <Text className="text-[10px] font-black uppercase tracking-widest" style={{ color: form.position === p ? '#131f00' : theme.textSecondary }}>
                        {p}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                onPress={handleUpdateProfile}
                disabled={updating}
                className="mt-10 overflow-hidden rounded-[24px]"
              >
                <LinearGradient colors={[theme.accent, theme.accentDeep]} className="h-16 items-center justify-center">
                  {updating ? (
                    <ActivityIndicator color="#131f00" />
                  ) : (
                    <Text className="text-[#131f00] font-black text-xs uppercase tracking-widest">
                      ENREGISTRER LES MODIFICATIONS
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View >
  );
}
