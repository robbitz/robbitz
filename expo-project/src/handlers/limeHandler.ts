import { BluetoothDevice, DeviceStatus, Handler } from '../types';

export const LimeHandler: Handler = {
  lock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Locking Lime device: ${device.name}`);
      // Simulate Lime-specific BLE lock command
      await new Promise(resolve => setTimeout(resolve, 900));
      return true;
    } catch (error) {
      console.error('Error locking Lime device:', error);
      return false;
    }
  },

  unlock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Unlocking Lime device: ${device.name}`);
      // Simulate Lime-specific BLE unlock command
      await new Promise(resolve => setTimeout(resolve, 900));
      return true;
    } catch (error) {
      console.error('Error unlocking Lime device:', error);
      return false;
    }
  },

  toggleLight: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Toggling light on Lime device: ${device.name}`);
      // Simulate Lime-specific BLE light toggle command
      await new Promise(resolve => setTimeout(resolve, 300));
      return true;
    } catch (error) {
      console.error('Error toggling light on Lime device:', error);
      return false;
    }
  },

  getStatus: async (device: BluetoothDevice): Promise<DeviceStatus> => {
    try {
      console.log(`Getting status from Lime device: ${device.name}`);
      // Simulate Lime-specific BLE status request
      await new Promise(resolve => setTimeout(resolve, 400));
      
      return {
        isLocked: Math.random() > 0.3,
        lightOn: Math.random() > 0.4,
        speed: Math.floor(Math.random() * 20),
        batteryLevel: Math.floor(Math.random() * 100),
        gpsEnabled: true,
        isRiding: Math.random() > 0.6,
      };
    } catch (error) {
      console.error('Error getting Lime device status:', error);
      throw error;
    }
  },

  emergencyStop: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Emergency stop on Lime device: ${device.name}`);
      // Simulate Lime-specific BLE emergency stop command
      await new Promise(resolve => setTimeout(resolve, 250));
      return true;
    } catch (error) {
      console.error('Error emergency stopping Lime device:', error);
      return false;
    }
  },

  getSpeedLimit: async (device: BluetoothDevice): Promise<number> => {
    try {
      console.log(`Getting speed limit from Lime device: ${device.name}`);
      await new Promise(resolve => setTimeout(resolve, 300));
      return 18; // Lime typical speed limit
    } catch (error) {
      console.error('Error getting Lime speed limit:', error);
      return 15; // default fallback
    }
  },

  setSpeedLimit: async (device: BluetoothDevice, limit: number): Promise<boolean> => {
    try {
      console.log(`Setting speed limit to ${limit} km/h on Lime device: ${device.name}`);
      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    } catch (error) {
      console.error('Error setting Lime speed limit:', error);
      return false;
    }
  },
};