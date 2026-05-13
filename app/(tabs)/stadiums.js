import { LinearGradient } from 'expo-linear-gradient';
import { Activity, ChevronRight, MapPin, Zap } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../lib/supabase';

export default function StadiumsScreen() {
    const theme = useTheme();
    const [stadiums, setStadiums] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStadiums() {
            const { data, error } = await supabase.from('stadiums').select('*').eq('is_active', true);
            if (!error) setStadiums(data);
            setLoading(false);
        }
        fetchStadiums();
    }, []);

    return (
        <View className="flex-1" style={{ backgroundColor: theme.background }}>
            <StatusBar barStyle="light-content" backgroundColor="#237D2C" />
            <SafeAreaView style={{ backgroundColor: '#237D2C' }} edges={['top']}>
                <View className="px-6 pt-4 pb-6 flex-row justify-between items-center border-b" style={{ backgroundColor: '#237D2C', borderBottomColor: 'rgba(255,255,255,0.1)' }}>
                    <View className="flex-row items-center gap-3">
                        <Image source={require('../../assets/images/logoo.png')} style={{ width: 40, height: 40, resizeMode: 'contain' }} />
                        <Text className="text-3xl font-black mt-1" style={{ color: '#FFFFFF' }}>ARENAS ÉLITE</Text>
                    </View>
                </View>
            </SafeAreaView>
            <View className="flex-1" style={{ backgroundColor: theme.background }}>

                {loading ? (
                    <View className="flex-1 justify-center items-center">
                        <ActivityIndicator color={theme.accent} size="large" />
                    </View>
                ) : (
                    <FlatList
                        data={stadiums}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100, paddingTop: 20 }}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                className="rounded-[32px] p-6 mb-5 border shadow-2xl"
                                style={{ backgroundColor: theme.surface, borderColor: theme.border }}
                                activeOpacity={0.9}
                            >
                                <View className="flex-row justify-between items-start mb-4">
                                    <View className="flex-1">
                                        <View className="flex-row items-center mb-1">
                                            <Zap size={10} color={theme.accent} />
                                            <Text className="text-[9px] font-black uppercase tracking-widest ml-1" style={{ color: theme.accent }}>{item.capacity} PLACES</Text>
                                        </View>
                                        <Text className="text-2xl font-black leading-tight" style={{ color: theme.text }}>{item.name}</Text>
                                        <View className="flex-row items-center mt-2">
                                            <View className="px-3 py-1 rounded-full flex-row items-center border" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
                                                <MapPin size={10} color={theme.accent} />
                                                <Text className="text-[10px] font-bold ml-1 uppercase" style={{ color: theme.textSecondary }} numberOfLines={1}>{item.location}</Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>

                                <Text className="text-xs font-medium mb-6 leading-5" style={{ color: theme.textSecondary }} numberOfLines={3}>
                                    {item.description || "Un terrain de classe mondiale optimisé pour les performances de haut niveau."}
                                </Text>

                                <View className="flex-row justify-between items-center pt-5 border-t" style={{ borderTopColor: theme.border }}>
                                    <View>
                                        <Text className="text-[9px] uppercase tracking-widest font-black" style={{ color: theme.textSecondary }}>Tarif Session</Text>
                                        <Text className="font-black text-2xl" style={{ color: theme.text }}>{item.price_per_hour} <Text className="text-sm" style={{ color: theme.accent }}>MAD</Text></Text>
                                    </View>

                                    <TouchableOpacity className="overflow-hidden rounded-2xl">
                                        <LinearGradient colors={[theme.accent, theme.accentDeep]} className="px-6 py-3 flex-row items-center">
                                            <Text className="text-[#131f00] font-black text-xs uppercase mr-2">Explorer</Text>
                                            <ChevronRight size={14} color="#131f00" />
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={
                            <View className="items-center py-20">
                                <Activity size={40} color={theme.border} />
                                <Text className="font-black mt-4 uppercase" style={{ color: theme.textSecondary }}>Aucune arène disponible</Text>
                            </View>
                        }
                    />
                )}
            </View>
        </View>
    );
}
