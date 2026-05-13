import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft,
  MapPin,
  Calendar,
  Clock,
  Users,
  Share2,
  Heart,
} from 'lucide-react-native';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../providers/AuthProvider';

export default function MatchDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const fetchMatch = async () => {
      const { data, error } = await supabase
        .from('matches')
        .select('*, stadiums(*)')
        .eq('id', id)
        .single();

      if (!error && data) setMatch(data);
      setLoading(false);
    };

    if (id) fetchMatch();
  }, [id]);

  const handleJoin = async () => {
    if (!user) {
      Alert.alert('Connexion requise', 'Vous devez être connecté pour rejoindre un match.');
      return;
    }

    setJoining(true);
    try {
      // Increment current_players
      const newCount = (match.current_players ?? 0) + 1;
      if (newCount > match.max_players) {
        Alert.alert('Complet', 'Ce match est complet.');
        setJoining(false);
        return;
      }

      const { error } = await supabase
        .from('matches')
        .update({ current_players: newCount })
        .eq('id', id);

      if (error) {
        Alert.alert('Erreur', error.message);
      } else {
        setMatch({ ...match, current_players: newCount });
        Alert.alert('Rejoindre', 'Vous avez rejoint ce match avec succès !');
      }
    } catch (err) {
      Alert.alert('Erreur', 'Une erreur inattendue est survenue.');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-[#0b1326] items-center justify-center">
        <ActivityIndicator color="#22C55E" size="large" />
      </View>
    );
  }

  if (!match) {
    return (
      <View className="flex-1 bg-[#0b1326] items-center justify-center px-6">
        <Text className="text-white text-xl font-bold mb-2">Match introuvable</Text>
        <Text className="text-gray-400 text-center mb-6">
          Ce match n'existe pas ou a été supprimé.
        </Text>
        <TouchableOpacity
          className="bg-[#22C55E] rounded-2xl px-6 py-3"
          onPress={() => router.back()}
        >
          <Text className="text-white font-bold">Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const date = new Date(match.scheduled_at);
  const dateStr = date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const spotsLeft = match.max_players - (match.current_players ?? 0);
  const isFull = spotsLeft <= 0;

  return (
    <View className="flex-1 bg-[#0b1326]">
      <StatusBar barStyle="light-content" />
      <SafeAreaView className="flex-1">
        {/* Header */}
        <View className="px-6 pt-2 pb-4 flex-row justify-between items-center">
          <TouchableOpacity
            className="w-10 h-10 rounded-full bg-white/10 items-center justify-center"
            onPress={() => router.back()}
          >
            <ChevronLeft size={20} color="#fff" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-bold">Détails du match</Text>
          <TouchableOpacity className="w-10 h-10 rounded-full bg-white/10 items-center justify-center">
            <Share2 size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
          {/* Title */}
          <View className="bg-[#111827] rounded-3xl p-6 border border-white/5 mb-4">
            <View className="flex-row justify-between items-start mb-4">
              <Text className="text-white text-2xl font-bold flex-1 pr-2">
                {match.title || match.stadiums?.name || 'Match de Football'}
              </Text>
              <View className="bg-[#22C55E]/20 rounded-full px-3 py-1">
                <Text className="text-[#22C55E] text-xs font-semibold">
                  {match.status === 'open' ? 'Public' : 'Privé'}
                </Text>
              </View>
            </View>

            {/* Info rows */}
            <View className="gap-3">
              <View className="flex-row items-center">
                <View className="w-8 h-8 rounded-lg bg-[#22C55E]/20 items-center justify-center mr-3">
                  <MapPin size={16} color="#22C55E" />
                </View>
                <Text className="text-gray-300 text-base flex-1">
                  {match.location || match.stadiums?.location || 'Lieu non spécifié'}
                </Text>
              </View>

              <View className="flex-row items-center">
                <View className="w-8 h-8 rounded-lg bg-[#3B82F6]/20 items-center justify-center mr-3">
                  <Calendar size={16} color="#3B82F6" />
                </View>
                <Text className="text-gray-300 text-base capitalize">{dateStr}</Text>
              </View>

              <View className="flex-row items-center">
                <View className="w-8 h-8 rounded-lg bg-[#A855F7]/20 items-center justify-center mr-3">
                  <Clock size={16} color="#A855F7" />
                </View>
                <Text className="text-gray-300 text-base">{timeStr}</Text>
              </View>

              <View className="flex-row items-center">
                <View className="w-8 h-8 rounded-lg bg-[#F59E0B]/20 items-center justify-center mr-3">
                  <Users size={16} color="#F59E0B" />
                </View>
                <Text className="text-gray-300 text-base">
                  {match.current_players ?? 0}/{match.max_players} joueurs
                  {isFull ? ' (Complet)' : ` · ${spotsLeft} place${spotsLeft > 1 ? 's' : ''} restante${spotsLeft > 1 ? 's' : ''}`}
                </Text>
              </View>
            </View>
          </View>

          {/* Tags */}
          <View className="flex-row gap-2 mb-4">
            <View className="bg-white/10 rounded-full px-4 py-2">
              <Text className="text-gray-300 text-sm font-medium">
                ⚽ {match.format ?? '5v5'}
              </Text>
            </View>
            <View className="bg-white/10 rounded-full px-4 py-2">
              <Text className="text-gray-300 text-sm font-medium">
                🏆 {match.level ?? 'Tous niveaux'}
              </Text>
            </View>
          </View>

          {/* Description */}
          {match.description ? (
            <View className="bg-[#111827] rounded-2xl p-4 border border-white/5 mb-4">
              <Text className="text-white font-semibold mb-2">Description</Text>
              <Text className="text-gray-400 leading-6">{match.description}</Text>
            </View>
          ) : null}

          {/* Players progress */}
          <View className="bg-[#111827] rounded-2xl p-4 border border-white/5 mb-6">
            <View className="flex-row justify-between mb-2">
              <Text className="text-white font-semibold">Joueurs inscrits</Text>
              <Text className="text-gray-400 text-sm">
                {match.current_players ?? 0}/{match.max_players}
              </Text>
            </View>
            <View className="h-2 bg-white/10 rounded-full overflow-hidden">
              <View
                className="h-full rounded-full bg-[#22C55E]"
                style={{
                  width: `${Math.min(
                    ((match.current_players ?? 0) / match.max_players) * 100,
                    100
                  )}%`,
                }}
              />
            </View>
          </View>
        </ScrollView>

        {/* Join Button */}
        <View className="px-6 pb-6">
          <TouchableOpacity
            className={`rounded-2xl h-14 items-center justify-center ${
              isFull ? 'bg-gray-700' : 'bg-[#22C55E]'
            }`}
            onPress={handleJoin}
            disabled={isFull || joining}
          >
            {joining ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-bold text-lg">
                {isFull ? 'Match complet' : 'Rejoindre ce match'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}
