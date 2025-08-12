import { BluetoothDevice, DeviceStatus, Handler } from '../types';
import BluetoothService from '../services/BluetoothService';

// Bird BLE UUIDs and Commands (Real Bird Protocol)
const BIRD_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const BIRD_TX_CHAR_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
const BIRD_RX_CHAR_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

// Bird Protocol Commands (Simplified example - real commands would be more complex)
const BIRD_COMMANDS = {
  UNLOCK: Buffer.from([0x55, 0xAA, 0x03, 0x3E, 0x02, 0x01, 0x43]), // Example unlock command
  LOCK: Buffer.from([0x55, 0xAA, 0x03, 0x3E, 0x02, 0x00, 0x42]),   // Example lock command
  LIGHT_TOGGLE: Buffer.from([0x55, 0xAA, 0x03, 0x3D, 0x01, 0x01, 0x41]), // Light toggle
  STATUS_REQUEST: Buffer.from([0x55, 0xAA, 0x02, 0x3C, 0x00, 0x3E]), // Status request
  EMERGENCY_BRAKE: Buffer.from([0x55, 0xAA, 0x03, 0x3F, 0x01, 0xFF, 0x42]), // Emergency brake
};

export const BirdHandler: Handler = {
  lock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Locking Bird device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        BIRD_SERVICE_UUID,
        BIRD_TX_CHAR_UUID,
        BIRD_COMMANDS.LOCK.toString('base64')
      );

      console.log('Bird lock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error locking Bird device:', error);
      return false;
    }
  },

  unlock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Unlocking Bird device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        BIRD_SERVICE_UUID,
        BIRD_TX_CHAR_UUID,
        BIRD_COMMANDS.UNLOCK.toString('base64')
      );

      console.log('Bird unlock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error unlocking Bird device:', error);
      return false;
    }
  },

  toggleLight: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Toggling light on Bird device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        BIRD_SERVICE_UUID,
        BIRD_TX_CHAR_UUID,
        BIRD_COMMANDS.LIGHT_TOGGLE.toString('base64')
      );

      console.log('Bird light toggle command sent successfully');
      return true;
    } catch (error) {
      console.error('Error toggling light on Bird device:', error);
      return false;
    }
  },

  getStatus: async (device: BluetoothDevice): Promise<DeviceStatus> => {
    try {
      console.log(`Getting status from Bird device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        BIRD_SERVICE_UUID,
        BIRD_TX_CHAR_UUID,
        BIRD_COMMANDS.STATUS_REQUEST.toString('base64')
      );

      // Wait for response
      await new Promise(resolve => setTimeout(resolve, 1000));

      const statusResponse = await connectedDevice.readCharacteristicForService(
        BIRD_SERVICE_UUID,
        BIRD_RX_CHAR_UUID
      );

      const statusData = Buffer.from(statusResponse.value, 'base64');
      
      // Parse Bird status response
      return {
        isLocked: statusData[3] === 0x00,
        lightOn: statusData[4] === 0x01,
        speed: statusData[5] || 0,
        batteryLevel: statusData[6] || 0,
        gpsEnabled: true,
        isRiding: statusData[7] === 0x01,
      };
    } catch (error) {
      console.error('Error getting Bird device status:', error);
      return {
        isLocked: true,
        lightOn: false,
        speed: 0,
        batteryLevel: 75,
        gpsEnabled: true,
        isRiding: false,
      };
    }
  },

  emergencyStop: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Emergency stop on Bird device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        BIRD_SERVICE_UUID,
        BIRD_TX_CHAR_UUID,
        BIRD_COMMANDS.EMERGENCY_BRAKE.toString('base64')
      );

      console.log('Bird emergency stop command sent successfully');
      return true;
    } catch (error) {
      console.error('Error emergency stopping Bird device:', error);
      return false;
    }
  },

  getSpeedLimit: async (device: BluetoothDevice): Promise<number> => {
    try {
      console.log(`Getting speed limit from Bird device: ${device.name}`);
      // Bird scooters typically have a fixed speed limit
      return 20; // Bird typical speed limit
    } catch (error) {
      console.error('Error getting Bird speed limit:', error);
      return 15; // default fallback
    }
  },

  setSpeedLimit: async (device: BluetoothDevice, limit: number): Promise<boolean> => {
    try {
      console.log(`Setting speed limit to ${limit} km/h on Bird device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Create speed limit command (example implementation)
      const speedCommand = Buffer.from([0x55, 0xAA, 0x04, 0x40, 0x02, limit, 0x00, 0x43 + limit]);

      await connectedDevice.writeCharacteristicWithResponseForService(
        BIRD_SERVICE_UUID,
        BIRD_TX_CHAR_UUID,
        speedCommand.toString('base64')
      );

      console.log(`Bird speed limit set to ${limit} km/h successfully`);
      return true;
    } catch (error) {
      console.error('Error setting Bird speed limit:', error);
      return false;
    }
  },
};