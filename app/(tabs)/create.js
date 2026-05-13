import { useRouter } from 'expo-router';
import { Calendar, Clock, Users } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StatusBar,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../providers/AuthProvider';

export default function CreateMatch() {
  const { user } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [stadiums, setStadiums] = useState([]);
  const [loadingStadiums, setLoadingStadiums] = useState(true);
  const [form, setForm] = useState({
    stadiumId: '',
    date: '',
    time: '',
    maxPlayers: '10',
    status: 'open',
  });

  useEffect(() => {
    async function fetchStadiums() {
      try {
        const { data, error } = await supabase.from('stadiums').select('*').order('name');
        if (error) throw error;
        setStadiums(data || []);
        if (data && data.length > 0) {
          setForm(f => ({ ...f, stadiumId: data[0].id }));
        }
      } catch (error) {
        console.error('Error fetching stadiums:', error);
      } finally {
        setLoadingStadiums(false);
      }
    }
    fetchStadiums();
  }, []);

  const handleCreate = async () => {
    if (!form.stadiumId || !form.date || !form.time) {
      Alert.alert('Erreur', 'Veuillez remplir les champs obligatoires (stade, date, heure).');
      return;
    }

    setLoading(true);
    try {
      const dateTimeStr = `${form.date}T${form.time}:00`;
      const dateTime = new Date(dateTimeStr);

      if (isNaN(dateTime.getTime())) {
        Alert.alert('Erreur', 'Format de date ou d\'heure invalide. Utilisez AAAA-MM-JJ et HH:MM.');
        setLoading(false);
        return;
      }

      const { error } = await supabase.from('matches').insert([
        {
          stadium_id: form.stadiumId,
          scheduled_at: dateTime.toISOString(),
          max_players: parseInt(form.maxPlayers, 10),
          creator_id: user?.id,
          current_players: 1,
          status: form.status,
        },
      ]);

      if (error) {
        Alert.alert('Erreur', error.message);
      } else {
        Alert.alert('Match créé !', 'Votre match a été publié avec succès.', [
          { text: 'OK', onPress: () => router.replace('/(tabs)') },
        ]);
      }
    } catch (err) {
      Alert.alert('Erreur', 'Une erreur inattendue est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({ label, icon: Icon, placeholder, value, onChangeText, keyboardType }) => (
    <View className="mb-4">
      <Text className="text-sm font-black uppercase tracking-widest mb-3" style={{ color: theme.accent }}>{label}</Text>
      <View className="flex-row items-center rounded-2xl px-4 h-14 border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
        {Icon && <Icon size={18} color={theme.accent} />}
        <TextInput
          className="flex-1 ml-3 text-base font-bold"
          style={{ color: theme.text }}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType ?? 'default'}
        />
      </View>
    </View>
  );

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <StatusBar barStyle="light-content" backgroundColor="#237D2C" />
      <SafeAreaView style={{ backgroundColor: '#237D2C' }}>
        {/* Header */}
        <View className="px-6 pt-2 pb-4 flex-row justify-between items-center border-b" style={{ backgroundColor: '#237D2C', borderBottomColor: 'rgba(255,255,255,0.1)' }}>
          <View className="flex-row items-center gap-3">
            <Image source={require('../../assets/images/logoo.png')} style={{ width: 40, height: 40, resizeMode: 'contain' }} />
            <Text className="text-3xl font-black uppercase tracking-tighter mt-1" style={{ color: '#FFFFFF' }}>CRÉER UN MATCH</Text>
          </View>
        </View>
      </SafeAreaView>

      <View className="flex-1">

        <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
          {/* Stadium Selection */}
          <View className="mb-6">
            <Text className="text-sm font-black uppercase tracking-widest mb-3" style={{ color: theme.textSecondary }}>Sélectionnez un stade *</Text>
            {loadingStadiums ? (
              <ActivityIndicator color={theme.accent} />
            ) : (
              <View className="gap-2">
                {stadiums.map((s) => (
                  <TouchableOpacity
                    key={s.id}
                    onPress={() => setForm({ ...form, stadiumId: s.id })}
                    className="p-4 rounded-2xl border"
                    style={[
                      form.stadiumId === s.id
                        ? { backgroundColor: theme.accent + '20', borderColor: theme.accent }
                        : { backgroundColor: theme.surface, borderColor: theme.border }
                    ]}
                  >
                    <View className="flex-row justify-between items-center">
                      <View>
                        <Text className="font-bold text-lg" style={{ color: form.stadiumId === s.id ? theme.accent : theme.text }}>
                          {s.name}
                        </Text>
                        <Text className="text-[10px] uppercase font-bold mt-1" style={{ color: theme.textSecondary }}>{s.location}</Text>
                      </View>
                      {form.stadiumId === s.id && <View className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.accent }} />}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Date & Time */}
          <View className="flex-row gap-3 mb-6">
            <View className="flex-1">
              <Text className="text-sm font-black uppercase tracking-widest mb-3" style={{ color: theme.textSecondary }}>Date * (AAAA-MM-JJ)</Text>
              <View className="flex-row items-center rounded-2xl px-4 h-14 border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                <Calendar size={18} color={theme.accent} />
                <TextInput
                  className="flex-1 ml-3 text-base font-bold"
                  style={{ color: theme.text }}
                  placeholder="2026-05-20"
                  placeholderTextColor={theme.textSecondary}
                  value={form.date}
                  onChangeText={(v) => setForm({ ...form, date: v })}
                />
              </View>
            </View>
            <View className="flex-1">
              <Text className="text-sm font-black uppercase tracking-widest mb-3" style={{ color: theme.textSecondary }}>Heure * (HH:MM)</Text>
              <View className="flex-row items-center rounded-2xl px-4 h-14 border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                <Clock size={18} color={theme.accent} />
                <TextInput
                  className="flex-1 ml-3 text-base font-bold"
                  style={{ color: theme.text }}
                  placeholder="18:00"
                  placeholderTextColor={theme.textSecondary}
                  value={form.time}
                  onChangeText={(v) => setForm({ ...form, time: v })}
                />
              </View>
            </View>
          </View>

          <InputField
            label="Joueurs max"
            icon={Users}
            placeholder="10"
            value={form.maxPlayers}
            onChangeText={(v) => setForm({ ...form, maxPlayers: v })}
            keyboardType="number-pad"
          />

          {/* Status toggle */}
          <View className="flex-row items-center justify-between rounded-2xl p-5 mb-8 border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
            <View className="flex-1 mr-4">
              <Text className="font-black uppercase text-sm" style={{ color: theme.text }}>Match ouvert</Text>
              <Text className="text-xs mt-1" style={{ color: theme.textSecondary }}>
                Permettre à d'autres joueurs de rejoindre
              </Text>
            </View>
            <Switch
              value={form.status === 'open'}
              onValueChange={(v) => setForm({ ...form, status: v ? 'open' : 'closed' })}
              trackColor={{ false: theme.border, true: theme.accent }}
              thumbColor={form.status === 'open' ? '#131f00' : theme.textSecondary}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            className="rounded-2xl h-16 items-center justify-center mb-12 shadow-xl"
            style={{ backgroundColor: theme.accent }}
            onPress={handleCreate}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#131f00" />
            ) : (
              <Text className="text-[#131f00] font-black text-xl uppercase italic">PUBLIER LE MATCH</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View >
  );
}
