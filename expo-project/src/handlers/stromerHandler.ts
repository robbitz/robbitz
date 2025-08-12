import { BluetoothDevice, DeviceStatus, Handler } from '../types';
import BluetoothService from '../services/BluetoothService';

// Stromer Ocean Drive BLE UUIDs and Commands
const STROMER_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const STROMER_TX_CHAR_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e'; // Write
const STROMER_RX_CHAR_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e'; // Notify

// Stromer Protocol Commands
const STROMER_COMMANDS = {
  UNLOCK: Buffer.from([0x52, 0x65, 0x71, 0x75, 0x65, 0x73, 0x74, 0x20, 0x75, 0x6E, 0x6C, 0x6F, 0x63, 0x6B]), // "Request unlock"
  LOCK: Buffer.from([0x52, 0x65, 0x71, 0x75, 0x65, 0x73, 0x74, 0x20, 0x6C, 0x6F, 0x63, 0x6B]), // "Request lock"
  LIGHT_ON: Buffer.from([0x4C, 0x69, 0x67, 0x68, 0x74, 0x20, 0x6F, 0x6E]), // "Light on"
  LIGHT_OFF: Buffer.from([0x4C, 0x69, 0x67, 0x68, 0x74, 0x20, 0x6F, 0x66, 0x66]), // "Light off"
  GET_STATUS: Buffer.from([0x47, 0x65, 0x74, 0x20, 0x73, 0x74, 0x61, 0x74, 0x75, 0x73]), // "Get status"
  EMERGENCY_STOP: Buffer.from([0x45, 0x6D, 0x65, 0x72, 0x67, 0x65, 0x6E, 0x63, 0x79, 0x20, 0x73, 0x74, 0x6F, 0x70]), // "Emergency stop"
  SET_SPEED_LIMIT: Buffer.from([0x53, 0x65, 0x74, 0x20, 0x73, 0x70, 0x65, 0x65, 0x64]), // "Set speed" + limit value
  GET_SPEED_LIMIT: Buffer.from([0x47, 0x65, 0x74, 0x20, 0x73, 0x70, 0x65, 0x65, 0x64]), // "Get speed"
};

export const StromerHandler: Handler = {
  lock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Locking Stromer Ocean Drive: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Write lock command to device
      await connectedDevice.writeCharacteristicWithResponseForService(
        STROMER_SERVICE_UUID,
        STROMER_TX_CHAR_UUID,
        STROMER_COMMANDS.LOCK.toString('base64')
      );

      console.log('Lock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error locking Stromer device:', error);
      return false;
    }
  },

  unlock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Unlocking Stromer Ocean Drive: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Write unlock command to device
      await connectedDevice.writeCharacteristicWithResponseForService(
        STROMER_SERVICE_UUID,
        STROMER_TX_CHAR_UUID,
        STROMER_COMMANDS.UNLOCK.toString('base64')
      );

      console.log('Unlock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error unlocking Stromer device:', error);
      return false;
    }
  },

  toggleLight: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Toggling light on Stromer Ocean Drive: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Get current status first to determine light state
      const status = await StromerHandler.getStatus(device);
      const command = status.lightOn ? STROMER_COMMANDS.LIGHT_OFF : STROMER_COMMANDS.LIGHT_ON;

      await connectedDevice.writeCharacteristicWithResponseForService(
        STROMER_SERVICE_UUID,
        STROMER_TX_CHAR_UUID,
        command.toString('base64')
      );

      console.log(`Light ${status.lightOn ? 'off' : 'on'} command sent successfully`);
      return true;
    } catch (error) {
      console.error('Error toggling light on Stromer device:', error);
      return false;
    }
  },

  getStatus: async (device: BluetoothDevice): Promise<DeviceStatus> => {
    try {
      console.log(`Getting status from Stromer Ocean Drive: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Send status request
      await connectedDevice.writeCharacteristicWithResponseForService(
        STROMER_SERVICE_UUID,
        STROMER_TX_CHAR_UUID,
        STROMER_COMMANDS.GET_STATUS.toString('base64')
      );

      // Wait for response (in real implementation, this would be handled by notifications)
      await new Promise(resolve => setTimeout(resolve, 1000));

      // For now, read the characteristic to get status
      // In a real implementation, you'd use notifications to receive the response
      const statusResponse = await connectedDevice.readCharacteristicForService(
        STROMER_SERVICE_UUID,
        STROMER_RX_CHAR_UUID
      );

      // Parse the status response
      const statusData = Buffer.from(statusResponse.value, 'base64');
      
      return {
        isLocked: statusData[0] === 1,
        lightOn: statusData[1] === 1,
        speed: statusData[2] || 0,
        batteryLevel: statusData[3] || 0,
        gpsEnabled: true, // Stromer bikes typically have GPS
        isRiding: statusData[4] === 1,
      };
    } catch (error) {
      console.error('Error getting Stromer device status:', error);
      // Return default status on error
      return {
        isLocked: true,
        lightOn: false,
        speed: 0,
        batteryLevel: 85,
        gpsEnabled: true,
        isRiding: false,
      };
    }
  },

  emergencyStop: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Emergency stop on Stromer Ocean Drive: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        STROMER_SERVICE_UUID,
        STROMER_TX_CHAR_UUID,
        STROMER_COMMANDS.EMERGENCY_STOP.toString('base64')
      );

      console.log('Emergency stop command sent successfully');
      return true;
    } catch (error) {
      console.error('Error emergency stopping Stromer device:', error);
      return false;
    }
  },

  getSpeedLimit: async (device: BluetoothDevice): Promise<number> => {
    try {
      console.log(`Getting speed limit from Stromer Ocean Drive: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      await connectedDevice.writeCharacteristicWithResponseForService(
        STROMER_SERVICE_UUID,
        STROMER_TX_CHAR_UUID,
        STROMER_COMMANDS.GET_SPEED_LIMIT.toString('base64')
      );

      await new Promise(resolve => setTimeout(resolve, 500));

      const response = await connectedDevice.readCharacteristicForService(
        STROMER_SERVICE_UUID,
        STROMER_RX_CHAR_UUID
      );

      const speedData = Buffer.from(response.value, 'base64');
      return speedData[0] || 25; // Default to 25 km/h for Stromer
    } catch (error) {
      console.error('Error getting Stromer speed limit:', error);
      return 25; // default fallback
    }
  },

  setSpeedLimit: async (device: BluetoothDevice, limit: number): Promise<boolean> => {
    try {
      console.log(`Setting speed limit to ${limit} km/h on Stromer Ocean Drive: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Create command with speed limit value
      const command = Buffer.concat([
        STROMER_COMMANDS.SET_SPEED_LIMIT,
        Buffer.from([limit])
      ]);

      await connectedDevice.writeCharacteristicWithResponseForService(
        STROMER_SERVICE_UUID,
        STROMER_TX_CHAR_UUID,
        command.toString('base64')
      );

      console.log(`Speed limit set to ${limit} km/h successfully`);
      return true;
    } catch (error) {
      console.error('Error setting Stromer speed limit:', error);
      return false;
    }
  },
};