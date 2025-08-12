import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, commonStyles, spacing, typography } from '../styles/commonStyles';
import BrandCard from '../components/BrandCard';
import Icon from '../components/Icon';
import { BRANDS } from '../../data/brands';
import { Brand } from '../types';
import { usePreferences } from '../store/preferences';
import BluetoothService from '../services/BluetoothService';

type HomeScreenProps = {
  navigation: StackNavigationProp<any>;
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { prefs } = usePreferences();
  const [bluetoothReady, setBluetoothReady] = useState(false);

  useEffect(() => {
    initializeBluetooth();
  }, []);

  const initializeBluetooth = async () => {
    try {
      const initialized = await BluetoothService.initialize();
      if (initialized) {
        const hasPermissions = await BluetoothService.requestPermissions();
        setBluetoothReady(hasPermissions);
      } else {
        Alert.alert(
          'Bluetooth nicht verfügbar',
          'Bitte aktivieren Sie Bluetooth, um Roller zu verbinden.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error initializing Bluetooth:', error);
      Alert.alert(
        'Bluetooth-Fehler',
        'Es gab ein Problem beim Initialisieren von Bluetooth.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleBrandSelect = (brand: Brand) => {
    if (!bluetoothReady) {
      Alert.alert(
        'Bluetooth nicht bereit',
        'Bitte stellen Sie sicher, dass Bluetooth aktiviert ist.',
        [{ text: 'OK' }]
      );
      return;
    }

    if (!brand.handler) {
      Alert.alert(
        'Nicht unterstützt',
        `${brand.name} wird derzeit noch nicht unterstützt. Coming soon!`,
        [{ text: 'OK' }]
      );
      return;
    }

    navigation.navigate('DeviceScan', { selectedBrand: brand });
  };

  const availableBrands = BRANDS.filter(brand => brand.handler !== null);
  const comingSoonBrands = BRANDS.filter(brand => brand.handler === null);

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={commonStyles.padding}>
          <View style={styles.header}>
            <Text style={styles.title}>Rollersteuerung</Text>
            <Text style={styles.subtitle}>
              Wählen Sie Ihre Roller-Marke aus, um zu beginnen
            </Text>
          </View>

          <View style={styles.bluetoothStatus}>
            <Icon 
              name="bluetooth-outline" 
              size={20} 
              color={bluetoothReady ? colors.success : colors.danger} 
            />
            <Text style={[styles.statusText, { 
              color: bluetoothReady ? colors.success : colors.danger 
            }]}>
              Bluetooth {bluetoothReady ? 'bereit' : 'nicht verfügbar'}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Verfügbare Marken</Text>
            {availableBrands.map((brand) => (
              <BrandCard
                key={brand.key}
                brand={brand}
                onPress={handleBrandSelect}
              />
            ))}
          </View>

          {comingSoonBrands.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Bald verfügbar</Text>
              {comingSoonBrands.map((brand) => (
                <TouchableOpacity
                  key={brand.key}
                  style={[styles.comingSoonCard]}
                  onPress={() => handleBrandSelect(brand)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconContainer, { backgroundColor: `${colors.greyDark}15` }]}>
                    <Icon name={brand.icon} size={32} color={colors.greyDark} />
                  </View>
                  <Text style={styles.comingSoonName}>{brand.name}</Text>
                  <Text style={styles.comingSoonText}>Coming Soon</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>Wie funktioniert's?</Text>
            <View style={styles.stepContainer}>
              <View style={styles.step}>
                <View style={[styles.stepNumber, { backgroundColor: prefs.accentColor }]}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <Text style={styles.stepText}>Marke auswählen</Text>
              </View>
              <View style={styles.step}>
                <View style={[styles.stepNumber, { backgroundColor: prefs.accentColor }]}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <Text style={styles.stepText}>Roller scannen</Text>
              </View>
              <View style={styles.step}>
                <View style={[styles.stepNumber, { backgroundColor: prefs.accentColor }]}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <Text style={styles.stepText}>Verbinden & steuern</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
  bluetoothStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    padding: spacing.sm,
    backgroundColor: colors.light,
    borderRadius: 8,
  },
  statusText: {
    marginLeft: spacing.xs,
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  comingSoonCard: {
    backgroundColor: colors.greyLight,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.grey,
    opacity: 0.7,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  comingSoonName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.greyDark,
    marginBottom: 4,
  },
  comingSoonText: {
    fontSize: 14,
    color: colors.greyDark,
    fontStyle: 'italic',
  },
  infoSection: {
    backgroundColor: colors.light,
    padding: spacing.lg,
    borderRadius: 16,
    marginBottom: spacing.xl,
  },
  infoTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  stepContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  step: {
    alignItems: 'center',
    flex: 1,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  stepNumberText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepText: {
    fontSize: 13,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 18,
  },
});