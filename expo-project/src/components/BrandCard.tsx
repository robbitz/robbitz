import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { colors, shadows } from '../styles/commonStyles';
import Icon from './Icon';
import { Brand } from '../types';
import { usePreferences } from '../store/preferences';

interface BrandCardProps {
  brand: Brand;
  onPress: (brand: Brand) => void;
}

export default function BrandCard({ brand, onPress }: BrandCardProps) {
  const { prefs } = usePreferences();
  
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(brand)}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${prefs.accentColor}15` }]}>
        <Icon name={brand.icon} size={32} color={prefs.accentColor} />
      </View>
      <Text style={styles.brandName}>{brand.name}</Text>
      <Text style={styles.subtitle}>Nach Geräten suchen</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.small,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
  },
});