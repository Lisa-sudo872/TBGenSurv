/**
 * TBGenSurv — QR Scanner Screen
 * Scan sample QR codes to view details and update status in the field
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  Dimensions, Modal, ScrollView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar }      from 'expo-status-bar';
import { SampleAPI }      from '../services/api';
import { Button, StatusBadge, ComplianceTimer, AlertBanner, Card } from '../components';
import { Colors, Spacing, Radius, Shadows } from '../theme';

const { width, height } = Dimensions.get('window');
const SCAN_SIZE = width * 0.7;

// ── STATUS OPTIONS ─────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { status: 'IN_TRANSIT',    label: 'Mark as Dispatched',        icon: '🚚', color: Colors.amber },
  { status: 'RECEIVED_NMRL', label: 'Mark as Received at NMRL',  icon: '🏛️', color: Colors.teal },
  { status: 'PROCESSING',    label: 'Mark as Processing',         icon: '🔬', color: Colors.purple },
  { status: 'COMPLETE',      label: 'Mark as Complete',           icon: '✅', color: Colors.green },
  { status: 'REJECTED',      label: 'Mark as Rejected',           icon: '❌', color: Colors.red },
];

// ── ANIMATED SCAN FRAME ────────────────────────────────────────────────
const ScanFrame: React.FC<{ scanning: boolean }> = ({ scanning }) => {
  const lineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!scanning) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(lineAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(lineAnim, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scanning]);

  const translateY = lineAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [0, SCAN_SIZE - 4],
  });

  const cornerStyle = (pos: 'tl' | 'tr' | 'bl' | 'br') => {
    const base = { position: 'absolute' as const, width: 28, height: 28 };
    const borders = {
      tl: { top: 0, left: 0,  borderTopWidth: 3, borderLeftWidth: 3 },
      tr: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
      bl: { bottom: 0, left: 0,  borderBottomWidth: 3, borderLeftWidth: 3 },
      br: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
    };
    return { ...base, ...borders[pos], borderColor: Colors.primaryLight, borderRadius: 4 };
  };

  return (
    <View style={styles.scanFrame}>
      <View style={cornerStyle('tl')} />
      <View style={cornerStyle('tr')} />
      <View style={cornerStyle('bl')} />
      <View style={cornerStyle('br')} />
      {scanning && (
        <Animated.View style={[styles.scanLine, { transform: [{ translateY }] }]} />
      )}
    </View>
  );
};

// ── SAMPLE RESULT BOTTOM SHEET ─────────────────────────────────────────
const SampleBottomSheet: React.FC<{
  sample:    any;
  visible:   boolean;
  onClose:   () => void;
  onUpdate:  (status: string) => void;
  updating:  boolean;
}> = ({ sample, visible, onClose, onUpdate, updating }) => {
  const slideAnim = useRef(new Animated.Value(400)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue:  visible ? 0 : 400,
      tension:  65,
      friction: 11,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  if (!sample) return null;

  const validNextStatuses = STATUS_OPTIONS.filter(opt => {
    const order = ['REGISTERED','IN_TRANSIT','RECEIVED_NMRL','PROCESSING','COMPLETE'];
    const current = order.indexOf(sample.status);
    const next    = order.indexOf(opt.status);
    return next > current || opt.status === 'REJECTED';
  });

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} onPress={onClose} activeOpacity={1}>
        <Animated.View
          style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}
          onStartShouldSetResponder={() => true}
        >
          {/* Handle */}
          <View style={styles.sheetHandle} />

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Sample header */}
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetCode}>{sample.sample_code}</Text>
                <Text style={styles.sheetClinic}>{sample.clinic?.name || 'Unknown Clinic'}</Text>
              </View>
              <StatusBadge status={sample.status} size="md" />
            </View>

            {/* Compliance timer */}
            {sample.days_since_collection !== null && (
              <Card style={{ marginBottom: Spacing.base }}>
                <ComplianceTimer days={sample.days_since_collection} />
              </Card>
            )}

            {/* Sample details grid */}
            <Card style={{ marginBottom: Spacing.base }}>
              {[
                ['Sample Type',   sample.sample_type],
                ['Collected',     sample.collection_date ? new Date(sample.collection_date).toLocaleDateString() : '—'],
                ['Province',      sample.clinic?.province || '—'],
                ['Compliance',    sample.compliance_status],
                ['Transit Days',  sample.transit_days ? `${sample.transit_days} days` : 'In progress'],
              ].map(([label, value]) => (
                <View key={label} style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{label}</Text>
                  <Text style={styles.detailValue}>{value}</Text>
                </View>
              ))}
            </Card>

            {/* Update status */}
            <Text style={styles.sheetSectionTitle}>Update Status</Text>
            {validNextStatuses.map(opt => (
              <TouchableOpacity
                key={opt.status}
                style={[styles.statusOption, { borderColor: opt.color + '40' }]}
                onPress={() => onUpdate(opt.status)}
                disabled={updating}
                activeOpacity={0.8}
              >
                <Text style={styles.statusOptionIcon}>{opt.icon}</Text>
                <Text style={[styles.statusOptionLabel, { color: opt.color }]}>{opt.label}</Text>
                {updating && <Text style={styles.statusOptionArrow}>⏳</Text>}
              </TouchableOpacity>
            ))}

            <View style={{ height: Spacing['2xl'] }} />
          </ScrollView>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

// ── MAIN SCREEN ────────────────────────────────────────────────────────
export const ScannerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanning,      setScanning]      = useState(true);
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState<string | null>(null);
  const [sample,        setSample]        = useState<any>(null);
  const [sheetVisible,  setSheetVisible]  = useState(false);
  const [updating,      setUpdating]      = useState(false);
  const [manualCode,    setManualCode]    = useState('');

  // Web fallback — camera not available in browser
  const isWeb = Platform.OS === 'web';

  const lookupSample = async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await SampleAPI.getByCode(code.trim().toUpperCase());
      setSample(res.data.sample);
      setSheetVisible(true);
      setScanning(false);
    } catch (e: any) {
      setError(e.response?.status === 404
        ? `Sample "${code}" not found in the system`
        : 'Failed to look up sample. Check your connection.');
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!sample) return;
    setUpdating(true);
    try {
      await SampleAPI.updateStatus(sample.id, {
        status:      newStatus,
        description: `Status updated via QR scan`,
      });
      // Refresh sample
      const res = await SampleAPI.getByCode(sample.sample_code);
      setSample(res.data.sample);
    } catch {}
    setUpdating(false);
  };

  const resetScanner = () => {
    setSample(null);
    setSheetVisible(false);
    setScanning(true);
    setError(null);
    setManualCode('');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* ── HEADER ─── */}
      <LinearGradient colors={['#0D2D4A', '#1F4E79']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan QR Code</Text>
        <TouchableOpacity style={styles.headerBtn} onPress={resetScanner}>
          <Text style={styles.headerBtnText}>Reset</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* ── CAMERA / WEB FALLBACK ─── */}
      <View style={styles.cameraContainer}>

        {isWeb ? (
          /* Web: show manual entry since camera API differs */
          <View style={styles.webFallback}>
            <View style={styles.webFallbackIcon}>
              <Text style={{ fontSize: 64 }}>📷</Text>
            </View>
            <Text style={styles.webFallbackTitle}>QR Scanner</Text>
            <Text style={styles.webFallbackSubtitle}>
              Camera scanning works on the mobile app.{'\n'}
              Enter a sample code manually to test:
            </Text>
          </View>
        ) : (
          /* Mobile: camera viewfinder placeholder */
          <View style={styles.viewfinder}>
            <Text style={styles.viewfinderText}>Camera viewfinder</Text>
            <Text style={styles.viewfinderSub}>Point at sample QR code</Text>
          </View>
        )}

        {/* Scan frame overlay */}
        <View style={styles.scanOverlay}>
          <View style={styles.scanOverlayDark} />
          <View style={styles.scanRow}>
            <View style={styles.scanOverlayDark} />
            <ScanFrame scanning={scanning && !isWeb} />
            <View style={styles.scanOverlayDark} />
          </View>
          <View style={styles.scanOverlayDark} />
        </View>

        {/* Instruction text */}
        <View style={styles.scanInstructions}>
          <Text style={styles.scanInstructionText}>
            {isWeb ? '↓ Enter sample code below' : 'Align QR code within the frame'}
          </Text>
        </View>
      </View>

      {/* ── BOTTOM PANEL ─── */}
      <View style={styles.bottomPanel}>
        {error && <AlertBanner type="error" message={error} />}

        {/* Manual code entry */}
        <View style={styles.manualEntry}>
          <Text style={styles.manualLabel}>Enter Sample Code Manually</Text>
          <View style={styles.manualRow}>
            <View style={styles.manualInput}>
              <Text style={styles.manualPrefix}>TBS-</Text>
              <Text
                style={styles.manualInputText}
                onPress={() => {}}
              >
                {manualCode || 'HAR-20260315-0042'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.manualBtn}
              onPress={() => lookupSample(manualCode || 'TBS-HAR-20260315-0042')}
              disabled={loading}
            >
              <Text style={styles.manualBtnText}>{loading ? '⏳' : '🔍'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick test buttons for prototype */}
        <Text style={styles.quickTestLabel}>Quick test (prototype)</Text>
        <View style={styles.quickTests}>
          {['TBS-HAR-20260315-0001', 'TBS-BUL-20260310-0005', 'TBS-MAN-20260301-0010'].map(code => (
            <TouchableOpacity
              key={code}
              style={styles.quickTestBtn}
              onPress={() => lookupSample(code)}
            >
              <Text style={styles.quickTestCode}>{code.replace('TBS-', '')}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ── BOTTOM SHEET ─── */}
      <SampleBottomSheet
        sample={sample}
        visible={sheetVisible}
        onClose={resetScanner}
        onUpdate={handleStatusUpdate}
        updating={updating}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  header:       { paddingTop: 56, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn:      { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white + '15', alignItems: 'center', justifyContent: 'center' },
  backIcon:     { fontSize: 20, color: Colors.white },
  headerTitle:  { fontSize: 18, fontWeight: '700', color: Colors.white },
  headerBtn:    { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.md, backgroundColor: Colors.white + '15' },
  headerBtnText:{ fontSize: 13, color: Colors.white, fontWeight: '600' },

  cameraContainer: { flex: 1, position: 'relative', backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },

  // Web fallback
  webFallback:        { alignItems: 'center', paddingVertical: Spacing['2xl'] },
  webFallbackIcon:    { marginBottom: Spacing.base },
  webFallbackTitle:   { fontSize: 22, fontWeight: '800', color: Colors.textPrimary, marginBottom: 8 },
  webFallbackSubtitle:{ fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  // Scan overlay
  scanOverlay:     { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  scanOverlayDark: { flex: 1, backgroundColor: '#00000080' },
  scanRow:         { flexDirection: 'row', height: SCAN_SIZE },
  scanFrame:       { width: SCAN_SIZE, height: SCAN_SIZE, position: 'relative' },
  scanLine:        { position: 'absolute', left: 4, right: 4, height: 2, backgroundColor: Colors.primaryLight, shadowColor: Colors.primaryLight, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 8, elevation: 5 },

  viewfinder:    { width: SCAN_SIZE, height: SCAN_SIZE, backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  viewfinderText:{ color: Colors.textSecondary, fontSize: 14, fontWeight: '600' },
  viewfinderSub: { color: Colors.textTertiary, fontSize: 12, marginTop: 4 },

  scanInstructions:    { position: 'absolute', bottom: Spacing.xl, alignSelf: 'center' },
  scanInstructionText: { color: Colors.white, fontSize: 14, fontWeight: '600', textAlign: 'center', backgroundColor: '#00000060', paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.full },

  // Bottom panel
  bottomPanel: { backgroundColor: Colors.surfaceCard, paddingHorizontal: Spacing.base, paddingTop: Spacing.base, paddingBottom: Spacing['2xl'], borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl },

  manualLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600', marginBottom: 8, letterSpacing: 0.3 },
  manualEntry: { marginBottom: Spacing.base },
  manualRow:   { flexDirection: 'row', gap: 8 },
  manualInput: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceInput, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.surfaceBorder, paddingHorizontal: Spacing.md, paddingVertical: 12 },
  manualPrefix:{ fontSize: 14, color: Colors.textTertiary, fontWeight: '700', marginRight: 4 },
  manualInputText: { flex: 1, fontSize: 14, color: Colors.textPrimary },
  manualBtn:   { width: 48, height: 48, borderRadius: Radius.md, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  manualBtnText: { fontSize: 20 },

  quickTestLabel: { fontSize: 11, color: Colors.textTertiary, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 },
  quickTests:     { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  quickTestBtn:   { paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.surfaceElevated, borderWidth: 1, borderColor: Colors.surfaceBorder },
  quickTestCode:  { fontSize: 11, color: Colors.textSecondary, fontWeight: '600', fontVariant: ['tabular-nums'] },

  // Bottom sheet
  overlay:      { flex: 1, backgroundColor: '#00000060', justifyContent: 'flex-end' },
  sheet:        { backgroundColor: Colors.surfaceCard, borderTopLeftRadius: Radius['2xl'], borderTopRightRadius: Radius['2xl'], paddingHorizontal: Spacing.base, paddingTop: Spacing.md, maxHeight: height * 0.82 },
  sheetHandle:  { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.surfaceBorder, alignSelf: 'center', marginBottom: Spacing.base },
  sheetHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.base },
  sheetCode:    { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, letterSpacing: 0.5 },
  sheetClinic:  { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },

  detailRow:    { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.surfaceBorder },
  detailLabel:  { fontSize: 13, color: Colors.textSecondary },
  detailValue:  { fontSize: 13, color: Colors.textPrimary, fontWeight: '600' },

  sheetSectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.md, marginTop: Spacing.sm },
  statusOption:      { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, backgroundColor: Colors.surfaceElevated, marginBottom: 8 },
  statusOptionIcon:  { fontSize: 20, marginRight: 12 },
  statusOptionLabel: { flex: 1, fontSize: 14, fontWeight: '600' },
  statusOptionArrow: { fontSize: 16 },
});
