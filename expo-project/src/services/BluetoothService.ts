import { BleManager, Device } from 'react-native-ble-plx';
import { BluetoothDevice, Brand } from '../types';
import { BRANDS } from '../../data/brands';

class BluetoothService {
  private manager: BleManager;
  private isScanning: boolean = false;
  private connectedDevice: Device | null = null;

  constructor() {
    this.manager = new BleManager();
  }

  async initialize(): Promise<boolean> {
    try {
      const state = await this.manager.state();
      console.log('Bluetooth state:', state);
      
      if (state !== 'PoweredOn') {
        console.warn('Bluetooth is not powered on');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error initializing Bluetooth:', error);
      return false;
    }
  }

  async requestPermissions(): Promise<boolean> {
    try {
      // Permissions are handled in app.json for Expo
      return true;
    } catch (error) {
      console.error('Error requesting Bluetooth permissions:', error);
      return false;
    }
  }

  async startScan(
    selectedBrand?: Brand,
    onDeviceFound?: (device: BluetoothDevice) => void,
    timeout: number = 10000
  ): Promise<void> {
    try {
      if (this.isScanning) {
        await this.stopScan();
      }

      this.isScanning = true;
      console.log(`Starting scan for ${selectedBrand ? selectedBrand.name : 'all'} devices...`);

      // Stop scanning after timeout
      setTimeout(() => {
        if (this.isScanning) {
          this.stopScan();
        }
      }, timeout);

      this.manager.startDeviceScan(null, null, (error, device) => {
        if (error) {
          console.error('Scan error:', error);
          return;
        }

        if (device && device.name) {
          const bluetoothDevice = this.createBluetoothDevice(device, selectedBrand);
          
          // Filter by brand if specified
          if (selectedBrand && !this.matchesBrand(device, selectedBrand)) {
            return;
          }

          console.log('Found device:', bluetoothDevice);
          onDeviceFound?.(bluetoothDevice);
        }
      });
    } catch (error) {
      console.error('Error starting scan:', error);
      this.isScanning = false;
    }
  }

  async stopScan(): Promise<void> {
    try {
      if (this.isScanning) {
        this.manager.stopDeviceScan();
        this.isScanning = false;
        console.log('Stopped scanning');
      }
    } catch (error) {
      console.error('Error stopping scan:', error);
    }
  }

  async connectToDevice(device: BluetoothDevice): Promise<boolean> {
    try {
      console.log(`Attempting to connect to ${device.name}...`);
      
      const bleDevice = await this.manager.connectToDevice(device.id, {
        requestMTU: 512,
        timeout: 10000,
      });

      if (bleDevice) {
        this.connectedDevice = bleDevice;
        console.log(`Successfully connected to ${device.name}`);
        
        // Discover services
        await bleDevice.discoverAllServicesAndCharacteristics();
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error connecting to device:', error);
      return false;
    }
  }

  async disconnectDevice(): Promise<boolean> {
    try {
      if (this.connectedDevice) {
        await this.connectedDevice.cancelConnection();
        this.connectedDevice = null;
        console.log('Device disconnected');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error disconnecting device:', error);
      return false;
    }
  }

  getConnectedDevice(): Device | null {
    return this.connectedDevice;
  }

  isDeviceConnected(): boolean {
    return this.connectedDevice !== null;
  }

  private createBluetoothDevice(device: Device, selectedBrand?: Brand): BluetoothDevice {
    return {
      id: device.id,
      name: device.name || 'Unknown Device',
      rssi: device.rssi || undefined,
      isConnected: false,
      batteryLevel: undefined,
      brand: selectedBrand?.key || this.detectBrand(device.name || ''),
    };
  }

  private matchesBrand(device: Device, brand: Brand): boolean {
    const deviceName = (device.name || '').toLowerCase();
    const brandKey = brand.key.toLowerCase();
    
    // Simple brand matching based on device name
    switch (brandKey) {
      case 'bird':
        return deviceName.includes('bird') || deviceName.includes('bd-');
      case 'xiaomi':
        return deviceName.includes('xiaomi') || deviceName.includes('mi') || deviceName.includes('m365');
      case 'lime':
        return deviceName.includes('lime') || deviceName.includes('li-');
      case 'tier':
        return deviceName.includes('tier') || deviceName.includes('tr-');
      case 'voi':
        return deviceName.includes('voi') || deviceName.includes('vo-');
      case 'bolt':
        return deviceName.includes('bolt') || deviceName.includes('bt-');
      default:
        return true;
    }
  }

  private detectBrand(deviceName: string): string {
    const name = deviceName.toLowerCase();
    
    if (name.includes('bird') || name.includes('bd-')) return 'bird';
    if (name.includes('xiaomi') || name.includes('mi') || name.includes('m365')) return 'xiaomi';
    if (name.includes('lime') || name.includes('li-')) return 'lime';
    if (name.includes('tier') || name.includes('tr-')) return 'tier';
    if (name.includes('voi') || name.includes('vo-')) return 'voi';
    if (name.includes('bolt') || name.includes('bt-')) return 'bolt';
    
    return 'unknown';
  }

  async destroy(): Promise<void> {
    try {
      await this.stopScan();
      await this.disconnectDevice();
      this.manager.destroy();
    } catch (error) {
      console.error('Error destroying BluetoothService:', error);
    }
  }
}

export default new BluetoothService();