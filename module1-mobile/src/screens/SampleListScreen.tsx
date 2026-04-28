/**
 * TBGenSurv — Sample List Screen
 * Filterable, searchable list of all samples with compliance indicators
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, RefreshControl, Animated,
} from 'react-native';
import { LinearGradient }  from 'expo-linear-gradient';
import { useFocusEffect }  from '@react-navigation/native';
import { useSampleStore }  from '../store';
import { SampleListItem, EmptyState, SkeletonCard, SectionHeader } from '../components';
import { Colors, Spacing, Radius } from '../theme';

// ── FILTER OPTIONS ─────────────────────────────────────────────────────
const FILTERS = [
  { label: 'All',        value: '',            icon: '📊', color: Colors.primaryLight },
  { label: 'Overdue',    value: 'OVERDUE',     icon: '🚨', color: Colors.red },
  { label: 'In Transit', value: 'IN_TRANSIT',  icon: '🚚', color: Colors.amber },
  { label: 'At NMRL',    value: 'RECEIVED_NMRL',icon: '🏛️', color: Colors.teal },
  { label: 'Processing', value: 'PROCESSING',  icon: '🔬', color: Colors.purple },
  { label: 'Complete',   value: 'COMPLETE',    icon: '✅', color: Colors.green },
];

// ── FILTER CHIP ────────────────────────────────────────────────────────
const FilterChip: React.FC<{
  label:    string;
  icon:     string;
  color:    string;
  active:   boolean;
  count?:   number;
  onPress:  () => void;
}> = ({ label, icon, color, active, count, onPress }) => (
  <TouchableOpacity
    style={[styles.chip, active && { backgroundColor: color + '20', borderColor: color }]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Text style={styles.chipIcon}>{icon}</Text>
    <Text style={[styles.chipLabel, active && { color }]}>{label}</Text>
    {count !== undefined && count > 0 && (
      <View style={[styles.chipBadge, { backgroundColor: color }]}>
        <Text style={styles.chipBadgeText}>{count > 99 ? '99+' : count}</Text>
      </View>
    )}
  </TouchableOpacity>
);

// ── SORT OPTIONS ───────────────────────────────────────────────────────
const SORT_OPTIONS = [
  { label: 'Newest first',  value: 'newest' },
  { label: 'Oldest first',  value: 'oldest' },
  { label: 'Most overdue',  value: 'overdue' },
];

// ── MAIN SCREEN ────────────────────────────────────────────────────────
export const SampleListScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const { filter: initialFilter } = route.params || {};
  const { samples, stats, isLoading, fetchSamples, fetchStats } = useSampleStore();

  const [activeFilter, setActiveFilter] = useState(initialFilter || '');
  const [searchQuery,  setSearchQuery]  = useState('');
  const [sortBy,       setSortBy]       = useState('newest');
  const [showSort,     setShowSort]     = useState(false);

  const loadData = useCallback(() => {
    fetchSamples({ status: activeFilter || undefined, per_page: 50 });
    fetchStats();
  }, [activeFilter]);

  useFocusEffect(useCallback(() => { loadData(); }, [activeFilter]));

  // Client-side search + sort
  const filteredSamples = samples
    .filter(s => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        s.sample_code?.toLowerCase().includes(q) ||
        s.clinic?.name?.toLowerCase().includes(q) ||
        s.sample_type?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortBy === 'overdue') return (b.days_since_collection || 0) - (a.days_since_collection || 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const renderItem = ({ item }: { item: any }) => (
    <SampleListItem
      sampleCode={item.sample_code}
      status={item.status}
      clinicName={item.clinic?.name || 'Unknown Clinic'}
      sampleType={item.sample_type}
      daysSinceCollection={item.days_since_collection || 0}
      onPress={() => navigation.navigate('SampleDetail', { sampleId: item.id })}
    />
  );

  const renderHeader = () => (
    <View>
      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchInput}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchField}
            placeholder="Search by code, clinic, type..."
            placeholderTextColor={Colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            selectionColor={Colors.primaryLight}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.searchClear}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.sortBtn, showSort && { backgroundColor: Colors.primaryLight }]}
          onPress={() => setShowSort(!showSort)}
        >
          <Text style={styles.sortIcon}>⇅</Text>
        </TouchableOpacity>
      </View>

      {/* Sort options */}
      {showSort && (
        <View style={styles.sortOptions}>
          {SORT_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.sortOption, sortBy === opt.value && styles.sortOptionActive]}
              onPress={() => { setSortBy(opt.value); setShowSort(false); }}
            >
              <Text style={[styles.sortOptionText, sortBy === opt.value && { color: Colors.primaryLight }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Results count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          {filteredSamples.length} sample{filteredSamples.length !== 1 ? 's' : ''}
          {searchQuery ? ` matching "${searchQuery}"` : ''}
        </Text>
        {activeFilter && (
          <TouchableOpacity onPress={() => setActiveFilter('')} style={styles.clearFilter}>
            <Text style={styles.clearFilterText}>Clear filter ✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* ── HEADER ─── */}
      <LinearGradient colors={['#0D2D4A', '#1F4E79']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sample Registry</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.addBtnIcon}>➕</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* ── FILTER CHIPS ─── */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={item => item.value}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
          renderItem={({ item }) => (
            <FilterChip
              label={item.label}
              icon={item.icon}
              color={item.color}
              active={activeFilter === item.value}
              count={item.value === 'OVERDUE' ? stats?.overdue : undefined}
              onPress={() => setActiveFilter(item.value)}
            />
          )}
        />
      </View>

      {/* ── LIST ─── */}
      {isLoading && samples.length === 0 ? (
        <View style={{ padding: Spacing.base }}>
          {[1,2,3,4,5].map(i => <SkeletonCard key={i} />)}
        </View>
      ) : (
        <FlatList
          data={filteredSamples}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={loadData}
              tintColor={Colors.primaryLight}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={searchQuery ? '🔍' : activeFilter ? '📭' : '🧪'}
              title={searchQuery ? 'No results' : activeFilter ? `No ${activeFilter.replace(/_/g,' ')} samples` : 'No samples yet'}
              message={searchQuery ? `No samples match "${searchQuery}"` : 'Register your first sample to get started'}
              action={!searchQuery && !activeFilter ? {
                label: '+ Register Sample',
                onPress: () => navigation.navigate('Register'),
              } : undefined}
            />
          }
          ItemSeparatorComponent={() => <View style={{ height: 0 }} />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },

  header:       { paddingTop: 56, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn:      { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white + '15', alignItems: 'center', justifyContent: 'center' },
  backIcon:     { fontSize: 20, color: Colors.white },
  headerTitle:  { fontSize: 18, fontWeight: '700', color: Colors.white },
  addBtn:       { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white + '15', alignItems: 'center', justifyContent: 'center' },
  addBtnIcon:   { fontSize: 18 },

  filtersContainer: { backgroundColor: Colors.surfaceCard, borderBottomWidth: 1, borderBottomColor: Colors.surfaceBorder },
  filtersList:      { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: 8 },
  chip:             { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.surfaceBorder, backgroundColor: Colors.surfaceCard, gap: 5 },
  chipIcon:         { fontSize: 13 },
  chipLabel:        { fontSize: 12, color: Colors.textSecondary, fontWeight: '600' },
  chipBadge:        { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginLeft: 2 },
  chipBadgeText:    { fontSize: 9, color: Colors.white, fontWeight: '800' },

  list: { padding: Spacing.base, paddingTop: Spacing.sm },

  searchRow:   { flexDirection: 'row', gap: 8, marginBottom: Spacing.sm },
  searchInput: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.surfaceBorder, paddingHorizontal: Spacing.md, height: 44 },
  searchIcon:  { fontSize: 15, marginRight: 8 },
  searchField: { flex: 1, color: Colors.textPrimary, fontSize: 14 },
  searchClear: { fontSize: 14, color: Colors.textTertiary, padding: 4 },
  sortBtn:     { width: 44, height: 44, borderRadius: Radius.lg, backgroundColor: Colors.surfaceCard, borderWidth: 1, borderColor: Colors.surfaceBorder, alignItems: 'center', justifyContent: 'center' },
  sortIcon:    { fontSize: 18, color: Colors.textSecondary },

  sortOptions:      { backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.surfaceBorder, overflow: 'hidden' },
  sortOption:       { padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.surfaceBorder },
  sortOptionActive: { backgroundColor: Colors.primaryLight + '15' },
  sortOptionText:   { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },

  resultsRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  resultsText:      { fontSize: 13, color: Colors.textTertiary },
  clearFilter:      { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: Colors.red + '20' },
  clearFilterText:  { fontSize: 12, color: Colors.red, fontWeight: '600' },
});
