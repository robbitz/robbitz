import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserPreferences } from '../types';

interface PreferencesContextType {
  prefs: UserPreferences;
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<void>;
  resetPreferences: () => Promise<void>;
}

const defaultPreferences: UserPreferences = {
  autoConnect: true,
  language: 'de',
  theme: 'auto',
  accentColor: '#FF6B35',
  notifications: true,
  speedUnit: 'kmh',
  distanceUnit: 'km',
};

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

interface PreferencesProviderProps {
  children: ReactNode;
}

export const PreferencesProvider: React.FC<PreferencesProviderProps> = ({ children }) => {
  const [prefs, setPrefs] = useState<UserPreferences>(defaultPreferences);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const stored = await AsyncStorage.getItem('userPreferences');
      if (stored) {
        const parsedPrefs = JSON.parse(stored);
        setPrefs({ ...defaultPreferences, ...parsedPrefs });
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const updatePreferences = async (updates: Partial<UserPreferences>) => {
    try {
      const newPrefs = { ...prefs, ...updates };
      setPrefs(newPrefs);
      await AsyncStorage.setItem('userPreferences', JSON.stringify(newPrefs));
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  };

  const resetPreferences = async () => {
    try {
      setPrefs(defaultPreferences);
      await AsyncStorage.removeItem('userPreferences');
    } catch (error) {
      console.error('Error resetting preferences:', error);
    }
  };

  return (
    <PreferencesContext.Provider value={{ prefs, updatePreferences, resetPreferences }}>
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => {
  const context = useContext(PreferencesContext);
  if (context === undefined) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
};