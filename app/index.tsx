import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, useWindowDimensions, Platform,
  Modal,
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
import { loadGameData, GameData, claimDailyReward, saveGameData } from '@/lib/gameStorage';
import Colors from '@/constants/colors';
import { TouchableOpacity } from 'react-native';
import {
  AdEventType,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';
import mobileAds from 'react-native-google-mobile-ads';

import { coinsAd } from '../service/adService'; // adjust path
export default function MenuScreen() {
  const [data, setData] = useState<GameData | null>(null);
  const { width, height } = useWindowDimensions();
  const [coins, setCoins] = useState<number>(0);

  const insets = useSafeAreaInsets();
  const bounceY = useSharedValue(0);
  const pulseScale = useSharedValue(1);

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  const ONE_DAY = 24 * 60 * 60 * 1000;

  const [dailyVisible, setDailyVisible] = useState(false);
  const [adLoaded, setAdLoaded] = useState(false);
  const [rewardEarned, setRewardEarned] = useState(false);
  const [claimedToday, setClaimedToday] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>("");

  // const handleClaimDaily = async () => {
  //   const data = await loadGameData();

  //   const today = new Date().toDateString();
  //   const lastClaim = data.lastDailyReward
  //     ? new Date(data.lastDailyReward).toDateString()
  //     : null;

  //   if (lastClaim === today) {
  //     return; // already claimed today
  //   }


  //   if (adLoaded) {
  //     coinsAd.show();
  //   } else {
  //     coinsAd.load();
  //   }
  // };
  const checkDailyStatus = async () => {
    const data = await loadGameData();

    const today = new Date().toDateString();
    const lastClaim = data.lastDailyReward
      ? new Date(data.lastDailyReward).toDateString()
      : null;

    if (lastClaim === today) {
      setClaimedToday(true);
    } else {
      setClaimedToday(false);
    }
  };
  const updateCountdown = () => {
    const now = new Date();

    const tomorrow = new Date();
    tomorrow.setHours(24, 0, 0, 0); // next midnight

    const diff = tomorrow.getTime() - now.getTime();

    if (diff <= 0) return;

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    setTimeLeft(
      `${hours.toString().padStart(2, "0")}:` +
      `${minutes.toString().padStart(2, "0")}:` +
      `${seconds.toString().padStart(2, "0")}`
    );
  };

  const handleClaimDaily = async () => {
    const data = await loadGameData();

    const today = new Date().toDateString();
    const lastClaim = data.lastDailyReward
      ? new Date(data.lastDailyReward).toDateString()
      : null;

    if (lastClaim === today) {
      return; // already claimed today
    }

    if (adLoaded) {
      coinsAd.show();
    } else {
      coinsAd.load();
    }
  };

  useEffect(() => {
    mobileAds()
      .initialize()
      .then(adapterStatuses => {
        console.log('MobileAds initialized');
      });
  }, []);


  useEffect(() => {
    const unsubscribeLoaded = coinsAd.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        setAdLoaded(true);
      }
    );

    const unsubscribeEarned = coinsAd.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      () => {
        setRewardEarned(true);
      }
    );

    const unsubscribeClosed = coinsAd.addAdEventListener(
      AdEventType.CLOSED,
      async () => {
        if (rewardEarned) {
          const data = await loadGameData();
          const updatedCoins = data.totalCoins + 5;

          await saveGameData({
            totalCoins: updatedCoins,
            lastDailyReward: Date.now(),
          });

          setCoins(updatedCoins);
          setRewardEarned(false);
          setClaimedToday(true);

          // show reward modal only after reward earned
          setDailyVisible(true);
          checkDailyStatus(); // refresh state properly
        }

        setAdLoaded(false);
        coinsAd.load();
      }
    );


    // preload when screen mounts
    coinsAd.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadGameData().then(setData);
      checkDailyStatus();

      const interval = setInterval(updateCountdown, 1000);

      return () => clearInterval(interval);
    }, [])
  );


  // useFocusEffect(
  //   useCallback(() => {
  //     loadGameData().then(setData);
  //   }, [])
  // );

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
          {/* <Pressable
            style={({ pressed }) => [styles.storeBtn,
            !dailyVisible && { opacity: 0.4 }, // faded
            pressed && dailyVisible && { opacity: 0.7 },]}
            onPress={handleClaimDaily}
          >
            <Ionicons name="gift-outline" size={22} color={Colors.gold} />
          </Pressable> */}
          <Pressable
            style={({ pressed }) => [
              styles.storeBtn,
              claimedToday && { opacity: 0.3 },
              pressed && !claimedToday && { opacity: 0.7 },
            ]}
            disabled={claimedToday}
            onPress={handleClaimDaily}
          >
            <Ionicons
              name="gift-outline"
              size={22}
              color={claimedToday ? Colors.textDim : Colors.gold}
            />
          </Pressable>
        </View>

        {claimedToday && (
            <Text style={{ color: Colors.textDim, fontSize: 12 }}>
              Next reward in {timeLeft}
            </Text>
          )}

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="trophy" size={14} color={Colors.gold} />
            <Text style={styles.statValue}>{Math.floor((data?.bestDistance ?? 0) / 10)}m</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="star" size={14} color={Colors.gold} />
            <Text style={styles.statValue}>{data?.totalCoins ?? coins}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="flag" size={14} color={Colors.success} />
            <Text style={styles.statValue}>Lv.{data?.highestLevel ?? 1}</Text>
          </View>
        </View>
      </View>

      <Modal
        visible={dailyVisible}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.rewardTitle}>🎉 Daily Reward</Text>
            <Text style={styles.rewardText}>+5 Coins Added!</Text>

            <TouchableOpacity
              style={styles.rewardButton}
              onPress={() => setDailyVisible(false)}
            >
              <Text style={styles.rewardButtonText}>Awesome!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: 280,
    backgroundColor: '#1e1e1e',
    padding: 25,
    borderRadius: 16,
    alignItems: 'center',
  },
  rewardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  rewardText: {
    fontSize: 18,
    color: '#FFD700',
    marginBottom: 20,
  },
  rewardButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  rewardButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
