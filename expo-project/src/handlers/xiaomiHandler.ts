import { BluetoothDevice, DeviceStatus, Handler } from '../types';

export const XiaomiHandler: Handler = {
  lock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Locking Xiaomi device: ${device.name}`);
      // Simulate Xiaomi-specific BLE lock command
      await new Promise(resolve => setTimeout(resolve, 800));
      return true;
    } catch (error) {
      console.error('Error locking Xiaomi device:', error);
      return false;
    }
  },

  unlock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Unlocking Xiaomi device: ${device.name}`);
      // Simulate Xiaomi-specific BLE unlock command
      await new Promise(resolve => setTimeout(resolve, 800));
      return true;
    } catch (error) {
      console.error('Error unlocking Xiaomi device:', error);
      return false;
    }
  },

  toggleLight: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Toggling light on Xiaomi device: ${device.name}`);
      // Simulate Xiaomi-specific BLE light toggle command
      await new Promise(resolve => setTimeout(resolve, 400));
      return true;
    } catch (error) {
      console.error('Error toggling light on Xiaomi device:', error);
      return false;
    }
  },

  getStatus: async (device: BluetoothDevice): Promise<DeviceStatus> => {
    try {
      console.log(`Getting status from Xiaomi device: ${device.name}`);
      // Simulate Xiaomi-specific BLE status request
      await new Promise(resolve => setTimeout(resolve, 600));
      
      return {
        isLocked: Math.random() > 0.4,
        lightOn: Math.random() > 0.6,
        speed: Math.floor(Math.random() * 30),
        batteryLevel: Math.floor(Math.random() * 100),
        gpsEnabled: false, // Many Xiaomi scooters don't have GPS
        isRiding: Math.random() > 0.8,
      };
    } catch (error) {
      console.error('Error getting Xiaomi device status:', error);
      throw error;
    }
  },

  emergencyStop: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Emergency stop on Xiaomi device: ${device.name}`);
      // Simulate Xiaomi-specific BLE emergency stop command
      await new Promise(resolve => setTimeout(resolve, 200));
      return true;
    } catch (error) {
      console.error('Error emergency stopping Xiaomi device:', error);
      return false;
    }
  },

  getSpeedLimit: async (device: BluetoothDevice): Promise<number> => {
    try {
      console.log(`Getting speed limit from Xiaomi device: ${device.name}`);
      await new Promise(resolve => setTimeout(resolve, 400));
      return 25; // Xiaomi typical speed limit
    } catch (error) {
      console.error('Error getting Xiaomi speed limit:', error);
      return 20; // default fallback
    }
  },

  setSpeedLimit: async (device: BluetoothDevice, limit: number): Promise<boolean> => {
    try {
      console.log(`Setting speed limit to ${limit} km/h on Xiaomi device: ${device.name}`);
      await new Promise(resolve => setTimeout(resolve, 600));
      return true;
    } catch (error) {
      console.error('Error setting Xiaomi speed limit:', error);
      return false;
    }
  },
};