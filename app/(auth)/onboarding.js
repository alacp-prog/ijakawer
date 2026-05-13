import { useRouter } from 'expo-router';
import { MapPin, MessageSquare, Users } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: 1,
    icon: MapPin,
    title: 'Trouve des matchs près de toi',
    subtitle: 'Découvre des parties de football organisées autour de toi et rejoins la communauté locale.',
    color: '#bef264',
  },
  {
    id: 2,
    icon: Users,
    title: 'Crée ta propre équipe',
    subtitle: 'Organise tes propres matchs, fixe les règles et invite d\'autres joueurs à rejoindre l\'aventure.',
    color: '#bef264',
  },
  {
    id: 3,
    icon: MessageSquare,
    title: 'Connecte-toi avec les joueurs',
    subtitle: 'Discute avec les autres participants, coordonne ton équipe et construis ton réseau de joueurs.',
    color: '#bef264',
  },
];

export default function Onboarding() {
  const router = useRouter();
  const theme = useTheme();
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleScroll = (event) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      scrollRef.current?.scrollTo({ x: (currentIndex + 1) * width, animated: true });
      setCurrentIndex(currentIndex + 1);
    } else {
      router.replace('/(auth)/login');
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {slides.map((slide) => {
          const Icon = slide.icon;
          return (
            <View
              key={slide.id}
              style={{ width }}
              className="flex-1 items-center justify-center px-8"
            >
              <View
                className="w-24 h-24 rounded-full items-center justify-center mb-8"
                style={{ backgroundColor: theme.accent + '20' }}
              >
                <Icon size={48} color={theme.accent} />
              </View>
              <Text className="text-3xl font-black text-center mb-4 uppercase tracking-tighter" style={{ color: theme.text }}>
                {slide.title}
              </Text>
              <Text className="text-base text-center leading-6 font-medium" style={{ color: theme.textSecondary }}>
                {slide.subtitle}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      {/* Dots indicator */}
      <View className="flex-row justify-center mb-8">
        {slides.map((_, index) => (
          <View
            key={index}
            className="mx-1 rounded-full"
            style={{
              width: currentIndex === index ? 24 : 8,
              height: 8,
              backgroundColor: currentIndex === index ? theme.accent : theme.border,
            }}
          />
        ))}
      </View>

      {/* Buttons */}
      <View className="px-6 pb-10 gap-3">
        <TouchableOpacity
          className="rounded-2xl py-4 items-center shadow-xl"
          style={{ backgroundColor: theme.accent }}
          onPress={handleNext}
        >
          <Text className="text-[#131f00] font-black text-lg uppercase">
            {currentIndex < slides.length - 1 ? 'Suivant' : 'Commencer'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="py-4 items-center"
          onPress={() => router.replace('/(auth)/login')}
        >
          <Text className="text-base font-bold" style={{ color: theme.textSecondary }}>
            J'ai déjà un compte{' '}
            <Text className="font-black uppercase" style={{ color: theme.accent }}>Se connecter</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
