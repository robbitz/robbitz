import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { colors, shadows } from '../styles/commonStyles';
import Icon from './Icon';
import { BluetoothDevice } from '../types';
import { usePreferences } from '../store/preferences';

interface DeviceCardProps {
  device: BluetoothDevice;
  onConnect: (device: BluetoothDevice) => void;
  isConnecting?: boolean;
}

export default function DeviceCard({ device, onConnect, isConnecting = false }: DeviceCardProps) {
  const { prefs } = usePreferences();
  
  const getBrandIcon = (brand?: string) => {
    switch (brand) {
      case 'bird': return 'airplane-outline';
      case 'xiaomi': return 'phone-portrait-outline';
      case 'lime': return 'leaf-outline';
      case 'tier': return 'car-outline';
      default: return 'bluetooth-outline';
    }
  };

  const getSignalStrength = (rssi?: number) => {
    if (!rssi) return 'Unknown';
    if (rssi > -50) return 'Excellent';
    if (rssi > -70) return 'Good';
    if (rssi > -85) return 'Fair';
    return 'Poor';
  };

  return (
    <TouchableOpacity
      style={[styles.card, device.isConnected && styles.connectedCard]}
      onPress={() => !isConnecting && !device.isConnected && onConnect(device)}
      disabled={isConnecting || device.isConnected}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.deviceInfo}>
          <Icon 
            name={getBrandIcon(device.brand)} 
            size={24} 
            color={device.isConnected ? colors.success : prefs.accentColor} 
          />
          <View style={styles.textContainer}>
            <Text style={styles.deviceName}>{device.name}</Text>
            <Text style={styles.deviceDetails}>
              {device.brand && device.brand !== 'unknown' ? device.brand.toUpperCase() : 'Unknown Brand'}
              {device.rssi && ` • Signal: ${getSignalStrength(device.rssi)}`}
            </Text>
          </View>
        </View>
        
        <View style={styles.statusContainer}>
          {device.isConnected ? (
            <View style={[styles.statusBadge, styles.connectedBadge]}>
              <Text style={styles.connectedText}>Verbunden</Text>
            </View>
          ) : isConnecting ? (
            <View style={[styles.statusBadge, styles.connectingBadge]}>
              <Text style={styles.connectingText}>Verbinde...</Text>
            </View>
          ) : (
            <View style={[styles.statusBadge, styles.availableBadge]}>
              <Text style={styles.availableText}>Verfügbar</Text>
            </View>
          )}
        </View>
      </View>
      
      {device.batteryLevel !== undefined && (
        <View style={styles.batteryContainer}>
          <Icon name="battery-outline" size={16} color={colors.textLight} />
          <Text style={styles.batteryText}>{device.batteryLevel}%</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.small,
  },
  connectedCard: {
    borderColor: colors.success,
    backgroundColor: `${colors.success}08`,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  deviceDetails: {
    fontSize: 13,
    color: colors.textLight,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  connectedBadge: {
    backgroundColor: colors.success,
  },
  connectingBadge: {
    backgroundColor: colors.warning,
  },
  availableBadge: {
    backgroundColor: colors.light,
    borderWidth: 1,
    borderColor: colors.border,
  },
  connectedText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
  },
  connectingText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
  },
  availableText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textLight,
  },
  batteryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  batteryText: {
    fontSize: 13,
    color: colors.textLight,
    marginLeft: 4,
  },
});