import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, useWindowDimensions, Platform,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PlayerBall from '@/components/PlayerBall';
import { SKINS } from '@/game/types';
import { loadGameData, GameData } from '@/lib/gameStorage';
import Colors from '@/constants/colors';

export default function MenuScreen() {
  const [data, setData] = useState<GameData | null>(null);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const bounceY = useSharedValue(0);
  const pulseScale = useSharedValue(1);

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  useFocusEffect(
    useCallback(() => {
      loadGameData().then(setData);
    }, [])
  );

  useEffect(() => {
    bounceY.value = withRepeat(
      withSequence(
        withTiming(-14, { duration: 600, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 600, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    );
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1200, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    );
  }, []);

  const ballAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: bounceY.value }],
  }));

  const playAnim = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const skinColor = data
    ? (SKINS.find(s => s.id === data.equippedSkin)?.color ?? '#FF6B35')
    : '#FF6B35';

  const handlePlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: '/game', params: { level: String(data?.highestLevel ?? 1) } });
  };

  const handleStore = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/store');
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <LinearGradient
        colors={[Colors.background, Colors.backgroundLight, Colors.background]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <View style={[styles.content, { paddingTop: topInset + 10, paddingBottom: bottomInset + 10 }]}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>RAGE</Text>
          <Text style={[styles.title, { color: Colors.accent }]}>BALL</Text>
        </View>

        <Animated.View style={ballAnim}>
          <PlayerBall size={64} color={skinColor} expression="idle" />
        </Animated.View>

        <View style={styles.buttonRow}>
          <Animated.View style={playAnim}>
            <Pressable
              style={({ pressed }) => [styles.playBtn, pressed && { opacity: 0.8 }]}
              onPress={handlePlay}
            >
              <Ionicons name="play" size={26} color="#FFF" />
              <Text style={styles.playText}>PLAY</Text>
            </Pressable>
          </Animated.View>

          <Pressable
            style={({ pressed }) => [styles.storeBtn, pressed && { opacity: 0.7 }]}
            onPress={handleStore}
          >
            <Ionicons name="bag-handle" size={22} color={Colors.gold} />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="trophy" size={14} color={Colors.gold} />
            <Text style={styles.statValue}>{Math.floor((data?.bestDistance ?? 0) / 10)}m</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="star" size={14} color={Colors.gold} />
            <Text style={styles.statValue}>{data?.totalCoins ?? 0}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="flag" size={14} color={Colors.success} />
            <Text style={styles.statValue}>Lv.{data?.highestLevel ?? 1}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  titleSection: {
    flexDirection: 'row',
    gap: 12,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: Colors.primary,
    letterSpacing: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 8,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 30,
  },
  playText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 3,
  },
  storeBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,215,0,0.08)',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.textDim,
  },
  statValue: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
});
