import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { colors, commonStyles, spacing, typography } from '../styles/commonStyles';
import StatCard from '../components/StatCard';
import Icon from '../components/Icon';
import { RideStats } from '../types';
import { usePreferences } from '../store/preferences';
import StatsService from '../services/StatsService';

export default function StatisticsScreen() {
  const { prefs } = usePreferences();
  const [stats, setStats] = useState<RideStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const statsData = await StatsService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResetStats = () => {
    Alert.alert(
      'Statistiken zurücksetzen',
      'Möchten Sie alle Statistiken zurücksetzen? Diese Aktion kann nicht rückgängig gemacht werden.',
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Zurücksetzen',
          style: 'destructive',
          onPress: async () => {
            await StatsService.resetStats();
            loadStats();
          },
        },
      ]
    );
  };

  const formatCO2Impact = (co2Saved: number) => {
    if (co2Saved >= 1000) {
      return `${(co2Saved / 1000).toFixed(1)}t`;
    }
    return `${co2Saved.toFixed(1)}kg`;
  };

  const formatCalories = (calories: number) => {
    return calories.toLocaleString('de-DE');
  };

  const carTripsAvoided = stats ? Math.floor(stats.totalDistance / 5) : 0; // Assume 5km average car trip

  if (loading) {
    return (
      <View style={[commonStyles.container, commonStyles.centerContent]}>
        <Text style={styles.loadingText}>Lade Statistiken...</Text>
      </View>
    );
  }

  if (!stats) {
    return (
      <View style={[commonStyles.container, commonStyles.centerContent]}>
        <Text style={styles.errorText}>Fehler beim Laden der Statistiken</Text>
      </View>
    );
  }

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={commonStyles.padding}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Ihre Fahrstatistiken</Text>
            <TouchableOpacity
              onPress={handleResetStats}
              style={styles.resetButton}
            >
              <Icon name="refresh-outline" size={20} color={colors.danger} />
            </TouchableOpacity>
          </View>

          {/* Main Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fahrten</Text>
            <View style={styles.statsGrid}>
              <StatCard
                label="Anzahl Fahrten"
                value={stats.totalRides.toString()}
                icon="bicycle-outline"
              />
              <StatCard
                label="Gesamtstrecke"
                value={StatsService.formatDistance(stats.totalDistance, prefs.distanceUnit)}
                icon="map-outline"
              />
            </View>
            
            <View style={styles.statsGrid}>
              <StatCard
                label="Fahrzeit"
                value={StatsService.formatDuration(stats.totalTime)}
                icon="time-outline"
              />
              <StatCard
                label="Höchstgeschwindigkeit"
                value={StatsService.formatSpeed(stats.maxSpeed, prefs.speedUnit)}
                icon="speedometer-outline"
              />
            </View>
          </View>

          {/* Environmental Impact */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Umwelt-Impact</Text>
            <View style={styles.environmentCard}>
              <View style={styles.environmentHeader}>
                <Icon name="leaf-outline" size={32} color={colors.success} />
                <Text style={styles.environmentTitle}>Ihr Beitrag zum Umweltschutz</Text>
              </View>
              
              <View style={styles.environmentStats}>
                <View style={styles.environmentStat}>
                  <Text style={styles.environmentValue}>{formatCO2Impact(stats.co2Saved)}</Text>
                  <Text style={styles.environmentLabel}>CO₂ gespart</Text>
                </View>
                
                <View style={styles.environmentStat}>
                  <Text style={styles.environmentValue}>{formatCalories(stats.caloriesBurned)}</Text>
                  <Text style={styles.environmentLabel}>Kalorien verbrannt</Text>
                </View>
                
                <View style={styles.environmentStat}>
                  <Text style={styles.environmentValue}>{carTripsAvoided}</Text>
                  <Text style={styles.environmentLabel}>Autofahrten ersetzt</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Additional Insights */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Erkenntnisse</Text>
            <View style={styles.insightCard}>
              <Icon name="analytics-outline" size={24} color={prefs.accentColor} />
              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>Durchschnittliche Fahrt</Text>
                <Text style={styles.insightText}>
                  {stats.totalRides > 0 
                    ? `${StatsService.formatDistance(stats.totalDistance / stats.totalRides, prefs.distanceUnit)} in ${StatsService.formatDuration(stats.totalTime / stats.totalRides)}`
                    : 'Noch keine Fahrten aufgezeichnet'
                  }
                </Text>
              </View>
            </View>
            
            {stats.totalDistance > 0 && (
              <View style={styles.insightCard}>
                <Icon name="trophy-outline" size={24} color={colors.warning} />
                <View style={styles.insightContent}>
                  <Text style={styles.insightTitle}>Meilenstein</Text>
                  <Text style={styles.insightText}>
                    {stats.totalDistance >= 100 
                      ? 'Sie haben über 100km zurückgelegt! 🎉'
                      : stats.totalDistance >= 50
                      ? 'Nur noch wenige Kilometer bis zu 100km!'
                      : stats.totalDistance >= 10
                      ? 'Auf dem Weg zu Ihren ersten 50km!'
                      : 'Beginnen Sie Ihre Roller-Reise!'
                    }
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Empty State */}
          {stats.totalRides === 0 && (
            <View style={styles.emptyState}>
              <Icon name="bicycle-outline" size={64} color={colors.greyDark} />
              <Text style={styles.emptyTitle}>Noch keine Fahrten</Text>
              <Text style={styles.emptySubtitle}>
                Verbinden Sie sich mit einem Roller und starten Sie Ihre erste Fahrt, um Statistiken zu sehen.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    marginTop: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  resetButton: {
    padding: spacing.xs,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  environmentCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.success + '20',
    backgroundColor: colors.success + '05',
  },
  environmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  environmentTitle: {
    ...typography.h4,
    color: colors.text,
    marginLeft: spacing.sm,
  },
  environmentStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  environmentStat: {
    alignItems: 'center',
  },
  environmentValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.success,
    marginBottom: 4,
  },
  environmentLabel: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: 'center',
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  insightContent: {
    marginLeft: spacing.sm,
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  insightText: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
    marginTop: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
  loadingText: {
    ...typography.body,
    color: colors.textLight,
  },
  errorText: {
    ...typography.body,
    color: colors.danger,
    textAlign: 'center',
  },
});