import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Calendar, Clock, MapPin, Plus, Search, Trophy, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../lib/supabase';

export default function AdminMatchManagement() {
  const router = useRouter();
  const theme = useTheme();
  const [matches, setMatches] = useState([]);
  const [stadiums, setStadiums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({
    stadium_id: '',
    scheduled_at: '',
    time: '20:45',
    max_players: '10'
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const { data: mData, error: mError } = await supabase
        .from('matches')
        .select('*, stadium:stadiums(name, location)')
        .order('scheduled_at', { ascending: true });

      const { data: sData, error: sError } = await supabase.from('stadiums').select('*');

      if (mError) throw mError;
      if (sError) throw sError;

      setMatches(mData || []);
      setStadiums(sData || []);
    } catch (error) {
      console.error('Error fetching matches:', error);
      Alert.alert('Erreur', 'Impossible de récupérer les données.');
    } finally {
      setLoading(false);
    }
  }

  const handleCreateMatch = async () => {
    if (!form.stadium_id || !form.scheduled_at) {
      Alert.alert('Erreur', 'Veuillez sélectionner un stade et une date.');
      return;
    }

    try {
      const combinedDateTime = `${form.scheduled_at}T${form.time}:00Z`;

      const { error } = await supabase.from('matches').insert([
        {
          stadium_id: form.stadium_id,
          scheduled_at: combinedDateTime,
          max_players: parseInt(form.max_players) || 10,
          current_players: 0,
          status: 'pending'
        }
      ]);

      if (error) throw error;

      Alert.alert('Succès', 'Nouveau match programmé.');
      setModalVisible(false);
      fetchData();
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de programmer le match.');
      console.error(error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return theme.accent;
      case 'pending': return theme.warning;
      case 'cancelled': return theme.error;
      case 'completed': return theme.success;
      default: return theme.textSecondary;
    }
  };

  const filteredMatches = matches.filter(match =>
    match.stadium?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center" style={{ backgroundColor: theme.background }}>
        <ActivityIndicator color={theme.accent} size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />

      {/* Quick Search */}
      <View className="px-5 pt-6 mb-6">
        <View className="rounded-2xl flex-row items-center px-5 py-4 border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
          <Search size={20} color={theme.accent} />
          <TextInput
            className="flex-1 ml-4 text-base font-medium"
            style={{ color: theme.text }}
            placeholder="Search fixtures..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <FlatList
        data={filteredMatches}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        renderItem={({ item }) => (
          <View className="rounded-[32px] overflow-hidden mb-6 border shadow-2xl" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
            <View className="p-6">
              <View className="flex-row justify-between items-start mb-6">
                <View className="flex-1 mr-2">
                  <Text className="text-[10px] font-black uppercase tracking-[2px] mb-1" style={{ color: theme.textSecondary }}>STADIUM VENUE</Text>
                  <Text className="text-xl font-black" style={{ color: theme.text }}>{item.stadium?.name || 'Inconnu'}</Text>
                  <Text className="text-[10px] mt-1" style={{ color: theme.textSecondary }}>{item.stadium?.location}</Text>
                </View>
                <View
                  style={{ backgroundColor: `${getStatusColor(item.status)}15`, borderColor: `${getStatusColor(item.status)}30` }}
                  className="px-3 py-1 rounded-full border"
                >
                  <Text style={{ color: getStatusColor(item.status) }} className="text-[10px] font-black uppercase">
                    {item.status}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center justify-between rounded-2xl p-4 border" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                <View className="flex-row items-center">
                  <Calendar size={16} color={theme.accent} />
                  <Text className="ml-2 font-bold text-sm" style={{ color: theme.text }}>
                    {new Date(item.scheduled_at).toLocaleDateString()}
                  </Text>
                </View>
                <View className="h-6 w-[1px]" style={{ backgroundColor: theme.border }} />
                <View className="flex-row items-center">
                  <Clock size={16} color={theme.accent} />
                  <Text className="ml-2 font-bold text-sm" style={{ color: theme.text }}>
                    {new Date(item.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity style={{ backgroundColor: theme.accent }} className="py-4 items-center">
              <Text className="font-black text-xs uppercase tracking-widest" style={{ color: theme.accentContrast }}>Manage Session</Text>
            </TouchableOpacity>
          </View>
        )}
        ListHeaderComponent={
          <View className="mb-6 rounded-[32px] overflow-hidden border" style={{ borderColor: theme.accent + '30' }}>
            <LinearGradient colors={[theme.surface, theme.background]} className="p-6">
              <Trophy size={32} color={theme.accent} className="mb-4" />
              <Text className="text-xl font-black mb-1" style={{ color: theme.text }}>Global Fixtures</Text>
              <Text className="text-xs leading-5" style={{ color: theme.textSecondary }}>Deploy new match events and coordinate stadium availability across the ecosystem.</Text>
            </LinearGradient>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        className="absolute bottom-28 right-8 w-14 h-14 rounded-2xl items-center justify-center shadow-2xl"
      >
        <LinearGradient colors={[theme.accent, theme.accentDeep]} className="w-full h-full rounded-2xl items-center justify-center">
          <Plus size={28} color={theme.accentContrast} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View className="flex-1 justify-end" style={{ backgroundColor: theme.isDark ? 'rgba(0,0,0,0.9)' : 'rgba(0,0,0,0.5)' }}>
          <View className="rounded-t-[40px] p-8 h-[85%] border-t" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
            <View className="flex-row justify-between items-center mb-8">
              <View>
                <Text className="text-[10px] font-extrabold uppercase mb-1" style={{ color: theme.accent }}>NEW FIXTURE</Text>
                <Text className="text-3xl font-black" style={{ color: theme.text }}>PROGRAMMING</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} className="w-10 h-10 rounded-xl items-center justify-center border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                <X size={20} color={theme.accent} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="mb-6">
                <Text className="mb-2 font-bold text-[10px] uppercase" style={{ color: theme.textSecondary }}>Venue Selection</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                  {stadiums.map((s) => (
                    <TouchableOpacity
                      key={s.id}
                      onPress={() => setForm({ ...form, stadium_id: s.id })}
                      className="mr-3 p-4 rounded-2xl border"
                      style={[
                        form.stadium_id === s.id
                          ? { backgroundColor: theme.accentMuted, borderColor: theme.accent }
                          : { backgroundColor: theme.background, borderColor: theme.border }
                      ]}
                    >
                      <MapPin size={16} color={form.stadium_id === s.id ? theme.accent : theme.textSecondary} className="mb-2" />
                      <Text className="font-bold text-xs" style={{ color: form.stadium_id === s.id ? theme.text : theme.textSecondary }}>{s.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View className="flex-row gap-4 mb-6">
                <View className="flex-1">
                  <Text className="mb-2 font-bold text-[10px] uppercase" style={{ color: theme.textSecondary }}>Date (YYYY-MM-DD)</Text>
                  <TextInput
                    className="border rounded-xl p-4"
                    style={{ backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }}
                    placeholder="2024-06-15"
                    placeholderTextColor={theme.textSecondary}
                    value={form.scheduled_at}
                    onChangeText={(t) => setForm({ ...form, scheduled_at: t })}
                  />
                </View>
                <View className="flex-1">
                  <Text className="mb-2 font-bold text-[10px] uppercase" style={{ color: theme.textSecondary }}>Time (HH:MM)</Text>
                  <TextInput
                    className="border rounded-xl p-4"
                    style={{ backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }}
                    placeholder="20:45"
                    placeholderTextColor={theme.textSecondary}
                    value={form.time}
                    onChangeText={(t) => setForm({ ...form, time: t })}
                  />
                </View>
              </View>

              <TouchableOpacity onPress={handleCreateMatch} className="mt-8 rounded-2xl overflow-hidden shadow-xl">
                <LinearGradient colors={[theme.accent, theme.accentDeep]} className="h-16 items-center justify-center">
                  <Text className="font-black text-lg" style={{ color: theme.accentContrast }}>DEPLOY FIXTURE</Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
