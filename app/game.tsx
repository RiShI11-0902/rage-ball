import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, Pressable, useWindowDimensions, Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PlayerBall from '@/components/PlayerBall';
import {
  PLAYER_SIZE, PLATFORM_HEIGHT, COIN_SIZE, SPIKE_WIDTH, SPIKE_HEIGHT, SAW_SIZE,
  GameWorld, InputState, SKINS,
} from '@/game/types';
import { getLevelConfig, getModifierDescription, hasActiveModifiers } from '@/game/levels';
import { createWorld, tickWorld, respawnAtCheckpoint, restartLevel } from '@/game/engine';
import { loadGameData, saveGameData } from '@/lib/gameStorage';
import Colors from '@/constants/colors';

import {
  AdEventType,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

import { reviveAd } from '../service/adService';
import { RewardedAd } from 'react-native-google-mobile-ads';

const SpikeView = React.memo(function SpikeView({ x, y, w, h, onCeiling }: { x: number; y: number; w: number; h: number; onCeiling: boolean }) {
  if (onCeiling) {
    return (
      <View style={{
        position: 'absolute', left: x, top: y,
        width: 0, height: 0,
        borderLeftWidth: w / 2, borderRightWidth: w / 2,
        borderTopWidth: h,
        borderLeftColor: 'transparent', borderRightColor: 'transparent',
        borderTopColor: '#FF0055',
      }} />
    );
  }
  return (
    <View style={{
      position: 'absolute', left: x, top: y,
      width: 0, height: 0,
      borderLeftWidth: w / 2, borderRightWidth: w / 2,
      borderBottomWidth: h,
      borderLeftColor: 'transparent', borderRightColor: 'transparent',
      borderBottomColor: '#FF0055',
    }} />
  );
});

const SawView = React.memo(function SawView({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <View style={{
      position: 'absolute',
      left: x - size / 2, top: y - size / 2,
      width: size, height: size,
      borderRadius: size / 2,
      backgroundColor: '#FF2244',
      borderWidth: 2,
      borderColor: '#FF5577',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <MaterialCommunityIcons name="close-thick" size={size * 0.55} color="rgba(255,255,255,0.7)" />
    </View>
  );
});

export default function GameScreen() {
  const { level: lp } = useLocalSearchParams<{ level: string }>();
  const levelNum = parseInt(lp || '1', 10);
  const { width: vw, height: vh } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const MAX_REVIVES = 3;


  const [reviveCount, setReviveCount] = useState(0);
  const [reviveLoaded, setReviveLoaded] = useState(false);
  const [playerDead, setPlayerDead] = useState(false);

  const handleReviveSuccess = () => {
    setReviveCount(prev => prev + 1);   // increase revive count
    setPlayerDead(false);              // hide revive modal

    handleCheckpoint();                // 🔥 respawn at checkpoint
  };

  const [reviveAd, setReviveAd] = useState<RewardedAd | null>(null);
  const reviveAdRef = useRef<RewardedAd | null>(null);

  useEffect(() => {
    const ad = RewardedAd.createForAdRequest(
      __DEV__ ? TestIds.REWARDED : 'ca-app-pub-5389127810324493/2422380988',
      { requestNonPersonalizedAdsOnly: true }
    );

    const loadListener = ad.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        setReviveLoaded(true);
      }
    );

    const rewardListener = ad.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      () => {
        handleReviveSuccess();
      }
    );

    const closeListener = ad.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        setReviveLoaded(false);
        ad.load(); // ✅ reload SAME ad
      }
    );

    const errorListener = ad.addAdEventListener(
      AdEventType.ERROR,
      (error) => {
        setReviveLoaded(false);
        ad.load(); // retry automatically
      }
    );

    ad.load(); // initial load

    // store ad globally if needed
    reviveAdRef.current = ad;

    return () => {
      loadListener();
      rewardListener();
      closeListener();
      errorListener();
    };
  }, []);

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const gameWidth = vw;
  const gameHeight = vh;

  const worldRef = useRef<GameWorld | null>(null);
  const inputRef = useRef<InputState>({ left: false, right: false, jumpPressed: false });
  const lastTimeRef = useRef(0);
  const animRef = useRef<number>(0);
  const totalCoinsRef = useRef(0);
  const skinColorRef = useRef('#FF6B35');
  const [, tick] = useState(0);
  const [ready, setReady] = useState(false);
  const currentLevelRef = useRef(levelNum);
  const LEVEL_TIME = currentLevelRef.current >= 16 && currentLevelRef.current <= 19  ? 3 * 60 : 4 * 60; // 3 minutes for 16 to 19 4 min for 20th level
  // /currentLevelRef.current >= 16 && currentLevelRef.current <= 20;
  const isTimedLevel = currentLevelRef.current >= 16;
  const levelStartTimeRef = useRef<number | null>(null);

  const [timeLeft, setTimeLeft] = useState(LEVEL_TIME);


  useEffect(() => {
    loadGameData().then(gd => {
      totalCoinsRef.current = gd.totalCoins;
      const sc = SKINS.find(s => s.id === gd.equippedSkin)?.color ?? '#FF6B35';
      skinColorRef.current = sc;
      const config = getLevelConfig(currentLevelRef.current);
      worldRef.current = createWorld(config, gameHeight, sc);
      setReady(true);
    });
  }, [gameHeight]);

  useEffect(() => {
    if (!ready) return;
    lastTimeRef.current = performance.now();

    function loop() {
      const now = performance.now();
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.033);
      lastTimeRef.current = now;
      const w = worldRef.current;
      if (w && w.status === 'playing') {
        if (isTimedLevel && levelStartTimeRef.current === null) {
          levelStartTimeRef.current = Date.now();
        }
        if (isTimedLevel && levelStartTimeRef.current !== null) {
          const elapsed = Math.floor((Date.now() - levelStartTimeRef.current) / 1000);
          const remaining = LEVEL_TIME - elapsed;

          setTimeLeft(Math.max(0, remaining));

          if (remaining <= 0) {
            w.status = 'dead';
          }
        }
      }
      if (w) {
        if (w.status === 'playing' || w.status === 'warning' || w.status === 'dead') {
          const res = tickWorld(w, inputRef.current, dt);
          inputRef.current.jumpPressed = false;

          w.cameraX = w.player.x - gameWidth * 0.3;
          w.cameraX = Math.max(0, Math.min(w.cameraX, w.levelLength - gameWidth));

          if (res.coinsGained > 0) {
            w.coinsCollected += res.coinsGained;   // 🔥 THIS WAS MISSING

            totalCoinsRef.current += res.coinsGained;
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          if (res.died) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          }
          if (res.completed) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            saveProgress(true);
            setTimeLeft(LEVEL_TIME);
          }
        }
      }
      tick(n => n + 1);
      animRef.current = requestAnimationFrame(loop);
    }

    animRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current);
  }, [ready, gameWidth]);


  const saveProgress = async (completed: boolean) => {
    const w = worldRef.current;
    if (!w) return;
    const gd = await loadGameData();
    const updates: Record<string, any> = {
      totalCoins: totalCoinsRef.current,
    };
    if (w.distance > gd.bestDistance) updates.bestDistance = w.distance;
    if (completed && w.level >= gd.highestLevel) updates.highestLevel = w.level + 1;
    await saveGameData(updates);
  };

  const handleRetry = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const config = getLevelConfig(currentLevelRef.current);
    levelStartTimeRef.current = null;  // ✅ reset timer
    setTimeLeft(LEVEL_TIME);
    if (worldRef.current) restartLevel(worldRef.current, config);
  }, []);

  const handleCheckpoint = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (worldRef.current) respawnAtCheckpoint(worldRef.current);
  }, []);

  const handleNextLevel = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    currentLevelRef.current += 1;
    levelStartTimeRef.current = null;
    setTimeLeft(LEVEL_TIME);
    const config = getLevelConfig(currentLevelRef.current);
    worldRef.current = createWorld(config, gameHeight, skinColorRef.current);
  }, [gameHeight]);

  const handleQuit = useCallback(async () => {
    const w = worldRef.current;
    if (w) {
      await saveGameData({ totalCoins: totalCoinsRef.current });
    }
    router.back();
  }, []);

  const w = worldRef.current;
  if (!w || !ready) {
    return <View style={[styles.container, { backgroundColor: Colors.background }]}><StatusBar hidden /></View>;
  }

  const viewL = w.cameraX - 80;
  const viewR = w.cameraX + gameWidth + 80;
  const visPlatforms = w.platforms.filter(p => p.visible && p.x + p.width > viewL && p.x < viewR);
  const visCoins = w.coins.filter(c => !c.collected && c.x > viewL - 20 && c.x < viewR + 20);
  const visCheckpoints = w.checkpoints.filter(cp => cp.x > viewL - 20 && cp.x < viewR + 20);
  const visSpikes = w.spikes.filter(s => s.x > viewL - 20 && s.x < viewR + 20);
  const visSaws = w.saws.filter(s => s.x > viewL - 30 && s.x < viewR + 30);
  const config = getLevelConfig(currentLevelRef.current);
  const modDesc = getModifierDescription(w.modifiers);
  const hasWarnings = hasActiveModifiers(w.modifiers);
  const obstacleWarning = (config.spikeChance > 0 || config.sawChance > 0)
    ? (hasWarnings ? modDesc + '\nWatch for spikes & saws!' : 'Watch for spikes & saws!')
    : modDesc;

  const showReviveAd = () => {

    if (reviveLoaded && reviveCount < MAX_REVIVES) {
      reviveAdRef.current?.show();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <LinearGradient
        colors={[Colors.background, '#0D1225', Colors.background]}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.gameArea, { width: gameWidth, height: gameHeight }]}>
        <View style={[
          styles.world,
          { transform: [{ translateX: -w.cameraX + w.shakeX }, { translateY: w.shakeY }] },
        ]}>
          {visPlatforms.map(p => (
            <View key={p.id} style={[
              styles.platform,
              {
                left: p.x,
                top: p.y,
                width: p.width,
                height: PLATFORM_HEIGHT,
                opacity: p.opacity,
                backgroundColor: p.moving
                  ? '#AA44FF'
                  : p.type === 'temporary'
                    ? (p.touched ? Colors.warning : Colors.platformTemporary)
                    : (p.id.startsWith('f') ? Colors.platformFloor : Colors.platformNormal),
                borderRadius: p.id.startsWith('f') ? 0 : 4,
                borderWidth: p.moving ? 1 : 0,
                borderColor: p.moving ? '#CC77FF' : 'transparent',
              },
            ]} />
          ))}

          {visSpikes.map(s => (
            <SpikeView key={s.id} x={s.x} y={s.y} w={s.width} h={s.height} onCeiling={s.onCeiling} />
          ))}

          {visSaws.map(s => (
            <SawView key={s.id} x={s.x} y={s.y} size={s.size} />
          ))}

          {visCoins.map(c => (
            <View key={c.id} style={[styles.coin, { left: c.x - COIN_SIZE / 2, top: c.y - COIN_SIZE / 2 }]}>
              <Ionicons name="star" size={COIN_SIZE} color={Colors.gold} />
            </View>
          ))}

          {visCheckpoints.map(cp => (
            <View key={cp.id} style={[
              styles.checkpoint,
              { left: cp.x - 8, top: cp.y - 20 },
            ]}>
              <Ionicons
                name="flag"
                size={20}
                color={cp.activated ? Colors.success : Colors.textDim}
              />
            </View>
          ))}

          {w.player.alive && (
            <View style={{
              position: 'absolute',
              left: w.player.x - PLAYER_SIZE / 2,
              top: w.player.y - PLAYER_SIZE / 2,
            }}>
              <PlayerBall size={PLAYER_SIZE} color={w.skinColor} expression={w.player.expression} />
            </View>
          )}

          {w.particles.map(p => (
            <View key={p.id} style={{
              position: 'absolute',
              left: p.x - p.size / 2,
              top: p.y - p.size / 2,
              width: p.size,
              height: p.size,
              borderRadius: p.size / 2,
              backgroundColor: p.color,
              opacity: p.opacity,
            }} />
          ))}
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min(100, (w.distance / w.levelLength) * 100)}%` as any }]} />
        </View>
      </View>

      <View style={[styles.hud, { top: topInset + 6, left: 12 }]}>
        <View style={styles.hudPill}>
          <Text style={styles.hudLabel}>LV.{w.level}</Text>
        </View>
        <View style={styles.hudPill}>
          <Text style={styles.hudValue}>{Math.floor(w.distance / 10)}m</Text>
        </View>
        <View style={styles.hudPill}>
          <Ionicons name="star" size={12} color={Colors.gold} />
          <Text style={styles.hudValue}>{w.coinsCollected}</Text>
        </View>
        {isTimedLevel && (
          <View style={styles.hudPill}>
            <Ionicons name="time-outline" size={12} color={Colors.warning} />
            <Text style={styles.hudValue}>
              {Math.floor(timeLeft / 60)
                .toString()
                .padStart(2, "0")}
              :
              {(timeLeft % 60)
                .toString()
                .padStart(2, "0")}
            </Text>
          </View>
        )}

      </View>

      <Pressable
        style={[styles.pauseBtn, { top: topInset + 6, right: 12 }]}
        onPress={handleQuit}
      >
        <Ionicons name="close" size={20} color={Colors.text} />
      </Pressable>


      {/* Play Buttons */}
      <View style={[styles.controls, { bottom: bottomInset + 10 }]}>
        <View style={styles.dpad}>
          <Pressable
            style={({ pressed }) => [styles.ctrlBtn, pressed && styles.ctrlBtnActive]}
            onPressIn={() => { inputRef.current.left = true; }}
            onPressOut={() => { inputRef.current.left = false; }}
          >
            <Ionicons name="chevron-back" size={28} color="rgba(255,255,255,0.8)" />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.ctrlBtn, pressed && styles.ctrlBtnActive]}
            onPressIn={() => { inputRef.current.right = true; }}
            onPressOut={() => { inputRef.current.right = false; }}
          >
            <Ionicons name="chevron-forward" size={28} color="rgba(255,255,255,0.8)" />
          </Pressable>
        </View>
        <Pressable
          style={({ pressed }) => [styles.jumpBtn, pressed && styles.jumpBtnActive]}
          onPressIn={() => {
            inputRef.current.jumpPressed = true;
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
        >
          <Ionicons name="arrow-up" size={30} color="rgba(255,255,255,0.9)" />
        </Pressable>
      </View>

      {w.status === 'warning' && (
        <View style={styles.overlay}>
          <View style={styles.overlayBox}>
            <Text style={styles.overlayTitle}>{config.name}</Text>
            <Ionicons name="warning" size={28} color={Colors.warning} />
            <Text style={styles.modText}>{obstacleWarning}</Text>
            <Text style={styles.overlaySubtext}>Starting in {Math.ceil(w.warningTimer)}...</Text>
          </View>
        </View>
      )}

      {w.status === 'dead' && (
        <View style={styles.overlay}>
          <View style={styles.overlayBox}>
            <Text style={[styles.overlayTitle, { color: Colors.danger }]}>YOU DIED</Text>
            <Text style={styles.overlaySubtext}>{Math.floor(w.distance / 10)}m</Text>
            <View style={styles.overlayButtons}>
              <Pressable
                style={({ pressed }) => [styles.retryBtn, pressed && { opacity: 0.7 }]}
                onPress={handleRetry}
              >
                <Ionicons name="refresh" size={18} color="#FFF" />
                <Text style={styles.retryText}>RETRY</Text>
              </Pressable>
              {w.lastCheckpoint && reviveCount < 3 ? (
                <Pressable
                  style={({ pressed }) => [styles.cpBtn, pressed && { opacity: 0.7 }]}
                  onPress={showReviveAd}
                >
                  <Ionicons name="flag" size={16} color={Colors.success} />
                  <Text>Revives Left: {MAX_REVIVES - reviveCount}</Text>
                  <Text style={styles.cpText}>Watch Ad to Revive</Text>
                </Pressable>
              ) : ""}
            </View>
          </View>
        </View>
      )}

      {w.status === 'completed' && (
        <View style={styles.overlay}>
          <View style={styles.overlayBox}>
            <Text style={[styles.overlayTitle, { color: Colors.success }]}>LEVEL COMPLETE</Text>
            <View style={styles.completedStats}>
              <Text style={styles.overlaySubtext}>Distance: {Math.floor(w.distance / 10)}m</Text>
              <Text style={styles.overlaySubtext}>Coins: +{w.coinsCollected}</Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.nextBtn, pressed && { opacity: 0.7 }]}
              onPress={handleNextLevel}
            >
              <Text style={styles.nextText}>NEXT LEVEL</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" />
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  gameArea: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'hidden',
  },
  world: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
  },
  platform: {
    position: 'absolute',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  coin: {
    position: 'absolute',
  },
  checkpoint: {
    position: 'absolute',
  },
  progressBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  progressFill: {
    height: 3,
    backgroundColor: Colors.accent,
    borderRadius: 2,
  },
  hud: {
    position: 'absolute',
    flexDirection: 'row',
    gap: 8,
  },
  hudPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  hudLabel: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '800',
  },
  hudValue: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  pauseBtn: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    alignItems: 'flex-end',
  },
  dpad: {
    flexDirection: 'row',
    gap: 8,
  },
  ctrlBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  ctrlBtnActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderColor: 'rgba(255,255,255,0.3)',
  },
  jumpBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,77,77,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,77,77,0.4)',
  },
  jumpBtnActive: {
    backgroundColor: 'rgba(255,77,77,0.35)',
    borderColor: 'rgba(255,77,77,0.7)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayBox: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    minWidth: 260,
  },
  overlayTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: 3,
  },
  overlaySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  modText: {
    fontSize: 13,
    color: Colors.warning,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
  },
  overlayButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 16,
  },
  retryText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  cpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,255,136,0.12)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,255,136,0.3)',
  },
  cpText: {
    color: Colors.success,
    fontSize: 12,
    fontWeight: '700',
  },
  completedStats: {
    gap: 4,
    alignItems: 'center',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.success,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 16,
    marginTop: 4,
  },
  nextText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
