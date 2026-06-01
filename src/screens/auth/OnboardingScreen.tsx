import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Dimensions, 
  TouchableOpacity, 
  FlatList, 
  NativeSyntheticEvent,
  NativeScrollEvent
} from 'react-native';
import Animated, { 
  FadeIn, 
  FadeInDown, 
  useAnimatedStyle,
  withTiming,
  interpolate,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring
} from 'react-native-reanimated';
import { Colors, Shadows } from '../../theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Track Your Health',
    description: 'Monitor your vitals and health metrics with advanced AI-powered analytics.',
    icon: 'stats-chart-outline',
    color: '#FFD700'
  },
  {
    id: '2',
    title: 'AI Medical Assistant',
    description: 'Get instant answers to your health concerns and consult with AI specialists.',
    icon: 'medkit-outline',
    color: '#00D4AA'
  },
  {
    id: '3',
    title: 'Mind & Wellness',
    description: 'Manage your mood, stress levels, and overall mental well-being.',
    icon: 'leaf-outline',
    color: '#C583FF'
  }
];

const OrbitingIcon = ({ name, color, radius, speed, delay }: { name: any, color: string, radius: number, speed: number, delay: number }) => {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: speed }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const angle = (rotation.value + delay) * (Math.PI / 180);
    const tx = Math.cos(angle) * radius;
    const ty = Math.sin(angle) * radius;

    return {
      transform: [
        { translateX: tx },
        { translateY: ty },
        { scale: interpolate(Math.sin(angle), [-1, 1], [0.6, 1.2]) }
      ],
      opacity: interpolate(Math.sin(angle), [-1, 1], [0.3, 1]),
    };
  });

  return (
    <Animated.View style={[styles.orbitingIcon, animatedStyle]}>
      <Ionicons name={name} size={24} color={color} />
    </Animated.View>
  );
};

const AnimatedIcon = ({ name, color, index }: { name: any, color: string, index: number }) => {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 2000 }),
        withTiming(1, { duration: 2000 })
      ),
      -1,
      true
    );
    translateY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 2500 }),
        withTiming(0, { duration: 2500 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateY: translateY.value }
    ],
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 25,
  }));

  const orbitIcons = [
    { name: 'heart-outline', delay: 0 },
    { name: 'fitness-outline', delay: 60 },
    { name: 'medkit-outline', delay: 120 },
    { name: 'brain-outline', delay: 180 },
    { name: 'pulse-outline', delay: 240 },
    { name: 'water-outline', delay: 300 },
  ];

  return (
    <View style={styles.visualContainer}>
      {/* Orbiting Background Icons */}
      {orbitIcons.map((icon, i) => (
        <OrbitingIcon 
          key={i}
          name={icon.name}
          color={color}
          radius={130}
          speed={15000 + (i * 2000)}
          delay={icon.delay}
        />
      ))}

      <Animated.View style={[styles.iconContainer, animatedStyle]}>
        <Ionicons name={name} size={110} color={color} />
      </Animated.View>
    </View>
  );
};


export default function OnboardingScreen({ onGoogleLogin }: { onGoogleLogin: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useSharedValue(0);
  const flatListRef = useRef<FlatList>(null);
  const router = useRouter();
  const autoSlideTimer = useRef<NodeJS.Timeout | null>(null);

  const currentIndexRef = useRef(0);

  const startAutoSlide = useCallback(() => {
    stopAutoSlide();
    autoSlideTimer.current = setInterval(() => {
      if (currentIndexRef.current < SLIDES.length - 1) {
        const nextIndex = currentIndexRef.current + 1;
        currentIndexRef.current = nextIndex;
        setCurrentIndex(nextIndex);
        flatListRef.current?.scrollToOffset({
          offset: nextIndex * width,
          animated: true,
        });
      } else {
        stopAutoSlide();
      }
    }, 5000);
  }, []);

  const stopAutoSlide = useCallback(() => {
    if (autoSlideTimer.current) {
      clearInterval(autoSlideTimer.current);
      autoSlideTimer.current = null;
    }
  }, []);

  useEffect(() => {
    startAutoSlide();
    return () => stopAutoSlide();
  }, [startAutoSlide, stopAutoSlide]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    scrollX.value = x;
    const index = Math.round(x / width);
    if (index !== currentIndexRef.current) {
      currentIndexRef.current = index;
      setCurrentIndex(index);
    }
  };

  const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    currentIndexRef.current = index;
    setCurrentIndex(index);
  };

  const renderItem = ({ item, index }: { item: typeof SLIDES[0], index: number }) => {
    return (
      <View style={styles.slide}>
        <View style={styles.imageWrapper}>
          <AnimatedIcon name={item.icon} color={item.color} index={index} />
        </View>

        <View style={styles.content}>
          <Animated.Text 
            entering={FadeInDown.delay(200).springify()}
            style={styles.title}
          >
            {item.title}
          </Animated.Text>
          <Animated.Text 
            entering={FadeInDown.delay(400).springify()}
            style={styles.description}
          >
            {item.description}
          </Animated.Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        onMomentumScrollEnd={onMomentumScrollEnd}
        onScrollBeginDrag={stopAutoSlide}
        onScrollEndDrag={startAutoSlide}
        scrollEventThrottle={16}
        keyExtractor={(item) => item.id}
        snapToInterval={width}
        decelerationRate="fast"
      />

      {/* Auth Section - Only show on last slide */}
      <Animated.View 
        style={[
          styles.authContainer,
          useAnimatedStyle(() => {
            const isLastSlide = scrollX.value >= (SLIDES.length - 1) * width - 10;
            return {
              opacity: withTiming(isLastSlide ? 1 : 0, { duration: 500 }),
              transform: [
                { translateY: withTiming(isLastSlide ? 0 : 50, { duration: 500 }) }
              ],
              pointerEvents: isLastSlide ? 'auto' : 'none'
            };
          })
        ]}
      >
        <TouchableOpacity 
          style={styles.googleButton}
          onPress={onGoogleLogin}
          activeOpacity={0.8}
        >
          <Ionicons name="logo-google" size={24} color="#FFF" style={styles.googleIcon} />
          <Text style={styles.googleButtonText}>Continue with Google</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E21',
  },
  slide: {
    width,
    alignItems: 'center',
    paddingTop: height * 0.12,
  },
  imageWrapper: {
    width: width,
    height: width * 0.7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  visualContainer: {
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orbitingIcon: {
    position: 'absolute',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    zIndex: 10,
  },
  content: {
    paddingHorizontal: 40,
    marginTop: 50,
    alignItems: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#8F94B0',
    textAlign: 'center',
    lineHeight: 26,
  },
  pagination: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: height * 0.3,
    alignSelf: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: '#6C63FF',
  },
  authContainer: {
    position: 'absolute',
    bottom: height * 0.08,
    width: '100%',
    paddingHorizontal: 40,
  },
  googleButton: {
    flexDirection: 'row',
    height: 60,
    backgroundColor: '#6C63FF',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.xl,
  },
  googleIcon: {
    marginRight: 12,
  },
  googleButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  skipButton: {
    marginTop: 20,
    alignSelf: 'center',
  },
  skipText: {
    color: '#8F94B0',
    fontSize: 14,
    fontWeight: '600',
  },
});


