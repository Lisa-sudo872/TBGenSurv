/**
 * TBGenSurv — Dashboard Screen
 * Real-time surveillance overview with premium stat cards
 */

import React, { useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect }  from '@react-navigation/native';
import { useAuthStore, useSampleStore } from '../store';
import {
  Card, StatCard, SectionHeader, SampleListItem,
  ComplianceTimer, SkeletonCard, AlertBanner,
} from '../components';
import { Colors, Spacing, Radius } from '../theme';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

// ── COMPLIANCE RING ───────────────────────────────────────────────────
const ComplianceRing: React.FC<{ pct: number }> = ({ pct }) => {
  const color = pct >= 90 ? Colors.green : pct >= 75 ? Colors.amber : Colors.red;
  return (
    <View style={styles.ringWrapper}>
      <View style={[styles.ring, { borderColor: color }]}>
        <Text style={[styles.ringValue, { color }]}>{pct}%</Text>
        <Text style={styles.ringLabel}>Compliant</Text>
      </View>
    </View>
  );
};


// ── OVERDUE ALERT BANNER ──────────────────────────────────────────────
const OverdueAlert: React.FC<{ count: number; onPress: () => void }> = ({ count, onPress }) => {
  if (count === 0) return null;
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <LinearGradient
        colors={[Colors.red + '30', Colors.red + '10']}
        style={styles.overdueAlert}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
      >
        <View style={[styles.overdueAlertDot]} />
        <Text style={styles.overdueAlertText}>
          🚨 {count} sample{count > 1 ? 's' : ''} exceeded the 7-day transit window
        </Text>
        <Text style={styles.overdueAlertCta}>View →</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};


// ── MAIN SCREEN ───────────────────────────────────────────────────────
export const DashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user }                           = useAuthStore();
  const { samples, stats, overdue, isLoading, fetchSamples, fetchStats, fetchOverdue } = useSampleStore();

  const loadData = useCallback(async () => {
    await Promise.all([fetchStats(), fetchSamples({ per_page: 10 }), fetchOverdue()]);
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, []));

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const recentSamples = samples.slice(0, 8);

  return (
    <View style={styles.container}>

      {/* ── HEADER ─── */}
      <LinearGradient
        colors={['#0D2D4A', '#1F4E79']}
        style={styles.header}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.userName}>{user?.username || 'User'} 👋</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => navigation.navigate('Alerts')}
            >
              <Text style={styles.headerBtnIcon}>🔔</Text>
              {overdue.length > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{overdue.length}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={styles.headerBtnIcon}>👤</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.clinicName}>
          🏥 {user?.clinic_id ? 'Your Clinic · Zimbabwe' : 'NMRL Zimbabwe · National View'}
        </Text>
        <Text style={styles.headerDate}>{format(new Date(), 'EEEE, d MMMM yyyy')}</Text>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadData} tintColor={Colors.primaryLight} />
        }
      >

        {/* ── OVERDUE ALERT ─── */}
        <View style={styles.section}>
          <OverdueAlert
            count={overdue.length}
            onPress={() => navigation.navigate('Samples', { filter: 'overdue' })}
          />
        </View>

        {/* ── STAT CARDS ─── */}
        <View style={styles.section}>
          <SectionHeader title="Today's Overview" />
          {isLoading && !stats ? (
            <View style={styles.statsRow}>
              {[1,2,3].map(i => <View key={i} style={{ flex: 1, marginHorizontal: 4 }}><SkeletonCard /></View>)}
            </View>
          ) : (
            <View style={styles.statsRow}>
              <StatCard
                label="Total"
                value={stats?.total_samples ?? 0}
                icon="📊"
                color={Colors.primaryLight}
                trend={`+${stats?.registered_today ?? 0} today`}
                onPress={() => navigation.navigate('Samples')}
              />
              <StatCard
                label="Overdue"
                value={stats?.overdue ?? 0}
                icon="🚨"
                color={stats?.overdue ? Colors.red : Colors.green}
                onPress={() => navigation.navigate('Samples', { filter: 'overdue' })}
              />
              <StatCard
                label="Complete"
                value={stats?.completed ?? 0}
                icon="✅"
                color={Colors.green}
              />
            </View>
          )}
        </View>

        {/* ── COMPLIANCE CARD ─── */}
        <View style={styles.section}>
          <Card gradient>
            <View style={styles.complianceCard}>
              <View style={styles.complianceInfo}>
                <Text style={styles.complianceTitle}>7-Day Transit Compliance</Text>
                <Text style={styles.complianceSubtitle}>
                  Samples must reach NMRL within 7 days of collection
                </Text>
                <View style={styles.complianceStats}>
                  <View>
                    <Text style={[styles.complianceNum, { color: Colors.green }]}>{stats?.completed ?? 0}</Text>
                    <Text style={styles.complianceMeta}>Compliant</Text>
                  </View>
                  <View style={styles.complianceDivider} />
                  <View>
                    <Text style={[styles.complianceNum, { color: Colors.red }]}>{stats?.overdue ?? 0}</Text>
                    <Text style={styles.complianceMeta}>Overdue</Text>
                  </View>
                  <View style={styles.complianceDivider} />
                  <View>
                    <Text style={[styles.complianceNum, { color: Colors.amber }]}>{stats?.in_transit ?? 0}</Text>
                    <Text style={styles.complianceMeta}>In Transit</Text>
                  </View>
                </View>
              </View>
              <ComplianceRing pct={stats?.compliance_rate_pct ?? 0} />
            </View>
          </Card>
        </View>

        {/* ── QUICK ACTIONS ─── */}
        <View style={styles.section}>
          <SectionHeader title="Quick Actions" />
          <View style={styles.actionsGrid}>
            {[
              { icon: '➕', label: 'Register Sample', screen: 'Register', color: Colors.primaryLight },
              { icon: '📷', label: 'Scan QR Code',   screen: 'Scanner',  color: Colors.teal },
              { icon: '📋', label: 'My Samples',      screen: 'Samples',  color: Colors.purple },
              { icon: '🗺️', label: 'View Map',        screen: 'Map',      color: Colors.amber },
            ].map((action) => (
              <TouchableOpacity
                key={action.screen}
                style={[styles.actionBtn, { borderColor: action.color + '40' }]}
                onPress={() => navigation.navigate(action.screen)}
                activeOpacity={0.8}
              >
                <Text style={styles.actionIcon}>{action.icon}</Text>
                <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── RECENT SAMPLES ─── */}
        <View style={styles.section}>
          <SectionHeader
            title="Recent Samples"
            subtitle={`${samples.length} total`}
            action={{ label: 'View all', onPress: () => navigation.navigate('Samples') }}
          />
          {isLoading && samples.length === 0 ? (
            [1,2,3].map(i => <SkeletonCard key={i} />)
          ) : recentSamples.length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>No samples registered yet</Text>
            </Card>
          ) : (
            recentSamples.map((sample) => (
              <SampleListItem
                key={sample.id}
                sampleCode={sample.sample_code}
                status={sample.status}
                clinicName={sample.clinic?.name || 'Unknown Clinic'}
                sampleType={sample.sample_type}
                daysSinceCollection={sample.days_since_collection || 0}
                onPress={() => navigation.navigate('SampleDetail', { sampleId: sample.id })}
              />
            ))
          )}
        </View>

        <View style={{ height: Spacing['4xl'] }} />
      </ScrollView>
    </View>
  );
};


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },

  // Header
  header:       { paddingTop: 56, paddingBottom: Spacing.lg, paddingHorizontal: Spacing.base },
  headerTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  greeting:     { fontSize: 14, color: Colors.textSecondary },
  userName:     { fontSize: 22, fontWeight: '800', color: Colors.white },
  headerActions:{ flexDirection: 'row', gap: 8 },
  headerBtn:    { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white + '15', alignItems: 'center', justifyContent: 'center' },
  headerBtnIcon:{ fontSize: 18 },
  notifBadge:   { position: 'absolute', top: 0, right: 0, width: 16, height: 16, borderRadius: 8, backgroundColor: Colors.red, alignItems: 'center', justifyContent: 'center' },
  notifBadgeText:{ fontSize: 9, fontWeight: '800', color: Colors.white },
  clinicName:   { fontSize: 13, color: Colors.textSecondary },
  headerDate:   { fontSize: 12, color: Colors.textTertiary, marginTop: 2 },

  scroll:   { flex: 1 },
  section:  { paddingHorizontal: Spacing.base, marginBottom: Spacing.base },

  statsRow: { flexDirection: 'row', marginHorizontal: -4 },

  // Overdue Alert
  overdueAlert:     { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.red + '40', marginBottom: 4 },
  overdueAlertDot:  { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.red, marginRight: 10 },
  overdueAlertText: { flex: 1, fontSize: 13, fontWeight: '600', color: Colors.red },
  overdueAlertCta:  { fontSize: 13, fontWeight: '700', color: Colors.red },

  // Compliance Card
  complianceCard:     { flexDirection: 'row', alignItems: 'center' },
  complianceInfo:     { flex: 1, marginRight: Spacing.base },
  complianceTitle:    { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  complianceSubtitle: { fontSize: 12, color: Colors.textSecondary, marginBottom: Spacing.md, lineHeight: 18 },
  complianceStats:    { flexDirection: 'row', alignItems: 'center' },
  complianceNum:      { fontSize: 22, fontWeight: '800' },
  complianceMeta:     { fontSize: 10, color: Colors.textTertiary, fontWeight: '500' },
  complianceDivider:  { width: 1, height: 30, backgroundColor: Colors.surfaceBorder, marginHorizontal: 12 },

  // Ring
  ringWrapper: { alignItems: 'center', justifyContent: 'center' },
  ring:        { width: 80, height: 80, borderRadius: 40, borderWidth: 5, alignItems: 'center', justifyContent: 'center' },
  ringValue:   { fontSize: 18, fontWeight: '900' },
  ringLabel:   { fontSize: 8, color: Colors.textTertiary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },

  // Quick Actions
  actionsGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionBtn:    { width: (width - Spacing.base * 2 - 30) / 2, backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.base, borderWidth: 1, alignItems: 'center' },
  actionIcon:   { fontSize: 28, marginBottom: 8 },
  actionLabel:  { fontSize: 13, fontWeight: '700', textAlign: 'center' },

  emptyText: { color: Colors.textSecondary, textAlign: 'center', fontSize: 14, paddingVertical: Spacing.lg },
});
