import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Bell, Calendar, ChevronRight, Clock, MapPin, Search, Trophy, Users } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../providers/AuthProvider';

function MatchCard({ match, onPress, theme }) {
  const date = new Date(match.scheduled_at);
  const dateStr = date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  return (
    <TouchableOpacity
      className="rounded-[32px] p-5 mb-4 border shadow-2xl"
      onPress={onPress}
      activeOpacity={0.9}
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <View className="flex-row justify-between items-center mb-4">
        <View className="flex-row items-center">
          <View className="w-10 h-10 rounded-xl items-center justify-center mr-3" style={{ backgroundColor: theme.accent + '15' }}>
            <Trophy size={18} color={theme.accent} />
          </View>
          <View>
            <Text className="font-black text-lg leading-tight" style={{ color: theme.text }} numberOfLines={1}>
              {match.title || match.stadiums?.name || 'Match Élite'}
            </Text>
            <Text className="text-[9px] font-black uppercase tracking-widest" style={{ color: theme.textSecondary }}>
              {match.format ?? '5 VS 5'} • {match.is_public ? 'PUBLIC' : 'PRIVÉ'}
            </Text>
          </View>
        </View>
      </View>

      <View className="rounded-2xl p-4 gap-3" style={{ backgroundColor: theme.background }}>
        <View className="flex-row items-center">
          <MapPin size={12} color={theme.accent} />
          <Text className="text-xs ml-2 font-bold" style={{ color: theme.textSecondary }} numberOfLines={1}>
            {match.location || match.stadiums?.location || 'Lieu non spécifié'}
          </Text>
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Calendar size={12} color={theme.accent} />
            <Text className="text-xs ml-2 font-bold" style={{ color: theme.textSecondary }}>{dateStr}</Text>
          </View>
          <View className="flex-row items-center">
            <Clock size={12} color={theme.accent} />
            <Text className="text-xs ml-2 font-bold" style={{ color: theme.textSecondary }}>{timeStr}</Text>
          </View>
        </View>
      </View>

      <View className="mt-4 flex-row justify-between items-center px-1">
        <View className="flex-row items-center">
          <Users size={14} color={theme.accent} />
          <Text className="font-black text-xs ml-2 uppercase" style={{ color: theme.text }}>
            {match.current_players ?? 0} / {match.max_players} <Text style={{ color: theme.textSecondary }}>Unités</Text>
          </Text>
        </View>

        <View className="flex-row items-center">
          <Text className="font-black text-[10px] uppercase tracking-widest mr-2" style={{ color: theme.accent }}>Rejoindre</Text>
          <ChevronRight size={14} color={theme.accent} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const { profile } = useAuth();
  const theme = useTheme();
  const router = useRouter();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMatches = async () => {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select('*, stadiums(name, location)')
        .order('scheduled_at', { ascending: true })
        .gte('scheduled_at', new Date().toISOString());

      if (error) throw error;
      setMatches(data ?? []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMatches();
  };

  const userName = profile?.full_name?.split(' ')[0] ?? 'Agent';

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <StatusBar barStyle="light-content" backgroundColor="#237D2C" />

      <SafeAreaView style={{ backgroundColor: '#237D2C' }} edges={['top']}>
        {/* Header */}
        <View className="px-6 pt-4 pb-6 flex-row justify-between items-center" style={{ backgroundColor: '#237D2C' }}>
          <View className="flex-row items-center gap-3">
            <Image source={require('../../assets/images/logoo.png')} style={{ width: 40, height: 40, resizeMode: 'contain' }} />
            <Text className="text-3xl font-black mt-1" style={{ color: '#FFFFFF' }}>Salut, {userName} <Text style={{ color: '#C4F26B' }}>.</Text></Text>
          </View>
          <View className="flex-row items-center gap-3">
            <TouchableOpacity
              className="w-12 h-12 rounded-2xl items-center justify-center border shadow-xl"
              style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)' }}
            >
              <Bell size={22} color="#FFFFFF" />
              <View className="absolute top-3 right-3 w-2 h-2 rounded-full border-2" style={{ backgroundColor: '#C4F26B', borderColor: '#237D2C' }} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <View className="flex-1" style={{ backgroundColor: theme.background }}>
        {/* Live Search */}
        <View className="px-6 mb-6 mt-4">
          <View className="flex-row items-center rounded-[24px] px-5 h-14 border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
            <Search size={18} color={theme.accent} />
            <Text className="ml-4 text-xs font-black uppercase tracking-widest" style={{ color: theme.textSecondary }}>
              Rechercher un secteur...
            </Text>
          </View>
        </View>

        {/* Matches Scroll */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.accent}
            />
          }
        >
          <View className="flex-row justify-between items-end mb-6">
            <View>
              <Text className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.accent }}>À l'affiche</Text>
              <Text className="text-xl font-black" style={{ color: theme.text }}>MATCHS DISPONIBLES</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/map')}>
              <Text className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.textSecondary }}>Voir Carte</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator color={theme.accent} size="large" style={{ marginTop: 60 }} />
          ) : matches.length === 0 ? (
            <View className="items-center py-20 rounded-[40px] border border-dashed" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
              <View className="w-20 h-20 rounded-full items-center justify-center mb-6" style={{ backgroundColor: theme.background }}>
                <Trophy size={40} color={theme.isDark ? "#353438" : "#cbd5e1"} />
              </View>
              <Text className="text-lg font-black mb-2 uppercase" style={{ color: theme.text }}>Zone de calme</Text>
              <Text className="text-center text-xs font-bold px-10 mb-8" style={{ color: theme.textSecondary }}>
                Aucun match n'est programmé dans votre secteur pour le moment.
              </Text>
              <TouchableOpacity
                className="overflow-hidden rounded-2xl"
                onPress={() => router.push('/(tabs)/create')}
              >
                <LinearGradient colors={[theme.accent, theme.accentDeep]} className="px-8 py-4">
                  <Text className="text-[#131f00] font-black text-xs uppercase">Créer un Match</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            matches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                theme={theme}
                onPress={() => router.push(`/(tabs)/match/${match.id}`)}
              />
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}
