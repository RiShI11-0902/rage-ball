import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, FlatList, useWindowDimensions, Platform, Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PlayerBall from '@/components/PlayerBall';
import { SKINS, Skin } from '@/game/types';
import { loadGameData, saveGameData, GameData } from '@/lib/gameStorage';
import Colors from '@/constants/colors';

export default function StoreScreen() {
  const [data, setData] = useState<GameData | null>(null);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const numCols = width > 600 ? 4 : 3;

  useFocusEffect(
    useCallback(() => {
      loadGameData().then(setData);
    }, [])
  );

  const handleBuy = async (skin: Skin) => {
    if (!data) return;
    if (data.totalCoins < skin.price) {
      Alert.alert('Not enough coins', `You need ${skin.price - data.totalCoins} more coins.`);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const updated = {
      totalCoins: data.totalCoins - skin.price,
      ownedSkins: [...data.ownedSkins, skin.id],
      equippedSkin: skin.id,
    };
    await saveGameData(updated);
    setData({ ...data, ...updated });
  };

  const handleEquip = async (skin: Skin) => {
    if (!data) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await saveGameData({ equippedSkin: skin.id });
    setData({ ...data, equippedSkin: skin.id });
  };

  const renderSkin = ({ item }: { item: Skin }) => {
    if (!data) return null;
    const owned = data.ownedSkins.includes(item.id);
    const equipped = data.equippedSkin === item.id;
    const canAfford = data.totalCoins >= item.price;

    return (
      <View style={[styles.card, { width: (width - 48 - (numCols - 1) * 10) / numCols }]}>
        <View style={styles.ballPreview}>
          <PlayerBall size={40} color={item.color} expression="idle" />
        </View>
        <Text style={styles.skinName}>{item.name}</Text>
        {equipped ? (
          <View style={styles.equippedBadge}>
            <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
            <Text style={styles.equippedText}>EQUIPPED</Text>
          </View>
        ) : owned ? (
          <Pressable
            style={({ pressed }) => [styles.equipBtn, pressed && { opacity: 0.7 }]}
            onPress={() => handleEquip(item)}
          >
            <Text style={styles.equipBtnText}>EQUIP</Text>
          </Pressable>
        ) : (
          <Pressable
            style={({ pressed }) => [
              styles.buyBtn,
              !canAfford && styles.buyBtnDisabled,
              pressed && { opacity: 0.7 },
            ]}
            onPress={() => handleBuy(item)}
            disabled={!canAfford}
          >
            <Ionicons name="star" size={11} color={Colors.gold} />
            <Text style={[styles.buyBtnText, !canAfford && { color: Colors.textDim }]}>
              {item.price}
            </Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topInset, paddingBottom: bottomInset }]}>
      <StatusBar hidden />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>SKINS</Text>
        <View style={styles.coinBadge}>
          <Ionicons name="star" size={14} color={Colors.gold} />
          <Text style={styles.coinText}>{data?.totalCoins ?? 0}</Text>
        </View>
      </View>

      <FlatList
        data={SKINS}
        numColumns={numCols}
        key={numCols}
        renderItem={renderSkin}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: 4,
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,215,0,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  coinText: {
    color: Colors.gold,
    fontSize: 14,
    fontWeight: '700',
  },
  grid: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  row: {
    gap: 10,
    marginBottom: 10,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    gap: 6,
  },
  ballPreview: {
    marginBottom: 2,
  },
  skinName: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  equippedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  equippedText: {
    color: Colors.success,
    fontSize: 10,
    fontWeight: '700',
  },
  equipBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 10,
  },
  equipBtnText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  buyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,215,0,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
  },
  buyBtnDisabled: {
    opacity: 0.4,
  },
  buyBtnText: {
    color: Colors.gold,
    fontSize: 11,
    fontWeight: '700',
  },
});
