import { BleManager, Device, State, Subscription } from 'react-native-ble-plx';
import { BluetoothDevice, Brand } from '../types';
import { BRANDS } from '../../data/brands';

class BluetoothService {
  private manager: BleManager;
  private isScanning: boolean = false;
  private connectedDevice: Device | null = null;
  private scanSubscription: Subscription | null = null;
  private connectionSubscription: Subscription | null = null;

  constructor() {
    this.manager = new BleManager();
    this.setupStateListener();
  }

  private setupStateListener(): void {
    this.manager.onStateChange((state: State) => {
      console.log('Bluetooth state changed:', state);
      if (state === 'PoweredOff') {
        this.cleanup();
      }
    }, true);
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

  async requestPermissions(): Promise<boolean> => {
    try {
      // For Expo, permissions are handled in app.json
      // This is mainly for native builds
      return true;
    } catch (error) {
      console.error('Error requesting Bluetooth permissions:', error);
      return false;
    }
  }

  async startScan(
    selectedBrand?: Brand,
    onDeviceFound?: (device: BluetoothDevice) => void,
    timeout: number = 15000
  ): Promise<void> {
    try {
      if (this.isScanning) {
        await this.stopScan();
      }

      this.isScanning = true;
      console.log(`Starting BLE scan for ${selectedBrand ? selectedBrand.name : 'all'} devices...`);

      // Set up scan timeout
      const scanTimeout = setTimeout(() => {
        if (this.isScanning) {
          this.stopScan();
        }
      }, timeout);

      // Define service UUIDs to scan for based on brand
      let serviceUUIDs: string[] | null = null;
      if (selectedBrand) {
        serviceUUIDs = this.getServiceUUIDs(selectedBrand);
      }

      this.scanSubscription = this.manager.startDeviceScan(
        serviceUUIDs,
        {
          allowDuplicates: false,
          scanMode: 2, // High performance scan mode
          callbackType: 1, // All matches
        },
        (error, device) => {
          if (error) {
            console.error('BLE scan error:', error);
            clearTimeout(scanTimeout);
            this.isScanning = false;
            return;
          }

          if (device && device.name) {
            const bluetoothDevice = this.createBluetoothDevice(device, selectedBrand);
            
            // Filter by brand if specified
            if (selectedBrand && !this.matchesBrand(device, selectedBrand)) {
              return;
            }

            console.log('Found BLE device:', {
              name: bluetoothDevice.name,
              id: bluetoothDevice.id,
              rssi: bluetoothDevice.rssi,
              brand: bluetoothDevice.brand
            });
            
            onDeviceFound?.(bluetoothDevice);
          }
        }
      );
    } catch (error) {
      console.error('Error starting BLE scan:', error);
      this.isScanning = false;
    }
  }

  async stopScan(): Promise<void> {
    try {
      if (this.isScanning && this.scanSubscription) {
        this.scanSubscription.remove();
        this.scanSubscription = null;
        this.isScanning = false;
        console.log('BLE scan stopped');
      }
    } catch (error) {
      console.error('Error stopping BLE scan:', error);
    }
  }

  async connectToDevice(device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Attempting to connect to BLE device: ${device.name} (${device.id})`);
      
      // First stop scanning
      await this.stopScan();
      
      // Disconnect any existing connection
      if (this.connectedDevice) {
        await this.disconnectDevice();
      }

      const bleDevice = await this.manager.connectToDevice(device.id, {
        requestMTU: 512,
        timeout: 15000,
        refreshGatt: 'OnConnected',
      });

      if (bleDevice) {
        this.connectedDevice = bleDevice;
        console.log(`Successfully connected to BLE device: ${device.name}`);
        
        // Set up connection state monitoring
        this.setupConnectionMonitoring(bleDevice);
        
        // Discover services and characteristics
        console.log('Discovering services and characteristics...');
        await bleDevice.discoverAllServicesAndCharacteristics();
        
        // Log discovered services for debugging
        const services = await bleDevice.services();
        console.log('Discovered services:', services.map(s => s.uuid));
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error connecting to BLE device:', error);
      this.connectedDevice = null;
      return false;
    }
  }

  private setupConnectionMonitoring(device: Device): void {
    this.connectionSubscription = device.onDisconnected((error, disconnectedDevice) => {
      console.log('Device disconnected:', disconnectedDevice?.name || 'Unknown', error?.message || 'No error');
      this.connectedDevice = null;
      if (this.connectionSubscription) {
        this.connectionSubscription.remove();
        this.connectionSubscription = null;
      }
    });
  }

  async disconnectDevice(): Promise<boolean> => {
    try {
      if (this.connectedDevice) {
        const deviceName = this.connectedDevice.name || 'Unknown';
        await this.connectedDevice.cancelConnection();
        console.log(`BLE device disconnected: ${deviceName}`);
        this.connectedDevice = null;
        
        if (this.connectionSubscription) {
          this.connectionSubscription.remove();
          this.connectionSubscription = null;
        }
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error disconnecting BLE device:', error);
      this.connectedDevice = null;
      return false;
    }
  }

  getConnectedDevice(): Device | null {
    return this.connectedDevice;
  }

  isDeviceConnected(): boolean {
    return this.connectedDevice !== null;
  }

  private getServiceUUIDs(brand: Brand): string[] {
    // Return known service UUIDs for each brand to improve scan efficiency
    switch (brand.key) {
      case 'stromer':
        return ['6e400001-b5a3-f393-e0a9-e50e24dcca9e'];
      case 'bird':
        return ['6e400001-b5a3-f393-e0a9-e50e24dcca9e'];
      case 'xiaomi':
        return ['6e400001-b5a3-f393-e0a9-e50e24dcca9e'];
      case 'lime':
        return ['e2750001-040e-41c5-afdc-8a4ec1c44281'];
      case 'tier':
        return ['12345678-1234-1234-1234-123456789abc'];
      default:
        return [];
    }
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
    
    // Enhanced brand matching with common device name patterns
    switch (brandKey) {
      case 'stromer':
        return deviceName.includes('stromer') || 
               deviceName.includes('st1') || 
               deviceName.includes('st2') || 
               deviceName.includes('st3') ||
               deviceName.includes('st5');
      case 'bird':
        return deviceName.includes('bird') || 
               deviceName.includes('bd-') ||
               deviceName.includes('bird_') ||
               deviceName.startsWith('b-');
      case 'xiaomi':
        return deviceName.includes('xiaomi') || 
               deviceName.includes('mi') || 
               deviceName.includes('m365') ||
               deviceName.includes('mijia') ||
               deviceName.includes('scooter');
      case 'lime':
        return deviceName.includes('lime') || 
               deviceName.includes('li-') ||
               deviceName.includes('lime_') ||
               deviceName.startsWith('l-');
      case 'tier':
        return deviceName.includes('tier') || 
               deviceName.includes('tr-') ||
               deviceName.includes('tier_') ||
               deviceName.startsWith('t-');
      case 'voi':
        return deviceName.includes('voi') || 
               deviceName.includes('vo-') ||
               deviceName.includes('voi_');
      case 'bolt':
        return deviceName.includes('bolt') || 
               deviceName.includes('bt-') ||
               deviceName.includes('bolt_');
      default:
        return true;
    }
  }

  private detectBrand(deviceName: string): string {
    const name = deviceName.toLowerCase();
    
    if (name.includes('stromer') || name.includes('st1') || name.includes('st2') || name.includes('st3') || name.includes('st5')) return 'stromer';
    if (name.includes('bird') || name.includes('bd-') || name.includes('bird_') || name.startsWith('b-')) return 'bird';
    if (name.includes('xiaomi') || name.includes('mi') || name.includes('m365') || name.includes('mijia')) return 'xiaomi';
    if (name.includes('lime') || name.includes('li-') || name.includes('lime_') || name.startsWith('l-')) return 'lime';
    if (name.includes('tier') || name.includes('tr-') || name.includes('tier_') || name.startsWith('t-')) return 'tier';
    if (name.includes('voi') || name.includes('vo-') || name.includes('voi_')) return 'voi';
    if (name.includes('bolt') || name.includes('bt-') || name.includes('bolt_')) return 'bolt';
    
    return 'unknown';
  }

  private cleanup(): void {
    this.stopScan();
    this.disconnectDevice();
    if (this.connectionSubscription) {
      this.connectionSubscription.remove();
      this.connectionSubscription = null;
    }
  }

  async destroy(): Promise<void> {
    try {
      this.cleanup();
      this.manager.destroy();
      console.log('BluetoothService destroyed');
    } catch (error) {
      console.error('Error destroying BluetoothService:', error);
    }
  }

  // Utility method to check if device supports specific service
  async checkServiceSupport(serviceUUID: string): Promise<boolean> {
    try {
      if (!this.connectedDevice) return false;
      
      const services = await this.connectedDevice.services();
      return services.some(service => service.uuid.toLowerCase() === serviceUUID.toLowerCase());
    } catch (error) {
      console.error('Error checking service support:', error);
      return false;
    }
  }

  // Utility method to read device information
  async getDeviceInfo(): Promise<{ manufacturer?: string; model?: string; firmwareVersion?: string }> {
    try {
      if (!this.connectedDevice) return {};

      const deviceInfoServiceUUID = '180a'; // Device Information Service
      const manufacturerCharUUID = '2a29';
      const modelCharUUID = '2a24';
      const firmwareCharUUID = '2a26';

      const info: { manufacturer?: string; model?: string; firmwareVersion?: string } = {};

      try {
        const manufacturerChar = await this.connectedDevice.readCharacteristicForService(deviceInfoServiceUUID, manufacturerCharUUID);
        info.manufacturer = Buffer.from(manufacturerChar.value || '', 'base64').toString('utf8');
      } catch (e) {
        console.log('Manufacturer name not available');
      }

      try {
        const modelChar = await this.connectedDevice.readCharacteristicForService(deviceInfoServiceUUID, modelCharUUID);
        info.model = Buffer.from(modelChar.value || '', 'base64').toString('utf8');
      } catch (e) {
        console.log('Model name not available');
      }

      try {
        const firmwareChar = await this.connectedDevice.readCharacteristicForService(deviceInfoServiceUUID, firmwareCharUUID);
        info.firmwareVersion = Buffer.from(firmwareChar.value || '', 'base64').toString('utf8');
      } catch (e) {
        console.log('Firmware version not available');
      }

      return info;
    } catch (error) {
      console.error('Error getting device info:', error);
      return {};
    }
  }
}

export default new BluetoothService();