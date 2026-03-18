import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { MotiView } from 'moti';
import { COLORS } from '../constants/colors';
import { useGameStore } from '../store/gameStore';
import {
  subscribeToLeaderboard,
  getPlayerRank,
  LeaderboardEntry,
} from '../firebase/leaderboard';

interface LeaderboardScreenProps {
  onBack: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  onBack,
}) => {
  const { username, bestScore, hasLabPass } = useGameStore();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [playerRank, setPlayerRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    try {
      unsubscribe = subscribeToLeaderboard((newEntries) => {
        setEntries(newEntries);
        setLoading(false);
      });

      if (username) {
        getPlayerRank(username).then(setPlayerRank).catch(() => {});
      }
    } catch {
      setLoading(false);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [username]);

  const renderItem = ({ item, index }: { item: LeaderboardEntry; index: number }) => {
    const isPlayer = item.username === username;
    const rankColors = ['#ffd700', '#c0c0c0', '#cd7f32'];

    return (
      <MotiView
        from={{ opacity: 0, translateX: -20 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ delay: index * 50 }}
      >
        <View
          style={[
            styles.entryRow,
            isPlayer && styles.entryRowPlayer,
          ]}
        >
          <Text
            style={[
              styles.rank,
              index < 3 && { color: rankColors[index] },
            ]}
          >
            {index < 3 ? ['🥇', '🥈', '🥉'][index] : `#${index + 1}`}
          </Text>
          <View style={styles.nameContainer}>
            <Text style={[styles.name, isPlayer && styles.namePlayer]}>
              {item.username}
              {item.isSubscriber && (
                <Text style={styles.subscriberBadge}> ⭐</Text>
              )}
            </Text>
          </View>
          <Text style={styles.score}>{item.score}</Text>
        </View>
      </MotiView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🏆 LEADERBOARD</Text>
        <View style={styles.backButton} />
      </View>

      {/* Player's rank if outside top 50 */}
      {playerRank && playerRank > 50 && (
        <View style={styles.playerRankBar}>
          <Text style={styles.playerRankText}>
            Your Rank: #{playerRank} — Score: {bestScore}
          </Text>
        </View>
      )}

      {/* Lab Pass promo */}
      {!hasLabPass && (
        <View style={styles.promoBar}>
          <Text style={styles.promoText}>
            ⭐ Lab Pass subscribers get a badge next to their name!
          </Text>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading scores...</Text>
        </View>
      ) : entries.length === 0 ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>No scores yet. Be the first!</Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backButton: {
    width: 70,
  },
  backText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.blue,
  },
  title: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 22,
    color: COLORS.gold,
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  playerRankBar: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    marginHorizontal: 16,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  playerRankText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 14,
    color: COLORS.blue,
    textAlign: 'center',
  },
  promoBar: {
    backgroundColor: 'rgba(255, 215, 0, 0.08)',
    marginHorizontal: 16,
    borderRadius: 10,
    padding: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.15)',
  },
  promoText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 11,
    color: COLORS.gold,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 4,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  entryRowPlayer: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  rank: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.textSecondary,
    width: 50,
  },
  nameContainer: {
    flex: 1,
  },
  name: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  namePlayer: {
    color: COLORS.blue,
  },
  subscriberBadge: {
    color: COLORS.subscriberBadge,
  },
  score: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 18,
    color: COLORS.accent,
    minWidth: 60,
    textAlign: 'right',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: 'FredokaOne_400Regular',
    fontSize: 16,
    color: COLORS.textSecondary,
  },
});
