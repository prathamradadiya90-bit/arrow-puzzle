import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import Svg, { Path, Polygon, Rect } from 'react-native-svg';
import { ThemeDefinition } from '../../constants/themes';
import { SPACING, RADII, BORDER_WIDTHS, TYPOGRAPHY } from '../../theme/tokens';

/**
 * Original geometric Arrow Escape brand mark (flat vector, zero shadows/gradients).
 */
export const BrandMark: React.FC<{ size?: number; color: string; accent: string }> = ({
  size = 28,
  color,
  accent,
}) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Rect x={2} y={2} width={28} height={28} rx={7} fill={accent} />
    <Path
      d="M9 21 L9 12 L20 12"
      fill="none"
      stroke={color}
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Polygon points="24,12 18,7.5 18,16.5" fill={color} />
  </Svg>
);

/**
 * Consistent flat screen header with back navigation and optional right accessory.
 */
export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
  theme: ThemeDefinition;
}> = ({ title, subtitle, onBack, rightElement, theme }) => (
  <View style={styles.header}>
    <View style={styles.headerLeft}>
      {onBack && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.backButton,
            { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder },
          ]}
          onPress={onBack}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={20} color={theme.textPrimary} strokeWidth={2} />
        </TouchableOpacity>
      )}
      <View style={onBack ? { marginLeft: SPACING.md } : undefined}>
        <Text style={[TYPOGRAPHY.screenTitle, { color: theme.textPrimary }]}>{title}</Text>
        {subtitle && (
          <Text style={[TYPOGRAPHY.secondary, { color: theme.textSecondary, marginTop: 2 }]}>
            {subtitle}
          </Text>
        )}
      </View>
    </View>
    {rightElement}
  </View>
);

/**
 * Flat tactile button without shadows or gradients.
 */
export const FlatButton: React.FC<{
  label: string;
  onPress: () => void;
  theme: ThemeDefinition;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: React.ReactNode;
  style?: ViewStyle;
  disabled?: boolean;
}> = ({ label, onPress, theme, variant = 'primary', icon, style, disabled }) => {
  const bg =
    variant === 'primary'
      ? theme.accent
      : variant === 'secondary'
      ? theme.cardBackground
      : 'transparent';
  const borderColor = variant === 'secondary' ? theme.cardBorder : 'transparent';
  const textColor = variant === 'primary' ? '#FFFFFF' : theme.textPrimary;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      activeOpacity={0.82}
      style={[
        styles.button,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'secondary' ? BORDER_WIDTHS.hairline : 0,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {icon && <View style={{ marginRight: SPACING.sm }}>{icon}</View>}
      <Text style={[TYPOGRAPHY.buttonLabel, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
};

/**
 * Thin flat progress bar for puzzle completion and missions.
 */
export const ProgressIndicator: React.FC<{
  progress: number; // 0 to 1
  color: string;
  trackColor: string;
  height?: number;
}> = ({ progress, color, trackColor, height = 4 }) => {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <View style={[styles.progressTrack, { backgroundColor: trackColor, height, borderRadius: height / 2 }]}>
      <View
        style={{
          width: `${clamped * 100}%`,
          height: '100%',
          backgroundColor: color,
          borderRadius: height / 2,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADII.md,
    borderWidth: BORDER_WIDTHS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    height: 48,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    width: '100%',
    overflow: 'hidden',
  },
  stateBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxl,
  },
});

export const EmptyState: React.FC<{
  title: string;
  description: string;
  theme: ThemeDefinition;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, theme, actionLabel, onAction }) => (
  <View style={[styles.stateBox, { backgroundColor: theme.background }]}>
    <Text style={[TYPOGRAPHY.sectionHeading, { color: theme.textPrimary, textAlign: 'center' }]}>
      {title}
    </Text>
    <Text
      style={[
        TYPOGRAPHY.secondary,
        { color: theme.textSecondary, textAlign: 'center', marginTop: SPACING.sm, maxWidth: 280 },
      ]}
    >
      {description}
    </Text>
    {actionLabel && onAction && (
      <FlatButton
        label={actionLabel}
        onPress={onAction}
        theme={theme}
        style={{ marginTop: SPACING.lg }}
      />
    )}
  </View>
);
