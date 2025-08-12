import AsyncStorage from '@react-native-async-storage/async-storage';
import { RideStats } from '../types';

class StatsService {
  private readonly STATS_KEY = 'rideStats';
  private readonly RIDES_KEY = 'rides';

  async getStats(): Promise<RideStats> {
    try {
      const statsData = await AsyncStorage.getItem(this.STATS_KEY);
      if (statsData) {
        return JSON.parse(statsData);
      }
      
      // Return default stats
      return {
        totalRides: 0,
        totalDistance: 0,
        maxSpeed: 0,
        totalTime: 0,
        co2Saved: 0,
        caloriesBurned: 0,
      };
    } catch (error) {
      console.error('Error loading stats:', error);
      return {
        totalRides: 0,
        totalDistance: 0,
        maxSpeed: 0,
        totalTime: 0,
        co2Saved: 0,
        caloriesBurned: 0,
      };
    }
  }

  async updateStats(newRideData: {
    distance: number;
    duration: number;
    maxSpeed: number;
  }): Promise<void> {
    try {
      const currentStats = await this.getStats();
      
      const updatedStats: RideStats = {
        totalRides: currentStats.totalRides + 1,
        totalDistance: currentStats.totalDistance + newRideData.distance,
        maxSpeed: Math.max(currentStats.maxSpeed, newRideData.maxSpeed),
        totalTime: currentStats.totalTime + newRideData.duration,
        co2Saved: this.calculateCO2Saved(currentStats.totalDistance + newRideData.distance),
        caloriesBurned: this.calculateCalories(currentStats.totalDistance + newRideData.distance),
      };

      await AsyncStorage.setItem(this.STATS_KEY, JSON.stringify(updatedStats));
      
      // Also save individual ride
      await this.saveRide({
        ...newRideData,
        timestamp: new Date().toISOString(),
      });
      
    } catch (error) {
      console.error('Error updating stats:', error);
    }
  }

  private async saveRide(rideData: {
    distance: number;
    duration: number;
    maxSpeed: number;
    timestamp: string;
  }): Promise<void> {
    try {
      const existingRides = await AsyncStorage.getItem(this.RIDES_KEY);
      const rides = existingRides ? JSON.parse(existingRides) : [];
      
      rides.push(rideData);
      
      // Keep only last 100 rides to prevent storage bloat
      if (rides.length > 100) {
        rides.splice(0, rides.length - 100);
      }
      
      await AsyncStorage.setItem(this.RIDES_KEY, JSON.stringify(rides));
    } catch (error) {
      console.error('Error saving ride:', error);
    }
  }

  async getRides(): Promise<any[]> {
    try {
      const ridesData = await AsyncStorage.getItem(this.RIDES_KEY);
      return ridesData ? JSON.parse(ridesData) : [];
    } catch (error) {
      console.error('Error loading rides:', error);
      return [];
    }
  }

  private calculateCO2Saved(totalDistanceKm: number): number {
    // Average car emits ~0.12 kg CO2 per km
    return Math.round(totalDistanceKm * 0.12 * 100) / 100;
  }

  private calculateCalories(totalDistanceKm: number): number {
    // Estimate ~30 calories per km on scooter (considering standing balance, steering)
    return Math.round(totalDistanceKm * 30);
  }

  async resetStats(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.STATS_KEY);
      await AsyncStorage.removeItem(this.RIDES_KEY);
    } catch (error) {
      console.error('Error resetting stats:', error);
    }
  }

  formatDistance(distanceKm: number, unit: 'km' | 'miles' = 'km'): string {
    if (unit === 'miles') {
      const miles = distanceKm * 0.621371;
      return `${miles.toFixed(1)} mi`;
    }
    return `${distanceKm.toFixed(1)} km`;
  }

  formatSpeed(speedKmh: number, unit: 'kmh' | 'mph' = 'kmh'): string {
    if (unit === 'mph') {
      const mph = speedKmh * 0.621371;
      return `${Math.round(mph)} mph`;
    }
    return `${Math.round(speedKmh)} km/h`;
  }

  formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  }
}

export default new StatsService();