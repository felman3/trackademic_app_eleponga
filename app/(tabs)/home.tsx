import { Ionicons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';

import api from '@/api/axiosConfig';
import AppHeader from '@/components/app-header';
import { COLORS } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { formatDateTime } from '@/utils/format';

type Announcement = {
  id: number;
  title: string;
  message: string;
  created_at: string;
};

export default function HomeScreen() {
  const { student, setUnreadCount } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!student) return;
    try {
      const [announcementRes, notificationRes] = await Promise.all([
        api.get('/api/announcements'),
        api.get(`/api/students/${student.id}/notifications`),
      ]);
      setAnnouncements(announcementRes.data.announcements);
      const unread = notificationRes.data.notifications.filter((n: any) => !n.is_read).length;
      setUnreadCount(unread);
    } catch {
      // network alert is handled by the axios interceptor
    } finally {
      setLoading(false);
    }
  }, [student, setUnreadCount]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <View style={styles.flex}>
      <AppHeader />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <Text style={styles.pageTitle}>Home</Text>

        <View style={styles.welcomeCard}>
          <Ionicons name="person-circle" size={56} color={COLORS.teal} />
          <View style={styles.flex}>
            <Text style={styles.welcomeTitle}>
              Welcome back, {student?.firstname} {student?.lastname}!
            </Text>
            <Text style={styles.welcomeSubtitle}>
              Glad to see you again. Check your classes, updates, and performance below.
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>📢 Announcement Section</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.teal} style={styles.loader} />
        ) : (
          <>
            {announcements.map((item) => (
              <View key={item.id} style={styles.announcementCard}>
                <Text style={styles.announcementTitle}>
                  <Text style={styles.greetings}>Greetings: </Text>
                  {item.title}
                </Text>
                <Text style={styles.announcementDate}>{formatDateTime(item.created_at)}</Text>
                <Text style={styles.announcementMessage}>{item.message}</Text>
              </View>
            ))}

            {announcements.length === 0 && (
              <Text style={styles.emptyText}>No announcements yet.</Text>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 14,
  },
  welcomeCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  welcomeTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 13,
    color: COLORS.gray,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  announcementCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.teal,
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
  },
  greetings: {
    color: COLORS.teal,
    fontWeight: 'bold',
  },
  announcementTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 4,
  },
  announcementDate: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 10,
  },
  announcementMessage: {
    fontSize: 14,
    color: COLORS.teal,
    lineHeight: 22,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.gray,
    marginTop: 20,
  },
  loader: {
    marginTop: 30,
  },
});
