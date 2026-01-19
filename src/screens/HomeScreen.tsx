import { FlatList, ActivityIndicator, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { fetchStarships } from '../api/swapi';
import StarShipCard from '../components/StarShipCard';
import CartIndicator from '../components/CartIndicator';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { Starship } from '../types/starship';

export default function HomeScreen() {
  const [data, setData] = useState<Starship[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [hasNext, setHasNext] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (url?: string, isRefresh = false) => {
    // Prevent duplicate loads
    if (!isRefresh && (loading || loadingMore || !hasNext)) return;
    
    if (isRefresh) {
      setRefreshing(true);
      setHasNext(true);
      setNextUrl(null);
      setLoading(true);
    } else if (url) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    
    setError(null);

    try {
      const res = await fetchStarships(url);
      setData(prev => (isRefresh || !url ? res.data : [...prev, ...res.data]));
      setHasNext(res.hasNextPage);
      setNextUrl(res.nextUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load starships');
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(async () => {
    await load(undefined, true);
  }, []);

  const retry = useCallback(async () => {
    setData([]);
    setError(null);
    await load(undefined, false);
  }, []);

  const loadMore = useCallback(() => {
    if (nextUrl && hasNext && !loading && !loadingMore && !refreshing) {
      load(nextUrl);
    }
  }, [nextUrl, hasNext, loading, loadingMore, refreshing]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Icon name="rocket" size={28} color={colors.highlight} />
          <Text style={styles.title}> Starship Store</Text>
        </View>
        <Text style={styles.subtitle}>Buy your favorite Star Wars starships</Text>
      </View>
      <FlatList
        data={data}
        renderItem={({ item }) => <StarShipCard ship={item} />}
        keyExtractor={(item) => item.name}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={refreshing}
        onRefresh={onRefresh}
        contentContainerStyle={styles.listContent}
        removeClippedSubviews={true}
        maxToRenderPerBatch={2}
        updateCellsBatchingPeriod={50}
        initialNumToRender={2}
        windowSize={3}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color={colors.highlight} />
              <Text style={styles.loadingText}>Loading more starships...</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="large" color={colors.highlight} />
              <Text style={styles.loadingText}>Loading starships...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyContainer}>
              <Icon name="warning" size={48} color={colors.error} />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={retry}>
                <Icon name="refresh" size={20} color={colors.text} />
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No starships available</Text>
            </View>
          )
        }
      />
      <CartIndicator />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: 'bold',
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  listContent: {
    paddingBottom: 160,    paddingHorizontal: '2%',  },
  loader: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
    marginTop: 100,
  },
  emptyText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
  },
  errorText: {
    fontSize: fontSize.lg,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.highlight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  retryButtonText: {
    fontSize: fontSize.md,
    color: colors.text,
    fontWeight: 'bold',
  },
});
