import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { colors, commonStyles, spacing, typography } from '../styles/commonStyles';
import DeviceCard from '../components/DeviceCard';
import Icon from '../components/Icon';
import { Brand, BluetoothDevice } from '../types';
import { usePreferences } from '../store/preferences';
import BluetoothService from '../services/BluetoothService';

type DeviceScanScreenProps = {
  navigation: StackNavigationProp<any>;
  route: RouteProp<{ params: { selectedBrand: Brand } }, 'params'>;
};

export default function DeviceScanScreen({ navigation, route }: DeviceScanScreenProps) {
  const { selectedBrand } = route.params;
  const { prefs } = usePreferences();
  
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [connectingDeviceId, setConnectingDeviceId] = useState<string | null>(null);

  useEffect(() => {
    navigation.setOptions({
      title: `${selectedBrand.name} Geräte`,
      headerRight: () => (
        <TouchableOpacity onPress={startScan} style={styles.headerButton}>
          <Icon 
            name={isScanning ? 'close-circle-outline' : 'refresh-outline'} 
            size={24} 
            color={prefs.accentColor} 
          />
        </TouchableOpacity>
      ),
    });
  }, [isScanning, selectedBrand, prefs.accentColor]);

  useEffect(() => {
    startScan();
    
    return () => {
      BluetoothService.stopScan();
    };
  }, []);

  const startScan = async () => {
    if (isScanning) {
      await BluetoothService.stopScan();
      setIsScanning(false);
      return;
    }

    setDevices([]);
    setIsScanning(true);

    try {
      await BluetoothService.startScan(
        selectedBrand,
        (device) => {
          setDevices(prevDevices => {
            // Check if device already exists
            const existingIndex = prevDevices.findIndex(d => d.id === device.id);
            if (existingIndex >= 0) {
              // Update existing device
              const updated = [...prevDevices];
              updated[existingIndex] = { ...updated[existingIndex], ...device };
              return updated;
            } else {
              // Add new device
              return [...prevDevices, device];
            }
          });
        },
        15000 // 15 second scan
      );

      // Stop scanning after timeout
      setTimeout(() => {
        setIsScanning(false);
      }, 15000);
    } catch (error) {
      console.error('Scan error:', error);
      setIsScanning(false);
      Alert.alert(
        'Scan-Fehler',
        'Es gab ein Problem beim Scannen nach Geräten.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleConnect = async (device: BluetoothDevice) => {
    setConnectingDeviceId(device.id);

    try {
      const connected = await BluetoothService.connectToDevice(device);
      
      if (connected) {
        // Update device state
        setDevices(prevDevices =>
          prevDevices.map(d =>
            d.id === device.id ? { ...d, isConnected: true } : d
          )
        );

        Alert.alert(
          'Verbunden!',
          `Erfolgreich mit ${device.name} verbunden.`,
          [
            {
              text: 'Steuern',
              onPress: () => navigation.navigate('Control', { 
                connectedDevice: { ...device, isConnected: true },
                selectedBrand 
              }),
            },
          ]
        );
      } else {
        Alert.alert(
          'Verbindung fehlgeschlagen',
          `Konnte nicht mit ${device.name} verbinden. Bitte versuchen Sie es erneut.`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Connection error:', error);
      Alert.alert(
        'Verbindungsfehler',
        'Es gab ein Problem beim Verbinden mit dem Gerät.',
        [{ text: 'OK' }]
      );
    } finally {
      setConnectingDeviceId(null);
    }
  };

  const renderDevice = ({ item }: { item: BluetoothDevice }) => (
    <DeviceCard
      device={item}
      onConnect={handleConnect}
      isConnecting={connectingDeviceId === item.id}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="bluetooth-outline" size={64} color={colors.greyDark} />
      <Text style={styles.emptyTitle}>
        {isScanning ? 'Scanning...' : 'Keine Geräte gefunden'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {isScanning 
          ? `Suche nach ${selectedBrand.name} Rollern in der Nähe...`
          : 'Stellen Sie sicher, dass Ihr Roller eingeschaltet ist und tippen Sie auf Aktualisieren.'
        }
      </Text>
      {isScanning && (
        <ActivityIndicator 
          size="large" 
          color={prefs.accentColor} 
          style={styles.loadingIndicator} 
        />
      )}
    </View>
  );

  return (
    <View style={commonStyles.container}>
      <View style={styles.header}>
        <View style={styles.brandInfo}>
          <Icon name={selectedBrand.icon} size={32} color={prefs.accentColor} />
          <View style={styles.brandText}>
            <Text style={styles.brandName}>{selectedBrand.name}</Text>
            <Text style={styles.brandSubtitle}>
              {devices.length} Gerät{devices.length !== 1 ? 'e' : ''} gefunden
            </Text>
          </View>
        </View>
        
        <TouchableOpacity
          style={[styles.scanButton, isScanning && styles.scanningButton]}
          onPress={startScan}
          activeOpacity={0.7}
        >
          {isScanning ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Icon name="refresh-outline" size={20} color={colors.white} />
          )}
          <Text style={styles.scanButtonText}>
            {isScanning ? 'Stoppen' : 'Scannen'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={devices}
        renderItem={renderDevice}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.deviceList}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.light,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brandInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  brandText: {
    marginLeft: spacing.sm,
  },
  brandName: {
    ...typography.h4,
    color: colors.text,
  },
  brandSubtitle: {
    fontSize: 14,
    color: colors.textLight,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  scanningButton: {
    backgroundColor: colors.danger,
  },
  scanButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  deviceList: {
    padding: spacing.md,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
  loadingIndicator: {
    marginTop: spacing.lg,
  },
  headerButton: {
    padding: spacing.xs,
  },
});