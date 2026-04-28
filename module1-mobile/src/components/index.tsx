/**
 * TBGenSurv — Reusable UI Components
 * Premium dark clinical design system components
 */

import React from 'react';
import {
  View, Text, TouchableOpacity, TextInput, ActivityIndicator,
  StyleSheet, ViewStyle, TextStyle, TextInputProps, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius, Shadows, getStatusColor, getStatusLabel } from '../theme';


// ── CARD ──────────────────────────────────────────────────────────────
interface CardProps {
  children: React.ReactNode;
  style?:   ViewStyle;
  gradient?: boolean;
  onPress?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, style, gradient, onPress }) => {
  const content = gradient ? (
    <LinearGradient colors={Colors.gradientCard as any} style={[styles.card, style]}>
      {children}
    </LinearGradient>
  ) : (
    <View style={[styles.card, style]}>{children}</View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        {content}
      </TouchableOpacity>
    );
  }
  return content;
};


// ── STAT CARD ─────────────────────────────────────────────────────────
interface StatCardProps {
  label:     string;
  value:     string | number;
  icon:      string;          // emoji or icon name
  color?:    string;
  trend?:    string;
  onPress?:  () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label, value, icon, color = Colors.primaryLight, trend, onPress,
}) => (
  <TouchableOpacity
    style={[styles.statCard, { borderTopColor: color, borderTopWidth: 3 }]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <View style={styles.statCardHeader}>
      <Text style={styles.statIcon}>{icon}</Text>
      {trend && (
        <View style={[styles.trendBadge, { backgroundColor: color + '20' }]}>
          <Text style={[styles.trendText, { color }]}>{trend}</Text>
        </View>
      )}
    </View>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </TouchableOpacity>
);


// ── STATUS BADGE ──────────────────────────────────────────────────────
interface StatusBadgeProps {
  status: string;
  size?:  'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const color   = getStatusColor(status);
  const label   = getStatusLabel(status);
  const sizes   = { sm: 10, md: 12, lg: 14 };
  const padding = { sm: { h: 6, v: 2 }, md: { h: 10, v: 4 }, lg: { h: 14, v: 6 } };
  const p = padding[size];

  return (
    <View style={[
      styles.badge,
      {
        backgroundColor:  color + '20',
        borderColor:      color + '60',
        paddingHorizontal: p.h,
        paddingVertical:   p.v,
      }
    ]}>
      <View style={[styles.badgeDot, { backgroundColor: color }]} />
      <Text style={[styles.badgeText, { color, fontSize: sizes[size] }]}>
        {label}
      </Text>
    </View>
  );
};


// ── COMPLIANCE TIMER ──────────────────────────────────────────────────
interface ComplianceTimerProps {
  days:     number;
  maxDays?: number;
}

export const ComplianceTimer: React.FC<ComplianceTimerProps> = ({
  days, maxDays = 7,
}) => {
  const pct     = Math.min((days / maxDays) * 100, 100);
  const isOver  = days > maxDays;
  const isRisk  = days >= 5 && !isOver;
  const color   = isOver ? Colors.red : isRisk ? Colors.amber : Colors.green;
  const label   = isOver ? `${days - maxDays}d overdue` : `Day ${days} of ${maxDays}`;

  return (
    <View style={styles.timer}>
      <View style={styles.timerHeader}>
        <Text style={styles.timerLabel}>Transit Window</Text>
        <Text style={[styles.timerDays, { color }]}>{label}</Text>
      </View>
      <View style={styles.timerTrack}>
        <View style={[
          styles.timerFill,
          { width: `${pct}%` as any, backgroundColor: color }
        ]} />
        {/* Day markers */}
        {[1,2,3,4,5,6,7].map(d => (
          <View
            key={d}
            style={[
              styles.timerMarker,
              { left: `${(d / maxDays) * 100}%` as any },
              d === 7 && styles.timerMarkerCritical,
            ]}
          />
        ))}
      </View>
      <View style={styles.timerLabels}>
        <Text style={styles.timerLabelText}>Day 1</Text>
        <Text style={[styles.timerLabelText, { color: Colors.amber }]}>Day 5 ⚠</Text>
        <Text style={[styles.timerLabelText, { color: Colors.red }]}>Day 7 🚨</Text>
      </View>
    </View>
  );
};


// ── PRIMARY BUTTON ────────────────────────────────────────────────────
interface ButtonProps {
  title:     string;
  onPress:   () => void;
  loading?:  boolean;
  disabled?: boolean;
  variant?:  'primary' | 'secondary' | 'danger' | 'ghost';
  icon?:     string;
  style?:    ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title, onPress, loading, disabled, variant = 'primary', icon, style,
}) => {
  const variantStyles: Record<string, any> = {
    primary:   { bg: [Colors.primaryLight, Colors.primary] as any,  text: Colors.white },
    secondary: { bg: [Colors.surfaceCard, Colors.surfaceElevated] as any, text: Colors.textPrimary, border: Colors.surfaceBorder },
    danger:    { bg: [Colors.redLight, Colors.red] as any,           text: Colors.white },
    ghost:     { bg: ['transparent', 'transparent'] as any,          text: Colors.primaryLight },
  };
  const v = variantStyles[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[styles.btnWrapper, style]}
    >
      <LinearGradient
        colors={v.bg}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.btn,
          disabled && styles.btnDisabled,
          variant === 'secondary' && { borderWidth: 1, borderColor: v.border },
          variant === 'ghost'     && { paddingVertical: 0 },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={v.text} size="small" />
        ) : (
          <View style={styles.btnInner}>
            {icon && <Text style={styles.btnIcon}>{icon}</Text>}
            <Text style={[styles.btnText, { color: v.text }]}>{title}</Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};


// ── TEXT INPUT ────────────────────────────────────────────────────────
interface InputProps extends TextInputProps {
  label?:   string;
  error?:   string;
  icon?:    string;
  style?:   ViewStyle;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, style, ...props }) => (
  <View style={[styles.inputWrapper, style]}>
    {label && <Text style={styles.inputLabel}>{label}</Text>}
    <View style={[styles.inputRow, error && styles.inputError]}>
      {icon && <Text style={styles.inputIcon}>{icon}</Text>}
      <TextInput
        style={styles.input}
        placeholderTextColor={Colors.textTertiary}
        selectionColor={Colors.primaryLight}
        {...props}
      />
    </View>
    {error && <Text style={styles.inputErrorText}>{error}</Text>}
  </View>
);


// ── SECTION HEADER ────────────────────────────────────────────────────
interface SectionHeaderProps {
  title:    string;
  subtitle?: string;
  action?:  { label: string; onPress: () => void };
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, action }) => (
  <View style={styles.sectionHeader}>
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
    {action && (
      <TouchableOpacity onPress={action.onPress}>
        <Text style={styles.sectionAction}>{action.label}</Text>
      </TouchableOpacity>
    )}
  </View>
);


// ── SAMPLE LIST ITEM ──────────────────────────────────────────────────
interface SampleItemProps {
  sampleCode:      string;
  status:          string;
  clinicName:      string;
  sampleType:      string;
  daysSinceCollection: number;
  onPress:         () => void;
}

export const SampleListItem: React.FC<SampleItemProps> = ({
  sampleCode, status, clinicName, sampleType, daysSinceCollection, onPress,
}) => {
  const color = getStatusColor(status);

  return (
    <TouchableOpacity
      style={[styles.sampleItem, { borderLeftColor: color, borderLeftWidth: 3 }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.sampleItemHeader}>
        <Text style={styles.sampleCode}>{sampleCode}</Text>
        <StatusBadge status={status} size="sm" />
      </View>
      <Text style={styles.sampleClinic}>{clinicName}</Text>
      <View style={styles.sampleItemFooter}>
        <Text style={styles.sampleMeta}>🧪 {sampleType}</Text>
        <Text style={[styles.sampleMeta, { color: getStatusColor(status) }]}>
          📅 Day {daysSinceCollection}
        </Text>
      </View>
    </TouchableOpacity>
  );
};


// ── LOADING SKELETON ──────────────────────────────────────────────────
export const SkeletonCard: React.FC = () => (
  <View style={styles.skeleton}>
    <View style={[styles.skeletonLine, { width: '60%', height: 14 }]} />
    <View style={[styles.skeletonLine, { width: '40%', height: 10, marginTop: 8 }]} />
    <View style={[styles.skeletonLine, { width: '80%', height: 10, marginTop: 8 }]} />
  </View>
);


// ── EMPTY STATE ───────────────────────────────────────────────────────
interface EmptyStateProps {
  icon:    string;
  title:   string;
  message: string;
  action?: { label: string; onPress: () => void };
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, message, action }) => (
  <View style={styles.emptyState}>
    <Text style={styles.emptyIcon}>{icon}</Text>
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptyMessage}>{message}</Text>
    {action && (
      <Button title={action.label} onPress={action.onPress} style={{ marginTop: Spacing.lg }} />
    )}
  </View>
);


// ── ALERT BANNER ──────────────────────────────────────────────────────
interface AlertBannerProps {
  type:    'error' | 'warning' | 'success' | 'info';
  message: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ type, message }) => {
  const config = {
    error:   { color: Colors.red,    icon: '🚨', bg: Colors.redMuted },
    warning: { color: Colors.amber,  icon: '⚠️',  bg: Colors.amberMuted },
    success: { color: Colors.green,  icon: '✅',  bg: Colors.greenMuted },
    info:    { color: Colors.primaryLight, icon: 'ℹ️', bg: Colors.tealMuted },
  }[type];

  return (
    <View style={[styles.alertBanner, { backgroundColor: config.bg, borderColor: config.color + '40' }]}>
      <Text style={styles.alertIcon}>{config.icon}</Text>
      <Text style={[styles.alertText, { color: config.color }]}>{message}</Text>
    </View>
  );
};


// ── STYLES ────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Card
  card: {
    backgroundColor: Colors.surfaceCard,
    borderRadius:    Radius.xl,
    padding:         Spacing.base,
    ...Shadows.md,
  },

  // Stat Card
  statCard: {
    backgroundColor: Colors.surfaceCard,
    borderRadius:    Radius.lg,
    padding:         Spacing.base,
    flex:            1,
    marginHorizontal: 4,
    ...Shadows.sm,
  },
  statCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  statIcon:       { fontSize: 20 },
  trendBadge:     { borderRadius: Radius.full, paddingHorizontal: 6, paddingVertical: 2 },
  trendText:      { fontSize: 10, fontWeight: '600' },
  statValue:      { fontSize: 28, fontWeight: '800', marginBottom: 2 },
  statLabel:      { fontSize: 11, color: Colors.textSecondary, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.8 },

  // Badge
  badge:      { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.full, borderWidth: 1 },
  badgeDot:   { width: 5, height: 5, borderRadius: 3, marginRight: 5 },
  badgeText:  { fontWeight: '600', letterSpacing: 0.3 },

  // Timer
  timer:       { marginVertical: Spacing.sm },
  timerHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  timerLabel:  { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
  timerDays:   { fontSize: 12, fontWeight: '700' },
  timerTrack:  { height: 6, backgroundColor: Colors.surfaceBorder, borderRadius: 3, position: 'relative', overflow: 'visible' },
  timerFill:   { height: '100%', borderRadius: 3, position: 'absolute', left: 0, top: 0 },
  timerMarker: { position: 'absolute', top: -2, width: 1, height: 10, backgroundColor: Colors.surfaceBorder + '80', transform: [{ translateX: -0.5 }] },
  timerMarkerCritical: { backgroundColor: Colors.red + '80', width: 2 },
  timerLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  timerLabelText: { fontSize: 9, color: Colors.textTertiary },

  // Button
  btnWrapper: { borderRadius: Radius.lg, overflow: 'hidden' },
  btn:        { paddingVertical: 14, paddingHorizontal: Spacing.xl, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center', minHeight: 52 },
  btnDisabled:{ opacity: 0.5 },
  btnInner:   { flexDirection: 'row', alignItems: 'center' },
  btnIcon:    { fontSize: 16, marginRight: 8 },
  btnText:    { fontSize: 15, fontWeight: '700', letterSpacing: 0.5 },

  // Input
  inputWrapper:  { marginBottom: Spacing.base },
  inputLabel:    { fontSize: 13, color: Colors.textSecondary, fontWeight: '600', marginBottom: 6, letterSpacing: 0.3 },
  inputRow:      { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceInput, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.surfaceBorder, paddingHorizontal: Spacing.md },
  inputError:    { borderColor: Colors.red },
  inputIcon:     { fontSize: 16, marginRight: 8 },
  input:         { flex: 1, color: Colors.textPrimary, fontSize: 15, paddingVertical: 14 },
  inputErrorText:{ fontSize: 12, color: Colors.red, marginTop: 4 },

  // Section Header
  sectionHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: Spacing.md },
  sectionTitle:    { fontSize: 17, fontWeight: '700', color: Colors.textPrimary, letterSpacing: -0.3 },
  sectionSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  sectionAction:   { fontSize: 13, color: Colors.primaryLight, fontWeight: '600' },

  // Sample Item
  sampleItem:       { backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.base, marginBottom: Spacing.sm, ...Shadows.sm },
  sampleItemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  sampleCode:       { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, letterSpacing: 0.5, fontVariant: ['tabular-nums'] },
  sampleClinic:     { fontSize: 12, color: Colors.textSecondary, marginBottom: 8 },
  sampleItemFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  sampleMeta:       { fontSize: 11, color: Colors.textTertiary, fontWeight: '500' },

  // Skeleton
  skeleton:     { backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.base, marginBottom: Spacing.sm },
  skeletonLine: { backgroundColor: Colors.surfaceElevated, borderRadius: 4 },

  // Empty State
  emptyState:   { alignItems: 'center', paddingVertical: Spacing['4xl'], paddingHorizontal: Spacing.xl },
  emptyIcon:    { fontSize: 48, marginBottom: Spacing.base },
  emptyTitle:   { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8, textAlign: 'center' },
  emptyMessage: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  // Alert Banner
  alertBanner: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, marginBottom: Spacing.md },
  alertIcon:   { fontSize: 16, marginRight: 8 },
  alertText:   { flex: 1, fontSize: 13, fontWeight: '600', lineHeight: 18 },
});
