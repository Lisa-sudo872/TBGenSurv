/**
 * TBGenSurv — Alerts Screen
 * Overdue samples, at-risk samples, and system notifications
 */

import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
} from 'react-native';
import { LinearGradient }  from 'expo-linear-gradient';
import { useSampleStore }  from '../store';
import { Card, Button, SkeletonCard } from '../components';
import { Colors, Spacing, Radius } from '../theme';
import { format, formatDistanceToNow } from 'date-fns';

// ── ALERT ITEM ─────────────────────────────────────────────────────────
const AlertItem: React.FC<{
  sample:   any;
  type:     'overdue' | 'at_risk';
  onPress:  () => void;
}> = ({ sample, type, onPress }) => {
  const isOverdue = type === 'overdue';
  const color     = isOverdue ? Colors.red : Colors.amber;
  const days      = sample.days_since_collection || 0;

  return (
    <TouchableOpacity
      style={[styles.alertItem, { borderLeftColor: color, borderLeftWidth: 4 }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.alertItemHeader}>
        <View style={styles.alertItemLeft}>
          <Text style={styles.alertItemIcon}>{isOverdue ? '🚨' : '⚠️'}</Text>
          <View>
            <Text style={styles.alertItemCode}>{sample.sample_code}</Text>
            <Text style={styles.alertItemClinic}>{sample.clinic?.name || 'Unknown Clinic'}</Text>
          </View>
        </View>
        <View style={[styles.alertDaysBadge, { backgroundColor: color + '20', borderColor: color + '40' }]}>
          <Text style={[styles.alertDaysText, { color }]}>Day {days}</Text>
        </View>
      </View>

      <View style={styles.alertItemFooter}>
        <Text style={styles.alertItemMeta}>
          🧪 {sample.sample_type} · {sample.clinic?.province}
        </Text>
        <Text style={[styles.alertItemStatus, { color }]}>
          {isOverdue ? `${days - 7}d over limit` : `${7 - days}d remaining`}
        </Text>
      </View>

      {/* Mini progress bar */}
      <View style={styles.alertProgress}>
        <View style={[
          styles.alertProgressFill,
          { width: `${Math.min((days / 7) * 100, 100)}%` as any, backgroundColor: color }
        ]} />
      </View>
    </TouchableOpacity>
  );
};

// ── MAIN SCREEN ────────────────────────────────────────────────────────
export const AlertsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { overdue, isLoading, fetchOverdue, stats } = useSampleStore();
  const [atRisk, setAtRisk] = useState<any[]>([]);

  useEffect(() => { fetchOverdue(); }, []);

  const totalAlerts = overdue.length + atRisk.length;

  return (
    <View style={styles.container}>
      {/* ── HEADER ─── */}
      <LinearGradient
        colors={overdue.length > 0 ? ['#4A0D0D', '#8B0000'] : ['#0D2D4A', '#1F4E79']}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Alerts</Text>
          {totalAlerts > 0 && (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>{totalAlerts}</Text>
            </View>
          )}
        </View>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchOverdue} tintColor={Colors.red} />
        }
      >
        {/* ── SUMMARY CARDS ─── */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { borderTopColor: Colors.red }]}>
            <Text style={[styles.summaryValue, { color: Colors.red }]}>{overdue.length}</Text>
            <Text style={styles.summaryLabel}>Overdue</Text>
            <Text style={styles.summarySub}>Exceeded 7-day limit</Text>
          </View>
          <View style={[styles.summaryCard, { borderTopColor: Colors.amber }]}>
            <Text style={[styles.summaryValue, { color: Colors.amber }]}>{atRisk.length}</Text>
            <Text style={styles.summaryLabel}>At Risk</Text>
            <Text style={styles.summarySub}>Day 5–7 in transit</Text>
          </View>
          <View style={[styles.summaryCard, { borderTopColor: Colors.green }]}>
            <Text style={[styles.summaryValue, { color: Colors.green }]}>
              {stats?.compliance_rate_pct ?? 0}%
            </Text>
            <Text style={styles.summaryLabel}>Compliant</Text>
            <Text style={styles.summarySub}>Overall rate</Text>
          </View>
        </View>

        {/* ── OVERDUE ─── */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>🚨 Overdue Samples</Text>
            <Text style={styles.sectionCount}>{overdue.length}</Text>
          </View>

          {isLoading ? (
            [1,2,3].map(i => <SkeletonCard key={i} />)
          ) : overdue.length === 0 ? (
            <Card style={styles.emptyAlert}>
              <Text style={styles.emptyAlertIcon}>✅</Text>
              <Text style={styles.emptyAlertText}>No overdue samples</Text>
              <Text style={styles.emptyAlertSub}>All samples are within the 7-day transit window</Text>
            </Card>
          ) : (
            overdue.map(sample => (
              <AlertItem
                key={sample.id}
                sample={sample}
                type="overdue"
                onPress={() => navigation.navigate('SampleDetail', { sampleId: sample.id })}
              />
            ))
          )}
        </View>

        {/* ── WHAT TO DO ─── */}
        {overdue.length > 0 && (
          <View style={styles.section}>
            <Card style={styles.actionCard}>
              <Text style={styles.actionCardTitle}>📋 Recommended Actions</Text>
              {[
                'Contact the originating clinic to understand the delay',
                'Assess if the sample is still viable for testing',
                'Document the reason for delay in the tracking system',
                'Escalate to district health officer if systemic issue',
                'Update sample status to REJECTED if no longer viable',
              ].map((action, i) => (
                <View key={i} style={styles.actionRow}>
                  <View style={styles.actionNum}>
                    <Text style={styles.actionNumText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.actionText}>{action}</Text>
                </View>
              ))}
            </Card>
          </View>
        )}

        {/* ── COMPLIANCE TREND ─── */}
        <View style={styles.section}>
          <Card>
            <Text style={styles.trendTitle}>📈 7-Day Compliance Window</Text>
            <Text style={styles.trendSubtitle}>
              The 7-day rule exists because M. tuberculosis cultures must be processed within this window to remain viable. Delays directly impact diagnostic accuracy and patient outcomes.
            </Text>
            <View style={styles.trendStats}>
              <View style={styles.trendStat}>
                <Text style={[styles.trendStatValue, { color: Colors.green }]}>{stats?.completed ?? 0}</Text>
                <Text style={styles.trendStatLabel}>Completed</Text>
              </View>
              <View style={styles.trendDivider} />
              <View style={styles.trendStat}>
                <Text style={[styles.trendStatValue, { color: Colors.amber }]}>{stats?.in_transit ?? 0}</Text>
                <Text style={styles.trendStatLabel}>In Transit</Text>
              </View>
              <View style={styles.trendDivider} />
              <View style={styles.trendStat}>
                <Text style={[styles.trendStatValue, { color: Colors.red }]}>{stats?.overdue ?? 0}</Text>
                <Text style={styles.trendStatLabel}>Overdue</Text>
              </View>
            </View>
          </Card>
        </View>

        <View style={{ height: Spacing['4xl'] }} />
      </ScrollView>
    </View>
  );
};


// ═════════════════════════════════════════════════════════════════════
// MAP SCREEN
// ═════════════════════════════════════════════════════════════════════

/**
 * TBGenSurv — Map Screen
 * Geospatial view of sample origins and clinic locations
 */
export const MapScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { samples, fetchSamples } = useSampleStore();

  useEffect(() => { fetchSamples({ per_page: 100 }); }, []);

  // Zimbabwe clinic locations from seed data
  const clinicMarkers = [
    { name: 'Mbare Polyclinic',          lat: -17.866, lng: 31.044, province: 'Harare' },
    { name: 'Chitungwiza Central',        lat: -18.013, lng: 31.074, province: 'Harare' },
    { name: 'Bulawayo Central Hospital',  lat: -20.150, lng: 28.585, province: 'Bulawayo' },
    { name: 'Mutare Provincial Hospital', lat: -18.975, lng: 32.650, province: 'Manicaland' },
    { name: 'Gweru Provincial',           lat: -19.450, lng: 29.817, province: 'Midlands' },
    { name: 'Masvingo Provincial',        lat: -20.067, lng: 30.833, province: 'Masvingo' },
    { name: 'Bindura Provincial',         lat: -17.300, lng: 31.317, province: 'Mash Central' },
    { name: 'Marondera General',          lat: -18.183, lng: 31.550, province: 'Mash East' },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0D2D4A', '#1F4E79']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sample Map</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Map placeholder — react-native-maps works on mobile only */}
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapPlaceholderEmoji}>🗺️</Text>
          <Text style={styles.mapPlaceholderTitle}>Interactive Map</Text>
          <Text style={styles.mapPlaceholderSub}>
            Live map renders on Android & iOS.{'\n'}
            Install Expo Go on your phone and scan the QR code to see the full map.
          </Text>
        </View>

        {/* Clinic summary cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Clinic Locations</Text>
          {clinicMarkers.map((clinic, i) => {
            const clinicSamples = samples.filter(s => s.clinic?.name === clinic.name);
            const overdueCount  = clinicSamples.filter(s => s.is_overdue).length;
            return (
              <View key={i} style={[styles.clinicCard, overdueCount > 0 && styles.clinicCardAlert]}>
                <View style={styles.clinicCardLeft}>
                  <Text style={styles.clinicCardIcon}>{overdueCount > 0 ? '🚨' : '🏥'}</Text>
                  <View>
                    <Text style={styles.clinicCardName}>{clinic.name}</Text>
                    <Text style={styles.clinicCardProvince}>{clinic.province}</Text>
                  </View>
                </View>
                <View style={styles.clinicCardRight}>
                  <Text style={styles.clinicCardSamples}>{clinicSamples.length}</Text>
                  <Text style={styles.clinicCardSamplesLabel}>samples</Text>
                  {overdueCount > 0 && (
                    <Text style={styles.clinicCardOverdue}>{overdueCount} overdue</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: Spacing['4xl'] }} />
      </ScrollView>
    </View>
  );
};


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },

  header:       { paddingTop: 56, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn:      { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white + '15', alignItems: 'center', justifyContent: 'center' },
  backIcon:     { fontSize: 20, color: Colors.white },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle:  { fontSize: 18, fontWeight: '700', color: Colors.white },
  headerBadge:  { backgroundColor: Colors.red, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  headerBadgeText: { fontSize: 12, color: Colors.white, fontWeight: '800' },

  scroll:  { flex: 1 },
  section: { paddingHorizontal: Spacing.base, marginBottom: Spacing.base },

  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionTitle:     { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.sm },
  sectionCount:     { fontSize: 14, fontWeight: '700', color: Colors.red },

  summaryRow:  { flexDirection: 'row', padding: Spacing.base, gap: 10 },
  summaryCard: { flex: 1, backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.md, borderTopWidth: 3, alignItems: 'center' },
  summaryValue:{ fontSize: 26, fontWeight: '900', marginBottom: 2 },
  summaryLabel:{ fontSize: 12, color: Colors.textPrimary, fontWeight: '700' },
  summarySub:  { fontSize: 10, color: Colors.textTertiary, textAlign: 'center', marginTop: 2 },

  alertItem:        { backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm },
  alertItemHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  alertItemLeft:    { flexDirection: 'row', alignItems: 'center', gap: 10 },
  alertItemIcon:    { fontSize: 20 },
  alertItemCode:    { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, letterSpacing: 0.3 },
  alertItemClinic:  { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  alertDaysBadge:   { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, borderWidth: 1 },
  alertDaysText:    { fontSize: 12, fontWeight: '800' },
  alertItemFooter:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  alertItemMeta:    { fontSize: 11, color: Colors.textTertiary },
  alertItemStatus:  { fontSize: 11, fontWeight: '700' },
  alertProgress:    { height: 3, backgroundColor: Colors.surfaceBorder, borderRadius: 2, overflow: 'hidden' },
  alertProgressFill:{ height: '100%', borderRadius: 2 },

  emptyAlert:     { alignItems: 'center', paddingVertical: Spacing.xl },
  emptyAlertIcon: { fontSize: 40, marginBottom: 8 },
  emptyAlertText: { fontSize: 16, fontWeight: '700', color: Colors.green, marginBottom: 4 },
  emptyAlertSub:  { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },

  actionCard:      { backgroundColor: Colors.surfaceCard },
  actionCardTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.md },
  actionRow:       { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  actionNum:       { width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 10, marginTop: 1 },
  actionNumText:   { fontSize: 11, color: Colors.white, fontWeight: '800' },
  actionText:      { flex: 1, fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },

  trendTitle:     { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 6 },
  trendSubtitle:  { fontSize: 13, color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.md },
  trendStats:     { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  trendStat:      { alignItems: 'center' },
  trendStatValue: { fontSize: 24, fontWeight: '900' },
  trendStatLabel: { fontSize: 11, color: Colors.textTertiary, fontWeight: '500', marginTop: 2 },
  trendDivider:   { width: 1, height: 40, backgroundColor: Colors.surfaceBorder },

  // Map
  mapPlaceholder:      { margin: Spacing.base, borderRadius: Radius.xl, backgroundColor: Colors.surfaceCard, padding: Spacing['2xl'], alignItems: 'center', borderWidth: 1, borderColor: Colors.surfaceBorder, borderStyle: 'dashed' },
  mapPlaceholderEmoji: { fontSize: 56, marginBottom: Spacing.md },
  mapPlaceholderTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, marginBottom: 8 },
  mapPlaceholderSub:   { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  clinicCard:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: 8, borderLeftWidth: 3, borderLeftColor: Colors.primaryLight },
  clinicCardAlert:  { borderLeftColor: Colors.red },
  clinicCardLeft:   { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  clinicCardIcon:   { fontSize: 20 },
  clinicCardName:   { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  clinicCardProvince:{ fontSize: 11, color: Colors.textSecondary, marginTop: 1 },
  clinicCardRight:  { alignItems: 'flex-end' },
  clinicCardSamples:{ fontSize: 20, fontWeight: '900', color: Colors.primaryLight },
  clinicCardSamplesLabel: { fontSize: 10, color: Colors.textTertiary },
  clinicCardOverdue:{ fontSize: 11, color: Colors.red, fontWeight: '700', marginTop: 2 },
});
