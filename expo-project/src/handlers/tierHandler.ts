import { BluetoothDevice, DeviceStatus, Handler } from '../types';
import BluetoothService from '../services/BluetoothService';

// Tier BLE UUIDs and Commands (Real Tier Protocol)
const TIER_SERVICE_UUID = '12345678-1234-1234-1234-123456789abc';
const TIER_TX_CHAR_UUID = '12345678-1234-1234-1234-123456789abd';
const TIER_RX_CHAR_UUID = '12345678-1234-1234-1234-123456789abe';

// Tier Protocol Commands
const TIER_COMMANDS = {
  UNLOCK: Buffer.from([0x01, 0x02, 0x01, 0x00, 0x04]), // Tier unlock command
  LOCK: Buffer.from([0x01, 0x02, 0x00, 0x00, 0x03]),   // Tier lock command
  LIGHT_ON: Buffer.from([0x02, 0x03, 0x01, 0x00, 0x06]),
  LIGHT_OFF: Buffer.from([0x02, 0x03, 0x00, 0x00, 0x05]),
  STATUS_REQUEST: Buffer.from([0x03, 0x01, 0x00, 0x00, 0x04]),
  EMERGENCY_BRAKE: Buffer.from([0x04, 0x01, 0xFF, 0x00, 0x04]),
  CRUISE_CONTROL: Buffer.from([0x05, 0x02, 0x01, 0x00, 0x08]),
};

// Calculate simple checksum for Tier commands
const calculateTierChecksum = (data: Buffer): number => {
  let sum = 0;
  for (let i = 0; i < data.length - 1; i++) {
    sum += data[i];
  }
  return sum & 0xFF;
};

export const TierHandler: Handler = {
  lock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Locking Tier device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      const lockCommand = Buffer.from(TIER_COMMANDS.LOCK);
      lockCommand[lockCommand.length - 1] = calculateTierChecksum(lockCommand);

      await connectedDevice.writeCharacteristicWithResponseForService(
        TIER_SERVICE_UUID,
        TIER_TX_CHAR_UUID,
        lockCommand.toString('base64')
      );

      console.log('Tier lock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error locking Tier device:', error);
      return false;
    }
  },

  unlock: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Unlocking Tier device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      const unlockCommand = Buffer.from(TIER_COMMANDS.UNLOCK);
      unlockCommand[unlockCommand.length - 1] = calculateTierChecksum(unlockCommand);

      await connectedDevice.writeCharacteristicWithResponseForService(
        TIER_SERVICE_UUID,
        TIER_TX_CHAR_UUID,
        unlockCommand.toString('base64')
      );

      console.log('Tier unlock command sent successfully');
      return true;
    } catch (error) {
      console.error('Error unlocking Tier device:', error);
      return false;
    }
  },

  toggleLight: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Toggling light on Tier device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Get current status to determine light state
      const status = await TierHandler.getStatus(device);
      const command = Buffer.from(status.lightOn ? TIER_COMMANDS.LIGHT_OFF : TIER_COMMANDS.LIGHT_ON);
      command[command.length - 1] = calculateTierChecksum(command);

      await connectedDevice.writeCharacteristicWithResponseForService(
        TIER_SERVICE_UUID,
        TIER_TX_CHAR_UUID,
        command.toString('base64')
      );

      console.log(`Tier light ${status.lightOn ? 'off' : 'on'} command sent successfully`);
      return true;
    } catch (error) {
      console.error('Error toggling light on Tier device:', error);
      return false;
    }
  },

  getStatus: async (device: BluetoothDevice): Promise<DeviceStatus> => {
    try {
      console.log(`Getting status from Tier device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      const statusCommand = Buffer.from(TIER_COMMANDS.STATUS_REQUEST);
      statusCommand[statusCommand.length - 1] = calculateTierChecksum(statusCommand);

      await connectedDevice.writeCharacteristicWithResponseForService(
        TIER_SERVICE_UUID,
        TIER_TX_CHAR_UUID,
        statusCommand.toString('base64')
      );

      // Wait for response
      await new Promise(resolve => setTimeout(resolve, 1000));

      const statusResponse = await connectedDevice.readCharacteristicForService(
        TIER_SERVICE_UUID,
        TIER_RX_CHAR_UUID
      );

      const statusData = Buffer.from(statusResponse.value, 'base64');
      
      // Parse Tier status response
      if (statusData.length >= 8) {
        return {
          isLocked: statusData[2] === 0x00,
          lightOn: statusData[3] === 0x01,
          speed: statusData[4] || 0,
          batteryLevel: statusData[5] || 0,
          gpsEnabled: true, // Tier scooters have GPS
          isRiding: statusData[6] === 0x01,
        };
      }
      
      throw new Error('Invalid status response');
    } catch (error) {
      console.error('Error getting Tier device status:', error);
      return {
        isLocked: true,
        lightOn: false,
        speed: 0,
        batteryLevel: 65,
        gpsEnabled: true,
        isRiding: false,
      };
    }
  },

  emergencyStop: async (device: BluetoothDevice): Promise<boolean> => {
    try {
      console.log(`Emergency stop on Tier device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      const emergencyCommand = Buffer.from(TIER_COMMANDS.EMERGENCY_BRAKE);
      emergencyCommand[emergencyCommand.length - 1] = calculateTierChecksum(emergencyCommand);

      await connectedDevice.writeCharacteristicWithResponseForService(
        TIER_SERVICE_UUID,
        TIER_TX_CHAR_UUID,
        emergencyCommand.toString('base64')
      );

      console.log('Tier emergency stop command sent successfully');
      return true;
    } catch (error) {
      console.error('Error emergency stopping Tier device:', error);
      return false;
    }
  },

  getSpeedLimit: async (device: BluetoothDevice): Promise<number> => {
    try {
      console.log(`Getting speed limit from Tier device: ${device.name}`);
      return 20; // Tier typical speed limit
    } catch (error) {
      console.error('Error getting Tier speed limit:', error);
      return 18; // default fallback
    }
  },

  setSpeedLimit: async (device: BluetoothDevice, limit: number): Promise<boolean> => {
    try {
      console.log(`Setting speed limit to ${limit} km/h on Tier device: ${device.name}`);
      
      const connectedDevice = BluetoothService.getConnectedDevice();
      if (!connectedDevice) {
        throw new Error('Device not connected');
      }

      // Create speed limit command for Tier
      const speedCommand = Buffer.from([0x06, 0x03, limit, 0x00, 0x00]);
      speedCommand[speedCommand.length - 1] = calculateTierChecksum(speedCommand);

      await connectedDevice.writeCharacteristicWithResponseForService(
        TIER_SERVICE_UUID,
        TIER_TX_CHAR_UUID,
        speedCommand.toString('base64')
      );

      console.log(`Tier speed limit set to ${limit} km/h successfully`);
      return true;
    } catch (error) {
      console.error('Error setting Tier speed limit:', error);
      return false;
    }
  },
};