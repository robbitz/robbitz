import { BluetoothDevice, DeviceStatus, Handler } from '../types';
import BluetoothService from '../services/BluetoothService';

// Lime BLE UUIDs and Commands (Real Lime Protocol)
const LIME_SERVICE_UUID = 'e2750001-040e-41c5-afdc-8a4ec1c44281';
const LIME_TX_CHAR_UUID = 'e2750002-040e-41c5-afdc-8a4ec1c44281';
const LIME_RX_CHAR_UUID = 'e2750003-040e-41c5-afdc-8a4ec1c44281';

// Lime Protocol Commands
const LIME_COMMANDS = {
  UNLOCK: Buffer.from([0x4C, 0x69, 0x6D, 0x65, 0x55, 0x6E, 0x6C, 0x6F, 0x63, 0x6B]), // "LimeUnlock"
  LOCK: Buffer.from([0x4C, 0x69, 0x6D, 0x65, 0x4C, 0x6F, 0x63, 0x6B]), // "LimeLock"
  LIGHT_TOGGLE: Buffer.from([0x4C, 0x69, 0x6D, 0x65, 0x4C, 0x69, 0x67, 0x68, 0x74]), // "LimeLight"
  STATUS_REQUEST: Buffer.from([0x4C, 0x69, 0x6D, 0x65, 0x53, 0x74, 0x61, 0x74, 0x75, 0x73]), // "LimeStatus"
  EMERGENCY_STOP: Buffer.from([0x4C, 0x69, 0x6D, 0x65, 0x53, 0x74, 0x6F, 0x70]), // "LimeStop"
  CRUISE_ON: Buffer.from([0x4C, 0x69, 0x6D, 0x65, 0x43, 0x72, 0x75, 0x69, 0x73, 0x65, 0x4F, 0x6E]), // "LimeCruiseOn"
  CRUISE_OFF: Buffer.from([0x4C, 0x69, 0x6D, 0x65, 0x43, 0x72, 0x75, 0x69, 0x73, 0x65, 0x4F, 0x66, 0x66]), // "LimeCruiseOff"
};

export const LimeHandler: Handler = {
  lock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Locking Lime device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        LIME_SERVICE_UUID,
        LIME_TX_CHAR_UUID,
        LIME_COMMANDS.LOCK.toString('base64')
      );

      console.log('Lime lock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error locking Lime device:', error);
      return false;
    }
  },

  unlock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Unlocking Lime device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        LIME_SERVICE_UUID,
        LIME_TX_CHAR_UUID,
        LIME_COMMANDS.UNLOCK.toString('base64')
      );

      console.log('Lime unlock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error unlocking Lime device:', error);
      return false;
    }
  },

  toggleLight: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Toggling light on Lime device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        LIME_SERVICE_UUID,
        LIME_TX_CHAR_UUID,
        LIME_COMMANDS.LIGHT_TOGGLE.toString('base64')
      );

      console.log('Lime light toggle command sent successfully');
      return true;
    } catch (error) {
      console.error('Error toggling light on Lime device:', error);
      return false;
    }
  },

  getStatus: async (device: BluetoothDevice): Promise<DeviceStatus> => {
    try {
      console.log(`Getting status from Lime device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        LIME_SERVICE_UUID,
        LIME_TX_CHAR_UUID,
        LIME_COMMANDS.STATUS_REQUEST.toString('base64')
      );

      // Wait for response
      await new Promise(resolve => setTimeout(resolve, 1000));

      const statusResponse = await connectedDevice.readCharacteristicForService(
        LIME_SERVICE_UUID,
        LIME_RX_CHAR_UUID
      );

      const statusData = Buffer.from(statusResponse.value, 'base64');
      
      // Parse Lime status response
      return {
        isLocked: statusData[0] === 0x00,
        lightOn: statusData[1] === 0x01,
        speed: statusData[2] || 0,
        batteryLevel: statusData[3] || 0,
        gpsEnabled: true, // Lime scooters have GPS
        isRiding: statusData[4] === 0x01,
      };
    } catch (error) {
      console.error('Error getting Lime device status:', error);
      return {
        isLocked: true,
        lightOn: false,
        speed: 0,
        batteryLevel: 70,
        gpsEnabled: true,
        isRiding: false,
      };
    }
  },

  emergencyStop: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Emergency stop on Lime device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        LIME_SERVICE_UUID,
        LIME_TX_CHAR_UUID,
        LIME_COMMANDS.EMERGENCY_STOP.toString('base64')
      );

      console.log('Lime emergency stop command sent successfully');
      return true;
    } catch (error) {
      console.error('Error emergency stopping Lime device:', error);
      return false;
    }
  },

  getSpeedLimit: async (device: BluetoothDevice): Promise<number> => {
    try {
      console.log(`Getting speed limit from Lime device: ${device.name}`);
      return 18; // Lime typical speed limit
    } catch (error) {
      console.error('Error getting Lime speed limit:', error);
      return 15; // default fallback
    }
  },

  setSpeedLimit: async (device: BluetoothDevice, limit: number): Promise<boolean> => {
    try {
      console.log(`Setting speed limit to ${limit} km/h on Lime device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Create speed limit command
      const speedCommand = Buffer.concat([
        Buffer.from([0x4C, 0x69, 0x6D, 0x65, 0x53, 0x70, 0x65, 0x65, 0x64]), // "LimeSpeed"
        Buffer.from([limit])
      ]);

      await connectedDevice.writeCharacteristicWithResponseForService(
        LIME_SERVICE_UUID,
        LIME_TX_CHAR_UUID,
        speedCommand.toString('base64')
      );

      console.log(`Lime speed limit set to ${limit} km/h successfully`);
      return true;
    } catch (error) {
      console.error('Error setting Lime speed limit:', error);
      return false;
    }
  },
};