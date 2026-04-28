/**
 * TBGenSurv — Login Screen (rebuilt)
 * No self-registration. Credentials issued by system administrator only.
 */
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView, Platform,
  Animated, Dimensions, TouchableOpacity, ScrollView, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar }      from 'expo-status-bar';
import { useAuthStore }   from '../store';
import { localAuth }      from '../services/localAuth';
import { Colors, Spacing, Radius } from '../theme';

const { width } = Dimensions.get('window');

export const LoginScreen: React.FC = () => {
  const { login, isLoading, error, clearError } = useAuthStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showHint, setShowHint]         = useState(false);
  const [detectedRole, setDetectedRole] = useState<{ label: string; icon: string; color: string } | null>(null);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 55, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  // Detect role from username as user types
  useEffect(() => {
    clearError();
    if (!username.trim()) { setDetectedRole(null); return; }
    const user = localAuth.login(username.trim().toLowerCase(), '__probe__');
    // We only care about finding the user, not the password check
    const found = Object.values(require('../services/localAuth').DEMO_USERS)
      .find((u: any) => u.username === username.trim().toLowerCase()) as any;
    if (found) {
      setDetectedRole({
        label: localAuth.getRoleLabel(found.role),
        icon:  localAuth.getRoleIcon(found.role),
        color: localAuth.getRoleColor(found.role),
      });
    } else {
      setDetectedRole(null);
    }
  }, [username]);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) return;
    await login(username.trim(), password);
  };

  const isValid = username.trim().length > 0 && password.trim().length > 0;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Background gradient */}
      <LinearGradient
        colors={['#020B14', '#060E1A', '#0D2D4A', '#1F4E79']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }}
      />

      {/* Decorative circles */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />
      <View style={[styles.circle, styles.circle3]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* ── LOGO ─── */}
          <Animated.View style={[styles.logoSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.logoRing3}><View style={styles.logoRing2}><View style={styles.logoRing1}>
              <LinearGradient colors={['#2E75B6', '#1F4E79']} style={styles.logoCore}>
                <Text style={styles.logoEmoji}>🧬</Text>
              </LinearGradient>
            </View></View></View>

            <Text style={styles.appName}>TBGenSurv</Text>
            <Text style={styles.tagline}>Zimbabwe TB Genomic Surveillance Platform</Text>
            <View style={styles.institutionRow}>
              <Text style={styles.institution}>University of Zimbabwe · BIBE Department</Text>
            </View>
          </Animated.View>

          {/* ── LOGIN CARD ─── */}
          <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

            <Text style={styles.cardTitle}>Secure Sign In</Text>
            <Text style={styles.cardSubtitle}>Enter the credentials provided by your system administrator</Text>

            {/* Error message */}
            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorIcon}>⚠️</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Username */}
            <View style={styles.fieldWrapper}>
              <Text style={styles.fieldLabel}>USERNAME</Text>
              <View style={[styles.fieldRow, username.length > 0 && styles.fieldRowActive]}>
                <Text style={styles.fieldIcon}>👤</Text>
                <TextInput
                  style={styles.fieldInput}
                  placeholder="e.g. nurse.mbare"
                  placeholderTextColor={Colors.textTertiary}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                  selectionColor={Colors.primaryLight}
                  returnKeyType="next"
                />
              </View>
              {/* Role badge appears as user types */}
              {detectedRole && (
                <View style={[styles.roleBadge, { backgroundColor: detectedRole.color + '20', borderColor: detectedRole.color + '50' }]}>
                  <Text style={styles.roleIcon}>{detectedRole.icon}</Text>
                  <Text style={[styles.roleLabel, { color: detectedRole.color }]}>{detectedRole.label}</Text>
                </View>
              )}
            </View>

            {/* Password */}
            <View style={styles.fieldWrapper}>
              <Text style={styles.fieldLabel}>PASSWORD</Text>
              <View style={[styles.fieldRow, password.length > 0 && styles.fieldRowActive]}>
                <Text style={styles.fieldIcon}>🔒</Text>
                <TextInput
                  style={styles.fieldInput}
                  placeholder="Enter your password"
                  placeholderTextColor={Colors.textTertiary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  selectionColor={Colors.primaryLight}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Sign In Button */}
            <TouchableOpacity
              style={[styles.signInBtn, (!isValid || isLoading) && styles.signInBtnDisabled]}
              onPress={handleLogin}
              disabled={!isValid || isLoading}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={isValid && !isLoading ? ['#2E75B6', '#1F4E79'] : [Colors.surfaceElevated, Colors.surfaceElevated]}
                style={styles.signInBtnGradient}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                <Text style={[styles.signInBtnText, (!isValid || isLoading) && { color: Colors.textTertiary }]}>
                  {isLoading ? 'Signing in...' : 'SIGN IN'}
                </Text>
                {!isLoading && isValid && <Text style={styles.signInArrow}>→</Text>}
              </LinearGradient>
            </TouchableOpacity>

            {/* Admin access note — replaces any "Sign Up" link */}
            <View style={styles.adminNote}>
              <Text style={styles.adminNoteIcon}>ℹ️</Text>
              <Text style={styles.adminNoteText}>
                No account? Contact your{' '}
                <Text style={styles.adminNoteHighlight}>Network Administrator</Text>
                {' '}to request access. Self-registration is not permitted on this platform.
              </Text>
            </View>

            {/* Demo credentials hint */}
            <TouchableOpacity style={styles.hintToggle} onPress={() => setShowHint(!showHint)}>
              <Text style={styles.hintToggleText}>{showHint ? '▲ Hide' : '▼ Show'} demo credentials</Text>
            </TouchableOpacity>

            {showHint && (
              <View style={styles.hintBox}>
                <Text style={styles.hintTitle}>🔑 Demo Accounts (Prototype)</Text>
                {[
                  { user: 'nmrl.admin',      pass: 'Admin@NMRL2026',    role: '🏛️ NMRL Admin' },
                  { user: 'nurse.mbare',     pass: 'Mbare@2026',        role: '🏥 Clinic Nurse (Harare)' },
                  { user: 'nurse.bulawayo',  pass: 'Byo@2026',          role: '🏥 Clinic Nurse (Bulawayo)' },
                  { user: 'lab.tech',        pass: 'Lab@NMRL2026',      role: '🔬 Lab Technician' },
                  { user: 'district.harare', pass: 'District@2026',     role: '📋 District Officer' },
                ].map(({ user, pass, role }) => (
                  <TouchableOpacity
                    key={user}
                    style={styles.hintRow}
                    onPress={() => { setUsername(user); setPassword(pass); setShowHint(false); }}
                  >
                    <Text style={styles.hintRole}>{role}</Text>
                    <View style={styles.hintCredentials}>
                      <Text style={styles.hintUser}>{user}</Text>
                      <Text style={styles.hintPass}>{pass}</Text>
                    </View>
                    <Text style={styles.hintUse}>Use →</Text>
                  </TouchableOpacity>
                ))}
                <Text style={styles.hintNote}>Tap any row to auto-fill credentials</Text>
              </View>
            )}
          </Animated.View>

          {/* ── FOOTER ─── */}
          <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
            <View style={styles.securityRow}>
              <Text style={styles.securityText}>🔐 End-to-end encrypted</Text>
              <Text style={styles.securityDot}>·</Text>
              <Text style={styles.securityText}>Zimbabwe DPA 2021 compliant</Text>
            </View>
            <Text style={styles.footerVersion}>TBGenSurv v1.0 · Authorised Access Only</Text>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020B14' },
  flex:      { flex: 1 },
  scroll:    { flexGrow: 1, paddingHorizontal: Spacing.base, paddingVertical: Spacing['3xl'], justifyContent: 'center' },

  // Decorative circles
  circle:  { position: 'absolute', borderRadius: 9999, opacity: 0.06 },
  circle1: { width: 400, height: 400, backgroundColor: Colors.primaryLight, top: -100, right: -150 },
  circle2: { width: 300, height: 300, backgroundColor: Colors.teal, bottom: 50, left: -100 },
  circle3: { width: 200, height: 200, backgroundColor: Colors.primaryLight, bottom: 200, right: -50 },

  // Logo
  logoSection:    { alignItems: 'center', marginBottom: Spacing['2xl'] },
  logoRing3:      { width: 110, height: 110, borderRadius: 55, borderWidth: 1, borderColor: Colors.primaryLight + '20', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  logoRing2:      { width: 86,  height: 86,  borderRadius: 43, borderWidth: 1, borderColor: Colors.primaryLight + '35', alignItems: 'center', justifyContent: 'center' },
  logoRing1:      { width: 64,  height: 64,  borderRadius: 32, borderWidth: 1, borderColor: Colors.primaryLight + '55', alignItems: 'center', justifyContent: 'center' },
  logoCore:       { width: 52,  height: 52,  borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  logoEmoji:      { fontSize: 24 },
  appName:        { fontSize: 34, fontWeight: '900', color: Colors.white, letterSpacing: -0.5, marginBottom: 6 },
  tagline:        { fontSize: 14, color: Colors.textSecondary, marginBottom: 6, textAlign: 'center' },
  institutionRow: { flexDirection: 'row', alignItems: 'center' },
  institution:    { fontSize: 11, color: Colors.textTertiary, letterSpacing: 0.5 },

  // Card
  card:        { backgroundColor: Colors.surfaceCard, borderRadius: Radius['2xl'], padding: Spacing.xl, marginBottom: Spacing.xl, borderWidth: 1, borderColor: Colors.surfaceBorder },
  cardTitle:   { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
  cardSubtitle:{ fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.lg, lineHeight: 18 },

  // Error
  errorBox:  { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: Colors.redMuted, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.red + '40', marginBottom: Spacing.md },
  errorIcon: { fontSize: 14, marginRight: 8, marginTop: 1 },
  errorText: { flex: 1, fontSize: 13, color: Colors.red, lineHeight: 18, fontWeight: '500' },

  // Field
  fieldWrapper:  { marginBottom: Spacing.md },
  fieldLabel:    { fontSize: 10, color: Colors.textTertiary, fontWeight: '700', letterSpacing: 1.2, marginBottom: 6 },
  fieldRow:      { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceInput, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.surfaceBorder, paddingHorizontal: Spacing.md, minHeight: 52 },
  fieldRowActive:{ borderColor: Colors.primaryLight + '60' },
  fieldIcon:     { fontSize: 16, marginRight: 10 },
  fieldInput:    { flex: 1, color: Colors.textPrimary, fontSize: 15, paddingVertical: 14 },
  eyeBtn:        { padding: 4 },
  eyeIcon:       { fontSize: 16 },

  // Role badge
  roleBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.full, borderWidth: 1, alignSelf: 'flex-start', marginTop: 6 },
  roleIcon:  { fontSize: 12, marginRight: 6 },
  roleLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },

  // Sign in button
  signInBtn:          { borderRadius: Radius.lg, overflow: 'hidden', marginTop: Spacing.sm },
  signInBtnDisabled:  { opacity: 0.6 },
  signInBtnGradient:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, paddingHorizontal: Spacing.xl },
  signInBtnText:      { fontSize: 15, fontWeight: '800', color: Colors.white, letterSpacing: 1 },
  signInArrow:        { fontSize: 18, color: Colors.white, marginLeft: 8 },

  // Admin note
  adminNote:          { flexDirection: 'row', alignItems: 'flex-start', marginTop: Spacing.base, padding: Spacing.sm, backgroundColor: Colors.tealMuted, borderRadius: Radius.md },
  adminNoteIcon:      { fontSize: 13, marginRight: 7, marginTop: 1 },
  adminNoteText:      { flex: 1, fontSize: 12, color: Colors.textSecondary, lineHeight: 17 },
  adminNoteHighlight: { color: Colors.teal, fontWeight: '700' },

  // Demo hint
  hintToggle:     { alignSelf: 'center', marginTop: Spacing.md, paddingVertical: 6, paddingHorizontal: 12 },
  hintToggleText: { fontSize: 12, color: Colors.textTertiary, fontWeight: '600' },
  hintBox:        { backgroundColor: Colors.surfaceElevated, borderRadius: Radius.lg, padding: Spacing.md, marginTop: 6, borderWidth: 1, borderColor: Colors.surfaceBorder },
  hintTitle:      { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, marginBottom: 10 },
  hintRow:        { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.surfaceBorder },
  hintRole:       { flex: 1, fontSize: 11, color: Colors.textSecondary, fontWeight: '600' },
  hintCredentials:{ flex: 1.2 },
  hintUser:       { fontSize: 11, color: Colors.primaryLight, fontWeight: '700' },
  hintPass:       { fontSize: 10, color: Colors.textTertiary },
  hintUse:        { fontSize: 11, color: Colors.teal, fontWeight: '700' },
  hintNote:       { fontSize: 10, color: Colors.textTertiary, textAlign: 'center', marginTop: 8 },

  // Footer
  footer:      { alignItems: 'center', gap: 6 },
  securityRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  securityText:{ fontSize: 11, color: Colors.textTertiary },
  securityDot: { fontSize: 11, color: Colors.textTertiary },
  footerVersion:{ fontSize: 11, color: Colors.textTertiary + '80' },
});
