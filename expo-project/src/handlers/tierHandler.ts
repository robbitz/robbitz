import { BluetoothDevice, DeviceStatus, Handler } from '../types';

export const TierHandler: Handler = {
  lock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Locking Tier device: ${device.name}`);
      // Simulate Tier-specific BLE lock command
      await new Promise(resolve => setTimeout(resolve, 700));
      return true;
    } catch (error) {
      console.error('Error locking Tier device:', error);
      return false;
    }
  },

  unlock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Unlocking Tier device: ${device.name}`);
      // Simulate Tier-specific BLE unlock command
      await new Promise(resolve => setTimeout(resolve, 700));
      return true;
    } catch (error) {
      console.error('Error unlocking Tier device:', error);
      return false;
    }
  },

  toggleLight: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Toggling light on Tier device: ${device.name}`);
      // Simulate Tier-specific BLE light toggle command
      await new Promise(resolve => setTimeout(resolve, 350));
      return true;
    } catch (error) {
      console.error('Error toggling light on Tier device:', error);
      return false;
    }
  },

  getStatus: async (device: BluetoothDevice): Promise<DeviceStatus> => {
    try {
      console.log(`Getting status from Tier device: ${device.name}`);
      // Simulate Tier-specific BLE status request
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        isLocked: Math.random() > 0.5,
        lightOn: Math.random() > 0.3,
        speed: Math.floor(Math.random() * 22),
        batteryLevel: Math.floor(Math.random() * 100),
        gpsEnabled: true,
        isRiding: Math.random() > 0.7,
      };
    } catch (error) {
      console.error('Error getting Tier device status:', error);
      throw error;
    }
  },

  emergencyStop: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Emergency stop on Tier device: ${device.name}`);
      // Simulate Tier-specific BLE emergency stop command
      await new Promise(resolve => setTimeout(resolve, 200));
      return true;
    } catch (error) {
      console.error('Error emergency stopping Tier device:', error);
      return false;
    }
  },

  getSpeedLimit: async (device: BluetoothDevice): Promise<number> => {
    try {
      console.log(`Getting speed limit from Tier device: ${device.name}`);
      await new Promise(resolve => setTimeout(resolve, 350));
      return 20; // Tier typical speed limit
    } catch (error) {
      console.error('Error getting Tier speed limit:', error);
      return 18; // default fallback
    }
  },

  setSpeedLimit: async (device: BluetoothDevice, limit: number): Promise<boolean> => {
    try {
      console.log(`Setting speed limit to ${limit} km/h on Tier device: ${device.name}`);
      await new Promise(resolve => setTimeout(resolve, 600));
      return true;
    } catch (error) {
      console.error('Error setting Tier speed limit:', error);
      return false;
    }
  },
};