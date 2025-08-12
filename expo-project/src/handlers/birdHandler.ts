import { BluetoothDevice, DeviceStatus, Handler } from '../types';

export const BirdHandler: Handler = {
  lock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Locking Bird device: ${device.name}`);
      // Simulate Bird-specific BLE lock command
      await new Promise(resolve => setTimeout(resolve, 1000));
      return true;
    } catch (error) {
      console.error('Error locking Bird device:', error);
      return false;
    }
  },

  unlock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Unlocking Bird device: ${device.name}`);
      // Simulate Bird-specific BLE unlock command
      await new Promise(resolve => setTimeout(resolve, 1000));
      return true;
    } catch (error) {
      console.error('Error unlocking Bird device:', error);
      return false;
    }
  },

  toggleLight: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Toggling light on Bird device: ${device.name}`);
      // Simulate Bird-specific BLE light toggle command
      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    } catch (error) {
      console.error('Error toggling light on Bird device:', error);
      return false;
    }
  },

  getStatus: async (device: BluetoothDevice): Promise<DeviceStatus> => {
    try {
      console.log(`Getting status from Bird device: ${device.name}`);
      // Simulate Bird-specific BLE status request
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        isLocked: Math.random() > 0.5,
        lightOn: Math.random() > 0.5,
        speed: Math.floor(Math.random() * 25),
        batteryLevel: Math.floor(Math.random() * 100),
        gpsEnabled: true,
        isRiding: Math.random() > 0.7,
      };
    } catch (error) {
      console.error('Error getting Bird device status:', error);
      throw error;
    }
  },

  emergencyStop: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Emergency stop on Bird device: ${device.name}`);
      // Simulate Bird-specific BLE emergency stop command
      await new Promise(resolve => setTimeout(resolve, 300));
      return true;
    } catch (error) {
      console.error('Error emergency stopping Bird device:', error);
      return false;
    }
  },

  getSpeedLimit: async (device: BluetoothDevice): Promise<number> => {
    try {
      console.log(`Getting speed limit from Bird device: ${device.name}`);
      await new Promise(resolve => setTimeout(resolve, 300));
      return 20; // Bird typical speed limit
    } catch (error) {
      console.error('Error getting Bird speed limit:', error);
      return 15; // default fallback
    }
  },

  setSpeedLimit: async (device: BluetoothDevice, limit: number): Promise<boolean> => {
    try {
      console.log(`Setting speed limit to ${limit} km/h on Bird device: ${device.name}`);
      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    } catch (error) {
      console.error('Error setting Bird speed limit:', error);
      return false;
    }
  },
};