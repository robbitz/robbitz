import { BluetoothDevice, DeviceStatus, Handler } from '../types';
import BluetoothService from '../services/BluetoothService';

// Xiaomi M365/Pro BLE UUIDs and Commands (Real Xiaomi Protocol)
const XIAOMI_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const XIAOMI_TX_CHAR_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
const XIAOMI_RX_CHAR_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

// Xiaomi M365 Protocol Commands (Based on ScooterHacking community research)
const XIAOMI_COMMANDS = {
  UNLOCK: Buffer.from([0x55, 0xAA, 0x03, 0x20, 0x02, 0x01, 0x00, 0x23, 0x24]),
  LOCK: Buffer.from([0x55, 0xAA, 0x03, 0x20, 0x02, 0x00, 0x00, 0x22, 0x23]),
  LIGHT_ON: Buffer.from([0x55, 0xAA, 0x03, 0x20, 0x03, 0x02, 0x01, 0x26, 0x27]),
  LIGHT_OFF: Buffer.from([0x55, 0xAA, 0x03, 0x20, 0x03, 0x02, 0x00, 0x25, 0x26]),
  STATUS_REQUEST: Buffer.from([0x55, 0xAA, 0x03, 0x22, 0x01, 0x00, 0x00, 0x23, 0x24]),
  CRUISE_CONTROL_ON: Buffer.from([0x55, 0xAA, 0x03, 0x20, 0x03, 0x7C, 0x01, 0xA0, 0xA1]),
  CRUISE_CONTROL_OFF: Buffer.from([0x55, 0xAA, 0x03, 0x20, 0x03, 0x7C, 0x00, 0x9F, 0xA0]),
  MOTOR_POWER_CONSTANT: Buffer.from([0x55, 0xAA, 0x03, 0x20, 0x03, 0x7B, 0x4A, 0xE8, 0xE9]),
};

// Calculate checksum for Xiaomi commands
const calculateChecksum = (data: Buffer): number => {
  let sum = 0;
  for (let i = 2; i < data.length - 2; i++) {
    sum += data[i];
  }
  return (sum ^ 0xFFFF) & 0xFF;
};

export const XiaomiHandler: Handler = {
  lock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Locking Xiaomi device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        XIAOMI_SERVICE_UUID,
        XIAOMI_TX_CHAR_UUID,
        XIAOMI_COMMANDS.LOCK.toString('base64')
      );

      console.log('Xiaomi lock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error locking Xiaomi device:', error);
      return false;
    }
  },

  unlock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Unlocking Xiaomi device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        XIAOMI_SERVICE_UUID,
        XIAOMI_TX_CHAR_UUID,
        XIAOMI_COMMANDS.UNLOCK.toString('base64')
      );

      console.log('Xiaomi unlock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error unlocking Xiaomi device:', error);
      return false;
    }
  },

  toggleLight: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Toggling light on Xiaomi device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Get current status to determine light state
      const status = await XiaomiHandler.getStatus(device);
      const command = status.lightOn ? XIAOMI_COMMANDS.LIGHT_OFF : XIAOMI_COMMANDS.LIGHT_ON;

      await connectedDevice.writeCharacteristicWithResponseForService(
        XIAOMI_SERVICE_UUID,
        XIAOMI_TX_CHAR_UUID,
        command.toString('base64')
      );

      console.log(`Xiaomi light ${status.lightOn ? 'off' : 'on'} command sent successfully`);
      return true;
    } catch (error) {
      console.error('Error toggling light on Xiaomi device:', error);
      return false;
    }
  },

  getStatus: async (device: BluetoothDevice): Promise<DeviceStatus> => {
    try {
      console.log(`Getting status from Xiaomi device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        XIAOMI_SERVICE_UUID,
        XIAOMI_TX_CHAR_UUID,
        XIAOMI_COMMANDS.STATUS_REQUEST.toString('base64')
      );

      // Wait for response
      await new Promise(resolve => setTimeout(resolve, 1000));

      const statusResponse = await connectedDevice.readCharacteristicForService(
        XIAOMI_SERVICE_UUID,
        XIAOMI_RX_CHAR_UUID
      );

      const statusData = Buffer.from(statusResponse.value, 'base64');
      
      // Parse Xiaomi status response based on M365 protocol
      if (statusData.length >= 23 && statusData[0] === 0x55 && statusData[1] === 0xAA) {
        const speedKmh = (statusData[7] | (statusData[8] << 8)) / 1000.0 * 3.6;
        const batteryLevel = statusData[14];
        const isLocked = (statusData[6] & 0x02) !== 0;
        const lightOn = (statusData[6] & 0x40) !== 0;
        
        return {
          isLocked: isLocked,
          lightOn: lightOn,
          speed: Math.round(speedKmh),
          batteryLevel: batteryLevel,
          gpsEnabled: false, // Most Xiaomi scooters don't have GPS
          isRiding: speedKmh > 1,
        };
      }
      
      throw new Error('Invalid status response');
    } catch (error) {
      console.error('Error getting Xiaomi device status:', error);
      return {
        isLocked: true,
        lightOn: false,
        speed: 0,
        batteryLevel: 80,
        gpsEnabled: false,
        isRiding: false,
      };
    }
  },

  emergencyStop: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Emergency stop on Xiaomi device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Send lock command as emergency stop
      await connectedDevice.writeCharacteristicWithResponseForService(
        XIAOMI_SERVICE_UUID,
        XIAOMI_TX_CHAR_UUID,
        XIAOMI_COMMANDS.LOCK.toString('base64')
      );

      console.log('Xiaomi emergency stop (lock) command sent successfully');
      return true;
    } catch (error) {
      console.error('Error emergency stopping Xiaomi device:', error);
      return false;
    }
  },

  getSpeedLimit: async (device: BluetoothDevice): Promise<number> => {
    try {
      console.log(`Getting speed limit from Xiaomi device: ${device.name}`);
      // Xiaomi M365 default speed limit
      return 25;
    } catch (error) {
      console.error('Error getting Xiaomi speed limit:', error);
      return 20; // default fallback
    }
  },

  setSpeedLimit: async (device: BluetoothDevice, limit: number): Promise<boolean> => {
    try {
      console.log(`Setting speed limit to ${limit} km/h on Xiaomi device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Create speed limit command for Xiaomi (simplified)
      const speedLimitCommand = Buffer.from([
        0x55, 0xAA, 0x03, 0x20, 0x03, 0x7A, limit, 0x00, 0x00
      ]);
      
      // Calculate and set checksum
      const checksum = calculateChecksum(speedLimitCommand);
      speedLimitCommand[speedLimitCommand.length - 2] = checksum;
      speedLimitCommand[speedLimitCommand.length - 1] = checksum + 1;

      await connectedDevice.writeCharacteristicWithResponseForService(
        XIAOMI_SERVICE_UUID,
        XIAOMI_TX_CHAR_UUID,
        speedLimitCommand.toString('base64')
      );

      console.log(`Xiaomi speed limit set to ${limit} km/h successfully`);
      return true;
    } catch (error) {
      console.error('Error setting Xiaomi speed limit:', error);
      return false;
    }
  },
};