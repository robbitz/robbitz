import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { colors, commonStyles, spacing, typography, shadows } from '../styles/commonStyles';
import Icon from '../components/Icon';
import { usePreferences } from '../store/preferences';

export default function SettingsScreen() {
  const { prefs, updatePreferences, resetPreferences } = usePreferences();
  const [sections, setSections] = useState({
    general: true,
    appearance: false,
    privacy: false,
    about: false,
  });

  const toggleSection = (section: keyof typeof sections) => {
    setSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const accentColors = [
    '#FF6B35', '#2196F3', '#4CAF50', '#FF9800',
    '#9C27B0', '#F44336', '#00BCD4', '#8BC34A'
  ];

  const handleResetSettings = () => {
    Alert.alert(
      'Einstellungen zurücksetzen',
      'Möchten Sie alle Einstellungen auf die Standardwerte zurücksetzen?',
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Zurücksetzen',
          style: 'destructive',
          onPress: resetPreferences,
        },
      ]
    );
  };

  const SettingSection = ({ 
    title, 
    icon, 
    isExpanded, 
    onToggle, 
    children 
  }: {
    title: string;
    icon: string;
    isExpanded: boolean;
    onToggle: () => void;
    children: React.ReactNode;
  }) => (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={onToggle}
        activeOpacity={0.7}
      >
        <View style={styles.sectionHeaderLeft}>
          <Icon name={icon} size={24} color={prefs.accentColor} />
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        <Icon 
          name={isExpanded ? 'chevron-up-outline' : 'chevron-down-outline'} 
          size={20} 
          color={colors.textLight} 
        />
      </TouchableOpacity>
      
      {isExpanded && (
        <View style={styles.sectionContent}>
          {children}
        </View>
      )}
    </View>
  );

  const SettingItem = ({ 
    label, 
    description, 
    children 
  }: {
    label: string;
    description?: string;
    children: React.ReactNode;
  }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingTextContainer}>
        <Text style={styles.settingLabel}>{label}</Text>
        {description && (
          <Text style={styles.settingDescription}>{description}</Text>
        )}
      </View>
      <View style={styles.settingControl}>
        {children}
      </View>
    </View>
  );

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={commonStyles.padding}>
          {/* General Settings */}
          <SettingSection
            title="Allgemein"
            icon="settings-outline"
            isExpanded={sections.general}
            onToggle={() => toggleSection('general')}
          >
            <SettingItem
              label="Automatische Verbindung"
              description="Automatisch mit dem letzten Gerät verbinden"
            >
              <Switch
                value={prefs.autoConnect}
                onValueChange={(value) => updatePreferences({ autoConnect: value })}
                trackColor={{ false: colors.greyLight, true: prefs.accentColor + '40' }}
                thumbColor={prefs.autoConnect ? prefs.accentColor : colors.white}
              />
            </SettingItem>

            <SettingItem
              label="Benachrichtigungen"
              description="Push-Benachrichtigungen erhalten"
            >
              <Switch
                value={prefs.notifications}
                onValueChange={(value) => updatePreferences({ notifications: value })}
                trackColor={{ false: colors.greyLight, true: prefs.accentColor + '40' }}
                thumbColor={prefs.notifications ? prefs.accentColor : colors.white}
              />
            </SettingItem>

            <SettingItem
              label="Geschwindigkeitseinheit"
              description="Anzeigeeinheit für Geschwindigkeit"
            >
              <View style={styles.segmentedControl}>
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    prefs.speedUnit === 'kmh' && { backgroundColor: prefs.accentColor },
                  ]}
                  onPress={() => updatePreferences({ speedUnit: 'kmh' })}
                >
                  <Text style={[
                    styles.segmentText,
                    prefs.speedUnit === 'kmh' && { color: colors.white },
                  ]}>
                    km/h
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    prefs.speedUnit === 'mph' && { backgroundColor: prefs.accentColor },
                  ]}
                  onPress={() => updatePreferences({ speedUnit: 'mph' })}
                >
                  <Text style={[
                    styles.segmentText,
                    prefs.speedUnit === 'mph' && { color: colors.white },
                  ]}>
                    mph
                  </Text>
                </TouchableOpacity>
              </View>
            </SettingItem>

            <SettingItem
              label="Entfernungseinheit"
              description="Anzeigeeinheit für Entfernungen"
            >
              <View style={styles.segmentedControl}>
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    prefs.distanceUnit === 'km' && { backgroundColor: prefs.accentColor },
                  ]}
                  onPress={() => updatePreferences({ distanceUnit: 'km' })}
                >
                  <Text style={[
                    styles.segmentText,
                    prefs.distanceUnit === 'km' && { color: colors.white },
                  ]}>
                    km
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    prefs.distanceUnit === 'miles' && { backgroundColor: prefs.accentColor },
                  ]}
                  onPress={() => updatePreferences({ distanceUnit: 'miles' })}
                >
                  <Text style={[
                    styles.segmentText,
                    prefs.distanceUnit === 'miles' && { color: colors.white },
                  ]}>
                    mi
                  </Text>
                </TouchableOpacity>
              </View>
            </SettingItem>
          </SettingSection>

          {/* Appearance Settings */}
          <SettingSection
            title="Erscheinungsbild"
            icon="palette-outline"
            isExpanded={sections.appearance}
            onToggle={() => toggleSection('appearance')}
          >
            <SettingItem
              label="Design-Thema"
              description="Hell, Dunkel oder System"
            >
              <View style={styles.segmentedControl}>
                {(['light', 'dark', 'auto'] as const).map((theme) => (
                  <TouchableOpacity
                    key={theme}
                    style={[
                      styles.segmentButton,
                      { flex: 1 },
                      prefs.theme === theme && { backgroundColor: prefs.accentColor },
                    ]}
                    onPress={() => updatePreferences({ theme })}
                  >
                    <Text style={[
                      styles.segmentText,
                      { fontSize: 12 },
                      prefs.theme === theme && { color: colors.white },
                    ]}>
                      {theme === 'light' ? 'Hell' : theme === 'dark' ? 'Dunkel' : 'Auto'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </SettingItem>

            <SettingItem
              label="Akzentfarbe"
              description="Wählen Sie Ihre bevorzugte Akzentfarbe"
            >
              <View style={styles.colorPicker}>
                {accentColors.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorButton,
                      { backgroundColor: color },
                      prefs.accentColor === color && styles.selectedColor,
                    ]}
                    onPress={() => updatePreferences({ accentColor: color })}
                  />
                ))}
              </View>
            </SettingItem>
          </SettingSection>

          {/* Privacy & Data */}
          <SettingSection
            title="Datenschutz & Daten"
            icon="shield-checkmark-outline"
            isExpanded={sections.privacy}
            onToggle={() => toggleSection('privacy')}
          >
            <TouchableOpacity style={styles.actionButton} onPress={handleResetSettings}>
              <Icon name="refresh-outline" size={20} color={colors.danger} />
              <Text style={[styles.actionButtonText, { color: colors.danger }]}>
                Einstellungen zurücksetzen
              </Text>
            </TouchableOpacity>

            <View style={styles.infoCard}>
              <Icon name="information-circle-outline" size={24} color={colors.info} />
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Datenschutz</Text>
                <Text style={styles.infoText}>
                  Alle Daten werden lokal auf Ihrem Gerät gespeichert. Es werden keine persönlichen Daten an externe Server übertragen.
                </Text>
              </View>
            </View>
          </SettingSection>

          {/* About */}
          <SettingSection
            title="Über die App"
            icon="information-circle-outline"
            isExpanded={sections.about}
            onToggle={() => toggleSection('about')}
          >
            <View style={styles.aboutCard}>
              <Text style={styles.appName}>Rollersteuerung</Text>
              <Text style={styles.appVersion}>Version 1.0.0</Text>
              <Text style={styles.appDescription}>
                Eine App zur Steuerung von E-Scootern verschiedener Marken über Bluetooth. 
                Unterstützt Bird, Xiaomi, Lime, Tier und weitere.
              </Text>
            </View>

            <View style={styles.infoCard}>
              <Icon name="construct-outline" size={24} color={prefs.accentColor} />
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Unterstützte Marken</Text>
                <Text style={styles.infoText}>
                  Bird, Xiaomi, Lime, Tier (weitere in Arbeit)
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.actionButton}>
              <Icon name="mail-outline" size={20} color={colors.primary} />
              <Text style={styles.actionButtonText}>Support kontaktieren</Text>
            </TouchableOpacity>
          </SettingSection>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: spacing.md,
    ...shadows.small,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginLeft: spacing.sm,
  },
  sectionContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingTextContainer: {
    flex: 1,
    marginRight: spacing.sm,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 13,
    color: colors.textLight,
    lineHeight: 18,
  },
  settingControl: {
    alignItems: 'flex-end',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.greyLight,
    borderRadius: 8,
    padding: 2,
  },
  segmentButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    minWidth: 50,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  colorButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginLeft: 8,
    marginBottom: 4,
    borderWidth: 2,
    borderColor: colors.white,
  },
  selectedColor: {
    borderColor: colors.text,
    borderWidth: 3,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
    marginLeft: spacing.sm,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.sm,
    backgroundColor: colors.light,
    borderRadius: 8,
    marginTop: spacing.sm,
  },
  infoContent: {
    marginLeft: spacing.sm,
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: colors.textLight,
    lineHeight: 18,
  },
  aboutCard: {
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.light,
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  appName: {
    ...typography.h3,
    color: colors.text,
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: spacing.sm,
  },
  appDescription: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 20,
  },
});