import { FlatList, TextInput, ActivityIndicator, View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { searchStarships } from '../api/swapi';
import StarShipCard from '../components/StarShipCard';
import CartIndicator from '../components/CartIndicator';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import { Starship } from '../types/starship';

const { width, height } = Dimensions.get('window');
const isTablet = Math.min(width, height) >= 600;

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState<Starship[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (url?: string) => {
    if (!query.trim()) {
      setData([]);
      setNextUrl(null);
      setHasNext(false);
      return;
    }
    
    // Prevent duplicate loads
    if (url && (loading || loadingMore || !hasNext)) return;
    if (!url && loading) return;
    
    if (url) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const res = await searchStarships(query, url);
      setData(prev => (!url ? res.data : [...prev, ...res.data]));
      setHasNext(res.hasNextPage);
      setNextUrl(res.nextUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMore = useCallback(() => {
    if (nextUrl && hasNext && !loading && !loadingMore) {
      search(nextUrl);
    }
  }, [nextUrl, hasNext, loading, loadingMore]);

  const retry = useCallback(async () => {
    setData([]);
    setError(null);
    if (query.trim()) {
      await search();
    }
  }, [query]);

  useEffect(() => {
    if (!query.trim()) {
      setData([]);
      setNextUrl(null);
      setHasNext(false);
      setError(null);
      return;
    }

    const t = setTimeout(() => search(), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          placeholder="Search starships..."
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')} style={styles.clearButton}>
            <Icon name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={data}
        renderItem={({ item }) => <StarShipCard ship={item} />}
        keyExtractor={(item) => item.name}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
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
              <Text style={styles.loadingText}>Loading more results...</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="large" color={colors.highlight} />
              <Text style={styles.loadingText}>Searching starships...</Text>
            </View>
          ) : !loading && query.trim() && error ? (
            <View style={styles.emptyContainer}>
              <Icon name="warning" size={48} color={colors.error} />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={retry}>
                <Icon name="refresh" size={20} color={colors.text} />
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : !loading && query.trim() && data.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Icon name="alert-circle-outline" size={48} color={colors.textSecondary} />
              <Text style={styles.emptyText}>No starships found for "{query}"</Text>
            </View>
          ) : !query.trim() ? (
            <View style={styles.emptyContainer}>
              <Icon name="search" size={48} color={colors.textSecondary} />
              <Text style={styles.emptyText}>Search for your favorite starships</Text>
            </View>
          ) : null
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: '4%',
    marginVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 48,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    fontSize: isTablet ? fontSize.lg : fontSize.md,
    color: colors.text,
  },
  clearButton: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    paddingHorizontal: spacing.sm,
  },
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
    textAlign: 'center',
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
  listContent: {
    paddingBottom: 80,
    paddingHorizontal: '2%',
  },
});
