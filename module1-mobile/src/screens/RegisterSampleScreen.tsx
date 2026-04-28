/**
 * TBGenSurv — Register Sample Screen
 * Multi-step form: Patient Info → Sample Details → Confirm & QR
 */

import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location    from 'expo-location';
import * as Haptics     from 'expo-haptics';
import QRCode           from 'react-native-qrcode-svg';
import { useSampleStore } from '../store';
import { PatientAPI }     from '../services/api';
import { Button, Input, Card, AlertBanner } from '../components';
import { Colors, Spacing, Radius } from '../theme';

const { width } = Dimensions.get('window');

const STEPS   = ['Patient', 'Sample', 'Confirm'];
const SAMPLE_TYPES  = ['Sputum', 'BALF', 'Gastric aspirate', 'CSF', 'Tissue biopsy'];
const APPEARANCES   = ['Mucopurulent', 'Bloody', 'Watery', 'Purulent', 'Clear'];
const PROVINCES     = ['Harare','Bulawayo','Manicaland','Mashonaland Central','Mashonaland East','Mashonaland West','Masvingo','Matabeleland North','Matabeleland South','Midlands'];
const HIV_STATUSES  = ['Unknown', 'Positive', 'Negative'];
const SEX_OPTIONS   = ['M', 'F', 'Other'];


// ── STEP INDICATOR ────────────────────────────────────────────────────
const StepIndicator: React.FC<{ current: number }> = ({ current }) => (
  <View style={styles.stepIndicator}>
    {STEPS.map((label, i) => {
      const done    = i < current;
      const active  = i === current;
      const color   = done || active ? Colors.primaryLight : Colors.surfaceBorder;
      return (
        <React.Fragment key={label}>
          <View style={styles.stepItem}>
            <View style={[styles.stepCircle, { backgroundColor: done ? Colors.green : active ? Colors.primaryLight : Colors.surfaceCard, borderColor: color }]}>
              <Text style={[styles.stepNum, { color: done || active ? Colors.white : Colors.textTertiary }]}>
                {done ? '✓' : i + 1}
              </Text>
            </View>
            <Text style={[styles.stepLabel, { color: active ? Colors.textPrimary : Colors.textTertiary }]}>{label}</Text>
          </View>
          {i < STEPS.length - 1 && (
            <View style={[styles.stepLine, { backgroundColor: done ? Colors.green : Colors.surfaceBorder }]} />
          )}
        </React.Fragment>
      );
    })}
  </View>
);


// ── OPTION SELECTOR ───────────────────────────────────────────────────
const OptionPicker: React.FC<{
  label: string; options: string[]; value: string; onChange: (v: string) => void;
}> = ({ label, options, value, onChange }) => (
  <View style={styles.pickerWrapper}>
    <Text style={styles.pickerLabel}>{label}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerRow}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt}
          style={[styles.pickerChip, value === opt && styles.pickerChipActive]}
          onPress={() => { onChange(opt); Haptics.selectionAsync(); }}
          activeOpacity={0.8}
        >
          <Text style={[styles.pickerChipText, value === opt && styles.pickerChipTextActive]}>{opt}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  </View>
);


// ── MAIN SCREEN ───────────────────────────────────────────────────────
export const RegisterSampleScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { registerSample } = useSampleStore();
  const [step, setStep]    = useState(0);
  const [error, setError]  = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState<any>(null);

  // Patient fields
  const [age,       setAge]       = useState('');
  const [sex,       setSex]       = useState('M');
  const [province,  setProvince]  = useState('Harare');
  const [hivStatus, setHivStatus] = useState('Unknown');
  const [patientId, setPatientId] = useState<string | null>(null);

  // Sample fields
  const [sampleType,  setSampleType]  = useState('Sputum');
  const [appearance,  setAppearance]  = useState('Mucopurulent');
  const [volumeMl,    setVolumeMl]    = useState('');
  const [notes,       setNotes]       = useState('');
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading,  setGpsLoading]  = useState(false);

  const progressAnim = useRef(new Animated.Value(0)).current;

  const animateProgress = (toStep: number) => {
    Animated.timing(progressAnim, {
      toValue:  (toStep / (STEPS.length - 1)) * 100,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const goNext = () => {
    const next = step + 1;
    setStep(next);
    animateProgress(next);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const goBack = () => {
    const prev = step - 1;
    setStep(prev);
    animateProgress(prev);
  };

  const captureGPS = async () => {
    setGpsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { setGpsLoading(false); return; }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setGpsLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
    setGpsLoading(false);
  };

  const createPatient = async () => {
    try {
      const res = await PatientAPI.create({
        age: parseInt(age), sex, province, hiv_status: hivStatus,
      });
      setPatientId(res.data.patient.id);
      return res.data.patient.id;
    } catch (e: any) {
      throw new Error(e.response?.data?.error || 'Failed to create patient');
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const pid = patientId || await createPatient();
      const data = await registerSample({
        patient_id:      pid,
        sample_type:     sampleType,
        collection_date: new Date().toISOString(),
        appearance,
        volume_ml:       volumeMl ? parseFloat(volumeMl) : undefined,
        notes:           notes || undefined,
        latitude:        gpsLocation?.lat,
        longitude:       gpsLocation?.lng,
      });
      setResult(data);
      goNext();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e: any) {
      setError(e.message || 'Registration failed');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>

      {/* ── HEADER ─── */}
      <LinearGradient colors={['#0D2D4A', '#1F4E79']} style={styles.header}>
        <TouchableOpacity onPress={step > 0 && step < 3 ? goBack : () => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Register Sample</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      {/* ── PROGRESS ─── */}
      {step < 3 && (
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, {
              width: progressAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] })
            }]} />
          </View>
          <StepIndicator current={step} />
        </View>
      )}

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {error && <View style={styles.section}><AlertBanner type="error" message={error} /></View>}

        {/* ── STEP 0: PATIENT ─── */}
        {step === 0 && (
          <View style={styles.section}>
            <Text style={styles.stepTitle}>Patient Information</Text>
            <Text style={styles.stepSubtitle}>No names or ID numbers are stored in the prototype</Text>

            <Card style={styles.privacyNote}>
              <Text style={styles.privacyText}>
                🔒 Patient privacy is protected. Only age, sex, province, and HIV status are recorded. All data is de-identified.
              </Text>
            </Card>

            <Input label="Age" placeholder="e.g. 34" value={age} onChangeText={setAge} keyboardType="numeric" icon="🎂" />
            <OptionPicker label="Sex" options={SEX_OPTIONS} value={sex} onChange={setSex} />
            <OptionPicker label="Province" options={PROVINCES} value={province} onChange={setProvince} />
            <OptionPicker label="HIV Status" options={HIV_STATUSES} value={hivStatus} onChange={setHivStatus} />

            <Button title="NEXT: SAMPLE DETAILS →" onPress={goNext} disabled={!age} style={{ marginTop: Spacing.lg }} />
          </View>
        )}

        {/* ── STEP 1: SAMPLE ─── */}
        {step === 1 && (
          <View style={styles.section}>
            <Text style={styles.stepTitle}>Sample Details</Text>
            <Text style={styles.stepSubtitle}>Collection date and time are captured automatically</Text>

            <OptionPicker label="Sample Type" options={SAMPLE_TYPES}  value={sampleType}  onChange={setSampleType} />
            <OptionPicker label="Appearance"  options={APPEARANCES}   value={appearance}   onChange={setAppearance} />

            <Input
              label="Volume (ml) — optional"
              placeholder="e.g. 3.5"
              value={volumeMl}
              onChangeText={setVolumeMl}
              keyboardType="decimal-pad"
              icon="💉"
            />

            <Input
              label="Clinical Notes — optional"
              placeholder="Any relevant observations..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              icon="📝"
              style={{ minHeight: 80 } as any}
            />

            {/* GPS */}
            <View style={styles.gpsRow}>
              <TouchableOpacity
                style={[styles.gpsBtn, gpsLocation && styles.gpsBtnActive]}
                onPress={captureGPS}
              >
                <Text style={styles.gpsIcon}>{gpsLoading ? '⏳' : gpsLocation ? '✅' : '📍'}</Text>
                <Text style={[styles.gpsBtnText, gpsLocation && { color: Colors.green }]}>
                  {gpsLoading ? 'Locating...' : gpsLocation ? `GPS: ${gpsLocation.lat.toFixed(4)}, ${gpsLocation.lng.toFixed(4)}` : 'Capture GPS Location'}
                </Text>
              </TouchableOpacity>
            </View>

            <Button title="NEXT: REVIEW →" onPress={goNext} style={{ marginTop: Spacing.lg }} />
          </View>
        )}

        {/* ── STEP 2: CONFIRM ─── */}
        {step === 2 && (
          <View style={styles.section}>
            <Text style={styles.stepTitle}>Confirm & Register</Text>
            <Text style={styles.stepSubtitle}>Review the details below before submitting</Text>

            <Card style={{ marginBottom: Spacing.base }}>
              {[
                ['Sample Type',  sampleType],
                ['Appearance',   appearance],
                ['Volume',       volumeMl ? `${volumeMl} ml` : 'Not recorded'],
                ['Province',     province],
                ['Age / Sex',    `${age} yrs · ${sex}`],
                ['HIV Status',   hivStatus],
                ['Collection',   new Date().toLocaleString()],
                ['GPS',          gpsLocation ? `${gpsLocation.lat.toFixed(4)}, ${gpsLocation.lng.toFixed(4)}` : 'Not captured'],
              ].map(([label, value]) => (
                <View key={label} style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>{label}</Text>
                  <Text style={styles.reviewValue}>{value}</Text>
                </View>
              ))}
            </Card>

            <Button title="✅ REGISTER SAMPLE" onPress={handleSubmit} loading={loading} style={{ marginBottom: Spacing.md }} />
            <Button title="← EDIT DETAILS" onPress={goBack} variant="secondary" />
          </View>
        )}

        {/* ── STEP 3: SUCCESS & QR ─── */}
        {step === 3 && result && (
          <View style={[styles.section, styles.successSection]}>
            <View style={styles.successIcon}>
              <Text style={{ fontSize: 48 }}>✅</Text>
            </View>
            <Text style={styles.successTitle}>Sample Registered!</Text>
            <Text style={styles.successSubtitle}>Attach the QR code label to the sample container</Text>

            <Card style={styles.qrCard}>
              <View style={styles.qrWrapper}>
                <QRCode
                  value={JSON.stringify({ sample_code: result.sample?.sample_code, system: 'TBGenSurv' })}
                  size={200}
                  color={Colors.primary}
                  backgroundColor={Colors.white}
                />
              </View>
              <Text style={styles.qrCode}>{result.sample?.sample_code}</Text>
              <Text style={styles.qrSystem}>TBGenSurv · University of Zimbabwe</Text>
            </Card>

            <View style={styles.qrActions}>
              <Button title="📤 Share QR" onPress={() => {}} variant="secondary" style={{ flex: 1, marginRight: 8 }} />
              <Button title="🖨️ Print"    onPress={() => {}} variant="secondary" style={{ flex: 1, marginLeft: 8 }} />
            </View>

            <ComplianceReminder />

            <Button
              title="Register Another Sample"
              onPress={() => { setStep(0); setResult(null); setAge(''); setNotes(''); setGpsLocation(null); }}
              style={{ marginTop: Spacing.base }}
            />
            <Button title="← Back to Dashboard" onPress={() => navigation.navigate('Dashboard')} variant="ghost" style={{ marginTop: 8 }} />
          </View>
        )}

        <View style={{ height: Spacing['4xl'] }} />
      </ScrollView>
    </View>
  );
};


const ComplianceReminder: React.FC = () => (
  <View style={styles.reminder}>
    <Text style={styles.reminderTitle}>⏰ 7-Day Transit Reminder</Text>
    <Text style={styles.reminderText}>
      This sample must reach NMRL within 7 days of collection. Dispatch as soon as possible to remain compliant. The system will alert you if the window is breached.
    </Text>
  </View>
);


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  header:    { paddingTop: 56, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn:   { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white + '15', alignItems: 'center', justifyContent: 'center' },
  backIcon:  { fontSize: 20, color: Colors.white },
  headerTitle:{ fontSize: 18, fontWeight: '700', color: Colors.white },

  progressContainer: { paddingHorizontal: Spacing.base, paddingTop: Spacing.md, backgroundColor: Colors.surfaceCard },
  progressTrack:     { height: 4, backgroundColor: Colors.surfaceBorder, borderRadius: 2, marginBottom: Spacing.base },
  progressFill:      { height: '100%', backgroundColor: Colors.primaryLight, borderRadius: 2 },

  stepIndicator: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingBottom: Spacing.base },
  stepItem:      { alignItems: 'center', gap: 4 },
  stepCircle:    { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  stepNum:       { fontSize: 12, fontWeight: '700' },
  stepLabel:     { fontSize: 10, fontWeight: '600', letterSpacing: 0.3 },
  stepLine:      { flex: 1, height: 2, marginHorizontal: 6, marginBottom: 14 },

  scroll:  { flex: 1 },
  section: { padding: Spacing.base },

  stepTitle:    { fontSize: 22, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
  stepSubtitle: { fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.lg },

  privacyNote: { backgroundColor: Colors.tealMuted, marginBottom: Spacing.base },
  privacyText: { fontSize: 13, color: Colors.teal, lineHeight: 20 },

  pickerWrapper: { marginBottom: Spacing.base },
  pickerLabel:   { fontSize: 13, color: Colors.textSecondary, fontWeight: '600', marginBottom: 8, letterSpacing: 0.3 },
  pickerRow:     { flexDirection: 'row', gap: 8, paddingBottom: 2 },
  pickerChip:    { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.surfaceBorder, backgroundColor: Colors.surfaceCard },
  pickerChipActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primaryLight },
  pickerChipText:   { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  pickerChipTextActive: { color: Colors.white, fontWeight: '700' },

  gpsRow: { marginBottom: Spacing.base },
  gpsBtn: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.surfaceBorder, backgroundColor: Colors.surfaceCard },
  gpsBtnActive: { borderColor: Colors.green + '60', backgroundColor: Colors.greenMuted },
  gpsIcon: { fontSize: 16, marginRight: 8 },
  gpsBtnText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },

  reviewRow:   { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.surfaceBorder },
  reviewLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  reviewValue: { fontSize: 13, color: Colors.textPrimary, fontWeight: '600', textAlign: 'right', flex: 1, marginLeft: 16 },

  successSection: { alignItems: 'center' },
  successIcon:    { marginBottom: Spacing.base, marginTop: Spacing.lg },
  successTitle:   { fontSize: 28, fontWeight: '900', color: Colors.textPrimary, marginBottom: 8 },
  successSubtitle:{ fontSize: 14, color: Colors.textSecondary, marginBottom: Spacing.xl, textAlign: 'center' },

  qrCard:    { width: '100%', alignItems: 'center', marginBottom: Spacing.base },
  qrWrapper: { padding: Spacing.base, backgroundColor: Colors.white, borderRadius: Radius.lg, marginBottom: Spacing.md },
  qrCode:    { fontSize: 15, fontWeight: '800', color: Colors.textPrimary, letterSpacing: 1, fontVariant: ['tabular-nums'] },
  qrSystem:  { fontSize: 11, color: Colors.textTertiary, marginTop: 4 },
  qrActions: { flexDirection: 'row', width: '100%', marginBottom: Spacing.base },

  reminder:      { backgroundColor: Colors.amberMuted, borderRadius: Radius.lg, padding: Spacing.base, borderWidth: 1, borderColor: Colors.amber + '30', width: '100%' },
  reminderTitle: { fontSize: 14, fontWeight: '700', color: Colors.amber, marginBottom: 4 },
  reminderText:  { fontSize: 12, color: Colors.textSecondary, lineHeight: 18 },
});
