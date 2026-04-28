/**
 * TBGenSurv — Sample Detail Screen
 * Full sample info with interactive tracking timeline
 */

import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { LinearGradient }  from 'expo-linear-gradient';
import { SampleAPI }       from '../services/api';
import { StatusBadge, ComplianceTimer, Card, Button, SkeletonCard, AlertBanner } from '../components';
import { Colors, Spacing, Radius, Shadows, getStatusColor } from '../theme';
import { format, formatDistanceToNow } from 'date-fns';

// ── TIMELINE EVENT ─────────────────────────────────────────────────────
const TimelineEvent: React.FC<{
  event:    any;
  isLast:   boolean;
  isFirst:  boolean;
}> = ({ event, isLast, isFirst }) => {
  const color = getStatusColor(event.event_type);

  const eventIcons: Record<string, string> = {
    REGISTERED:    '📋',
    IN_TRANSIT:    '🚚',
    RECEIVED_NMRL: '🏛️',
    PROCESSING:    '🔬',
    SEQUENCING:    '🧬',
    COMPLETE:      '✅',
    REJECTED:      '❌',
    ALERT_SENT:    '🚨',
    OVERDUE:       '⏰',
  };

  return (
    <View style={styles.timelineItem}>
      {/* Line */}
      <View style={styles.timelineLeft}>
        <View style={[styles.timelineDot, { backgroundColor: color, borderColor: color + '40' }]}>
          <Text style={styles.timelineDotIcon}>{eventIcons[event.event_type] || '📍'}</Text>
        </View>
        {!isLast && <View style={[styles.timelineLine, { backgroundColor: color + '30' }]} />}
      </View>

      {/* Content */}
      <View style={[styles.timelineContent, isLast && { marginBottom: 0 }]}>
        <View style={styles.timelineHeader}>
          <Text style={[styles.timelineType, { color }]}>
            {event.event_type.replace(/_/g, ' ')}
          </Text>
          <Text style={styles.timelineTime}>
            {event.created_at ? format(new Date(event.created_at), 'dd MMM · HH:mm') : '—'}
          </Text>
        </View>
        {event.description && (
          <Text style={styles.timelineDesc}>{event.description}</Text>
        )}
        {event.location && (
          <View style={styles.timelineLocation}>
            <Text style={styles.timelineLocationIcon}>📍</Text>
            <Text style={styles.timelineLocationText}>{event.location}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

// ── LAB RESULT CARD ────────────────────────────────────────────────────
const LabResultCard: React.FC<{ result: any }> = ({ result }) => {
  const classColors: Record<string, string> = {
    'DS-TB':      Colors.green,
    'MDR-TB':     Colors.red,
    'Pre-XDR-TB': Colors.red,
    'XDR-TB':     Colors.red,
  };
  const classColor = classColors[result.tb_classification] || Colors.textSecondary;

  return (
    <Card style={styles.labCard}>
      <View style={styles.labHeader}>
        <Text style={styles.labTitle}>🔬 Laboratory Results</Text>
        {result.tb_classification && (
          <View style={[styles.classBadge, { backgroundColor: classColor + '20', borderColor: classColor + '50' }]}>
            <Text style={[styles.classBadgeText, { color: classColor }]}>{result.tb_classification}</Text>
          </View>
        )}
      </View>

      <View style={styles.labGrid}>
        {[
          { label: 'Smear',      value: result.smear_result,        icon: '🧫' },
          { label: 'GeneXpert',  value: result.genexpert_result,    icon: '🧬' },
          { label: 'RIF Resist', value: result.genexpert_rif_resist,icon: '💊' },
          { label: 'INH',        value: result.dst_isoniazid,       icon: '💉' },
          { label: 'RIF',        value: result.dst_rifampicin,      icon: '💉' },
          { label: 'PZA',        value: result.dst_pyrazinamide,    icon: '💉' },
          { label: 'EMB',        value: result.dst_ethambutol,      icon: '💉' },
        ].filter(r => r.value).map(({ label, value, icon }) => {
          const isResistant = value?.toLowerCase().includes('resistant') || value?.toLowerCase().includes('detected');
          const valColor = isResistant ? Colors.red : Colors.green;
          return (
            <View key={label} style={styles.labRow}>
              <Text style={styles.labRowIcon}>{icon}</Text>
              <Text style={styles.labRowLabel}>{label}</Text>
              <Text style={[styles.labRowValue, { color: valColor }]}>{value}</Text>
            </View>
          );
        })}
      </View>

      {result.wgs_requested && (
        <View style={styles.wgsFlag}>
          <Text style={styles.wgsFlagText}>🧬 Flagged for Whole Genome Sequencing</Text>
        </View>
      )}
    </Card>
  );
};

// ── MAIN SCREEN ────────────────────────────────────────────────────────
export const SampleDetailScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const { sampleId } = route.params || {};
  const [sample,    setSample]    = useState<any>(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  useEffect(() => {
    loadSample();
  }, [sampleId]);

  const loadSample = async () => {
    setLoading(true);
    try {
      const res = await SampleAPI.getById(sampleId);
      setSample(res.data.sample);
    } catch {
      setError('Failed to load sample details');
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#0D2D4A', '#1F4E79']} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sample Detail</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>
        <View style={{ padding: Spacing.base }}>
          {[1,2,3].map(i => <SkeletonCard key={i} />)}
        </View>
      </View>
    );
  }

  if (error || !sample) {
    return (
      <View style={styles.container}>
        <View style={{ padding: Spacing.base, marginTop: 80 }}>
          <AlertBanner type="error" message={error || 'Sample not found'} />
          <Button title="← Go Back" onPress={() => navigation.goBack()} variant="ghost" />
        </View>
      </View>
    );
  }

  const complianceColor = {
    COMPLIANT:     Colors.green,
    AT_RISK:       Colors.amber,
    OVERDUE:       Colors.red,
    NON_COMPLIANT: Colors.red,
    ON_TRACK:      Colors.green,
  }[sample.compliance_status] || Colors.textSecondary;

  return (
    <View style={styles.container}>
      {/* ── HEADER ─── */}
      <LinearGradient
        colors={['#0D2D4A', sample.is_overdue ? Colors.red + 'CC' : '#1F4E79']}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerCode}>{sample.sample_code}</Text>
          <StatusBadge status={sample.status} size="sm" />
        </View>
        <TouchableOpacity style={styles.headerBtn} onPress={loadSample}>
          <Text style={styles.headerBtnIcon}>🔄</Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── OVERDUE BANNER ─── */}
        {sample.is_overdue && (
          <View style={styles.overdueBanner}>
            <Text style={styles.overdueBannerText}>
              🚨 OVERDUE — {sample.transit_days} days in transit (limit: 7 days)
            </Text>
          </View>
        )}

        {/* ── COMPLIANCE TIMER ─── */}
        <View style={styles.section}>
          <Card>
            <ComplianceTimer days={sample.days_since_collection || 0} />
            <View style={[styles.complianceStatus, { backgroundColor: complianceColor + '20', borderColor: complianceColor + '40' }]}>
              <Text style={[styles.complianceStatusText, { color: complianceColor }]}>
                {sample.compliance_status?.replace(/_/g, ' ')}
              </Text>
            </View>
          </Card>
        </View>

        {/* ── SAMPLE INFO ─── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sample Information</Text>
          <Card>
            {[
              ['Sample Type',   sample.sample_type],
              ['Appearance',    sample.appearance || '—'],
              ['Collection',    sample.collection_date ? format(new Date(sample.collection_date), 'dd MMM yyyy · HH:mm') : '—'],
              ['Dispatched',    sample.dispatched_at  ? format(new Date(sample.dispatched_at),  'dd MMM yyyy · HH:mm') : 'Not yet dispatched'],
              ['Received NMRL', sample.received_at_nmrl ? format(new Date(sample.received_at_nmrl), 'dd MMM yyyy · HH:mm') : 'Not yet received'],
              ['Transit Days',  sample.transit_days ? `${sample.transit_days} days` : `${sample.days_since_collection || 0} days (ongoing)`],
              ['Registered',    sample.created_at ? formatDistanceToNow(new Date(sample.created_at), { addSuffix: true }) : '—'],
            ].map(([label, value]) => (
              <View key={label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
              </View>
            ))}
          </Card>
        </View>

        {/* ── LAB RESULTS ─── */}
        {sample.lab_result && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Laboratory Results</Text>
            <LabResultCard result={sample.lab_result} />
          </View>
        )}

        {/* ── TRACKING TIMELINE ─── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Tracking Timeline
            <Text style={styles.sectionCount}> · {sample.tracking_events?.length || 0} events</Text>
          </Text>
          <View style={styles.timeline}>
            {sample.tracking_events?.length > 0 ? (
              sample.tracking_events.map((event: any, idx: number) => (
                <TimelineEvent
                  key={event.id}
                  event={event}
                  isFirst={idx === 0}
                  isLast={idx === sample.tracking_events.length - 1}
                />
              ))
            ) : (
              <Text style={styles.noEvents}>No tracking events recorded</Text>
            )}
          </View>
        </View>

        {/* ── ACTIONS ─── */}
        <View style={[styles.section, { flexDirection: 'row', gap: 10 }]}>
          <Button
            title="📷 Scan Update"
            onPress={() => navigation.navigate('Scanner')}
            variant="secondary"
            style={{ flex: 1 }}
          />
          <Button
            title="🗺️ View on Map"
            onPress={() => navigation.navigate('Map', { sampleId: sample.id })}
            variant="secondary"
            style={{ flex: 1 }}
          />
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
  headerCenter: { alignItems: 'center', gap: 6 },
  headerCode:   { fontSize: 15, fontWeight: '800', color: Colors.white, letterSpacing: 0.5 },
  headerBtn:    { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white + '15', alignItems: 'center', justifyContent: 'center' },
  headerBtnIcon:{ fontSize: 18 },

  overdueBanner:     { backgroundColor: Colors.red, paddingVertical: 10, paddingHorizontal: Spacing.base },
  overdueBannerText: { color: Colors.white, fontWeight: '700', fontSize: 13, textAlign: 'center' },

  scroll:  { flex: 1 },
  section: { paddingHorizontal: Spacing.base, marginBottom: Spacing.base, marginTop: Spacing.sm },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.sm },
  sectionCount: { fontSize: 13, color: Colors.textTertiary, fontWeight: '400' },

  complianceStatus:     { marginTop: Spacing.sm, paddingVertical: 8, borderRadius: Radius.md, borderWidth: 1, alignItems: 'center' },
  complianceStatusText: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },

  infoRow:   { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: Colors.surfaceBorder },
  infoLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500', flex: 1 },
  infoValue: { fontSize: 13, color: Colors.textPrimary, fontWeight: '600', flex: 1.2, textAlign: 'right' },

  // Lab card
  labCard:   { marginBottom: 0 },
  labHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  labTitle:  { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  classBadge:     { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, borderWidth: 1 },
  classBadgeText: { fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  labGrid:   {},
  labRow:    { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: Colors.surfaceBorder },
  labRowIcon:  { fontSize: 14, marginRight: 8, width: 20 },
  labRowLabel: { fontSize: 13, color: Colors.textSecondary, flex: 1 },
  labRowValue: { fontSize: 13, fontWeight: '700' },
  wgsFlag:     { marginTop: Spacing.sm, backgroundColor: Colors.purpleMuted, borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 1, borderColor: Colors.purple + '40' },
  wgsFlagText: { fontSize: 13, color: Colors.purple, fontWeight: '600', textAlign: 'center' },

  // Timeline
  timeline:      { paddingLeft: Spacing.sm },
  timelineItem:  { flexDirection: 'row', marginBottom: 0 },
  timelineLeft:  { alignItems: 'center', width: 44, marginRight: Spacing.md },
  timelineDot:   { width: 36, height: 36, borderRadius: 18, borderWidth: 2, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  timelineDotIcon: { fontSize: 16 },
  timelineLine:  { width: 2, flex: 1, marginVertical: 2 },
  timelineContent:{ flex: 1, paddingBottom: Spacing.lg },
  timelineHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  timelineType:   { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  timelineTime:   { fontSize: 11, color: Colors.textTertiary },
  timelineDesc:   { fontSize: 13, color: Colors.textSecondary, lineHeight: 18, marginBottom: 4 },
  timelineLocation:{ flexDirection: 'row', alignItems: 'center' },
  timelineLocationIcon: { fontSize: 11, marginRight: 4 },
  timelineLocationText: { fontSize: 11, color: Colors.textTertiary },

  noEvents: { fontSize: 14, color: Colors.textTertiary, textAlign: 'center', paddingVertical: Spacing.xl },
});
