import { MessageSquare } from 'lucide-react-native';
import { Image, StatusBar, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';

export default function ChatScreen() {
  const theme = useTheme();
  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <StatusBar barStyle="light-content" backgroundColor="#237D2C" />
      <SafeAreaView style={{ backgroundColor: '#237D2C' }}>
        <View className="px-6 pt-2 pb-4 border-b flex-row justify-between items-center" style={{ backgroundColor: '#237D2C', borderBottomColor: 'rgba(255,255,255,0.1)' }}>
          <View className="flex-row items-center gap-3">
            <Image source={require('../../assets/images/logoo.png')} style={{ width: 40, height: 40, resizeMode: 'contain' }} />
            <Text className="text-3xl font-black uppercase tracking-tighter mt-1" style={{ color: '#FFFFFF' }}>MESSAGES</Text>
          </View>
        </View>
      </SafeAreaView>
      <View className="flex-1 px-6 mt-6">
        <View className="flex-1 justify-center items-center">
          <View className="w-24 h-24 rounded-full items-center justify-center mb-6" style={{ backgroundColor: theme.surface, borderStyle: 'dashed', borderWidth: 2, borderColor: theme.border }}>
            <MessageSquare size={40} color={theme.accent} opacity={0.5} />
          </View>
          <Text className="font-black uppercase text-xl" style={{ color: theme.text }}>PAS DE DISCUSSIONS</Text>
          <Text className="text-center mt-2 px-10" style={{ color: theme.textSecondary }}>
            Rejoignez un match pour débloquer le terminal de communication tactique.
          </Text>
        </View>
      </View>
    </View>
  );
}
