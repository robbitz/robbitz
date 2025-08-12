import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, commonStyles, spacing, typography, shadows } from '../styles/commonStyles';
import Icon from '../components/Icon';
import { Brand, BluetoothDevice, DeviceStatus } from '../types';
import { usePreferences } from '../store/preferences';
import BluetoothService from '../services/BluetoothService';

type ControlScreenProps = {
  navigation: StackNavigationProp<any>;
  route: RouteProp<{ params: { connectedDevice: BluetoothDevice; selectedBrand: Brand } }, 'params'>;
};

export default function ControlScreen({ navigation, route }: ControlScreenProps) {
  const { connectedDevice, selectedBrand } = route.params;
  const { prefs } = usePreferences();
  
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    navigation.setOptions({
      title: connectedDevice.name,
      headerRight: () => (
        <TouchableOpacity onPress={handleDisconnect} style={styles.headerButton}>
          <Icon name="power-outline" size={24} color={colors.danger} />
        </TouchableOpacity>
      ),
    });

    loadDeviceStatus();

    // Update status every 5 seconds
    const interval = setInterval(loadDeviceStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadDeviceStatus = async () => {
    if (!selectedBrand.handler) return;
    
    setLoading(true);
    try {
      const status = await selectedBrand.handler.getStatus(connectedDevice);
      setDeviceStatus(status);
    } catch (error) {
      console.error('Error loading device status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    Alert.alert(
      'Verbindung trennen',
      'Möchten Sie die Verbindung zum Roller trennen?',
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Trennen',
          style: 'destructive',
          onPress: async () => {
            await BluetoothService.disconnectDevice();
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleAction = async (action: string, handler: () => Promise<boolean>) => {
    setActionLoading(action);
    try {
      const success = await handler();
      if (success) {
        // Reload status after successful action
        setTimeout(loadDeviceStatus, 500);
      } else {
        Alert.alert(
          'Aktion fehlgeschlagen',
          `Die ${action}-Aktion konnte nicht ausgeführt werden.`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error(`Error executing ${action}:`, error);
      Alert.alert(
        'Fehler',
        `Es gab ein Problem beim Ausführen der ${action}-Aktion.`,
        [{ text: 'OK' }]
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleLock = () => {
    if (!selectedBrand.handler) return;
    handleAction('Sperren', () => selectedBrand.handler.lock(connectedDevice));
  };

  const handleUnlock = () => {
    if (!selectedBrand.handler) return;
    handleAction('Entsperren', () => selectedBrand.handler.unlock(connectedDevice));
  };

  const handleToggleLight = () => {
    if (!selectedBrand.handler) return;
    handleAction('Licht', () => selectedBrand.handler.toggleLight(connectedDevice));
  };

  const handleEmergencyStop = () => {
    Alert.alert(
      'Not-Stopp',
      'Möchten Sie den Roller sofort stoppen?',
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Stoppen',
          style: 'destructive',
          onPress: () => {
            if (selectedBrand.handler) {
              handleAction('Not-Stopp', () => selectedBrand.handler.emergencyStop(connectedDevice));
            }
          },
        },
      ]
    );
  };

  if (!selectedBrand.handler) {
    return (
      <View style={[commonStyles.container, commonStyles.centerContent]}>
        <Text style={styles.errorText}>Handler für {selectedBrand.name} nicht verfügbar</Text>
      </View>
    );
  }

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Device Header */}
        <LinearGradient
          colors={[prefs.accentColor + '20', prefs.accentColor + '05']}
          style={styles.deviceHeader}
        >
          <View style={styles.deviceInfo}>
            <Icon name={selectedBrand.icon} size={48} color={prefs.accentColor} />
            <View style={styles.deviceDetails}>
              <Text style={styles.deviceName}>{connectedDevice.name}</Text>
              <Text style={styles.deviceBrand}>{selectedBrand.name}</Text>
              <View style={styles.connectionStatus}>
                <View style={styles.connectedIndicator} />
                <Text style={styles.connectedText}>Verbunden</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Status Cards */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={prefs.accentColor} />
            <Text style={styles.loadingText}>Status wird geladen...</Text>
          </View>
        ) : deviceStatus ? (
          <View style={styles.statusContainer}>
            <View style={styles.statusRow}>
              <View style={styles.statusCard}>
                <Icon 
                  name={deviceStatus.isLocked ? 'lock-closed-outline' : 'lock-open-outline'} 
                  size={24} 
                  color={deviceStatus.isLocked ? colors.danger : colors.success} 
                />
                <Text style={styles.statusLabel}>Status</Text>
                <Text style={styles.statusValue}>
                  {deviceStatus.isLocked ? 'Gesperrt' : 'Entsperrt'}
                </Text>
              </View>
              
              <View style={styles.statusCard}>
                <Icon name="battery-outline" size={24} color={colors.primary} />
                <Text style={styles.statusLabel}>Akku</Text>
                <Text style={styles.statusValue}>{deviceStatus.batteryLevel}%</Text>
              </View>
            </View>

            <View style={styles.statusRow}>
              <View style={styles.statusCard}>
                <Icon name="speedometer-outline" size={24} color={colors.info} />
                <Text style={styles.statusLabel}>Geschwindigkeit</Text>
                <Text style={styles.statusValue}>{deviceStatus.speed} km/h</Text>
              </View>
              
              <View style={styles.statusCard}>
                <Icon 
                  name={deviceStatus.lightOn ? 'bulb' : 'bulb-outline'} 
                  size={24} 
                  color={deviceStatus.lightOn ? colors.warning : colors.greyDark} 
                />
                <Text style={styles.statusLabel}>Licht</Text>
                <Text style={styles.statusValue}>
                  {deviceStatus.lightOn ? 'An' : 'Aus'}
                </Text>
              </View>
            </View>

            {deviceStatus.gpsEnabled && (
              <View style={styles.statusRow}>
                <View style={[styles.statusCard, { flex: 1 }]}>
                  <Icon name="location-outline" size={24} color={colors.success} />
                  <Text style={styles.statusLabel}>GPS</Text>
                  <Text style={styles.statusValue}>Aktiv</Text>
                </View>
              </View>
            )}
          </View>
        ) : null}

        {/* Control Buttons */}
        <View style={styles.controlsContainer}>
          <Text style={styles.sectionTitle}>Steuerung</Text>
          
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[
                styles.controlButton,
                { backgroundColor: deviceStatus?.isLocked ? colors.success : colors.danger },
                actionLoading === 'Sperren' && styles.buttonLoading,
              ]}
              onPress={deviceStatus?.isLocked ? handleUnlock : handleLock}
              disabled={actionLoading !== null}
              activeOpacity={0.8}
            >
              {actionLoading === 'Sperren' || actionLoading === 'Entsperren' ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Icon 
                  name={deviceStatus?.isLocked ? 'lock-open-outline' : 'lock-closed-outline'} 
                  size={24} 
                  color={colors.white} 
                />
              )}
              <Text style={styles.controlButtonText}>
                {deviceStatus?.isLocked ? 'Entsperren' : 'Sperren'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.controlButton,
                { backgroundColor: colors.warning },
                actionLoading === 'Licht' && styles.buttonLoading,
              ]}
              onPress={handleToggleLight}
              disabled={actionLoading !== null}
              activeOpacity={0.8}
            >
              {actionLoading === 'Licht' ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Icon name="bulb-outline" size={24} color={colors.white} />
              )}
              <Text style={styles.controlButtonText}>Licht</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.emergencyButton,
              actionLoading === 'Not-Stopp' && styles.buttonLoading,
            ]}
            onPress={handleEmergencyStop}
            disabled={actionLoading !== null}
            activeOpacity={0.8}
          >
            {actionLoading === 'Not-Stopp' ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Icon name="stop-circle-outline" size={28} color={colors.white} />
            )}
            <Text style={styles.emergencyButtonText}>NOT-STOPP</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  deviceHeader: {
    padding: spacing.lg,
    margin: spacing.md,
    borderRadius: 16,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deviceDetails: {
    marginLeft: spacing.md,
    flex: 1,
  },
  deviceName: {
    ...typography.h3,
    color: colors.text,
    marginBottom: 4,
  },
  deviceBrand: {
    fontSize: 16,
    color: colors.textLight,
    marginBottom: 8,
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectedIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginRight: 6,
  },
  connectedText: {
    fontSize: 14,
    color: colors.success,
    fontWeight: '500',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.sm,
    color: colors.textLight,
  },
  statusContainer: {
    padding: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  statusCard: {
    flex: 1,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
    ...shadows.small,
  },
  statusLabel: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: spacing.xs,
    marginBottom: 2,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  controlsContainer: {
    padding: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  controlButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
    ...shadows.small,
  },
  controlButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  emergencyButton: {
    backgroundColor: colors.danger,
    padding: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    ...shadows.medium,
  },
  emergencyButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: spacing.xs,
  },
  buttonLoading: {
    opacity: 0.7,
  },
  headerButton: {
    padding: spacing.xs,
  },
  errorText: {
    ...typography.body,
    color: colors.danger,
    textAlign: 'center',
  },
});