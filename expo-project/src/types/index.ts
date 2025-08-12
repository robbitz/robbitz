export interface Brand {
  key: string;
  name: string;
  icon: string;
  handler: any;
}

export interface BluetoothDevice {
  id: string;
  name: string;
  rssi?: number;
  isConnected: boolean;
  batteryLevel?: number;
  brand?: string;
}

export interface RideStats {
  totalRides: number;
  totalDistance: number; // in km
  maxSpeed: number; // in km/h
  totalTime: number; // in minutes
  co2Saved: number; // in kg
  caloriesBurned: number;
}

export interface DeviceStatus {
  isLocked: boolean;
  lightOn: boolean;
  speed: number;
  batteryLevel: number;
  gpsEnabled: boolean;
  isRiding: boolean;
}

export interface UserPreferences {
  autoConnect: boolean;
  language: 'de' | 'en';
  theme: 'light' | 'dark' | 'auto';
  accentColor: string;
  notifications: boolean;
  speedUnit: 'kmh' | 'mph';
  distanceUnit: 'km' | 'miles';
}

export interface Handler {
  lock: (device: BluetoothDevice) => Promise<boolean>;
  unlock: (device: BluetoothDevice) => Promise<boolean>;
  toggleLight: (device: BluetoothDevice) => Promise<boolean>;
  getStatus: (device: BluetoothDevice) => Promise<DeviceStatus>;
  emergencyStop: (device: BluetoothDevice) => Promise<boolean>;
  getSpeedLimit: (device: BluetoothDevice) => Promise<number>;
  setSpeedLimit: (device: BluetoothDevice, limit: number) => Promise<boolean>;
}