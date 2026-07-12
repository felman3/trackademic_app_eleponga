import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import api from '@/api/axiosConfig';
import { COLORS } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { formatDate } from '@/utils/format';

type Notification = {
  id: number;
  sender: string;
  message: string;
  is_read: number;
  created_at: string;
};

export default function NotificationsScreen() {
  const { student, setUnreadCount } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    if (!student) return;
    try {
      const response = await api.get(`/api/students/${student.id}/notifications`);
      setNotifications(response.data.notifications);
      // mark everything as read once opened
      await api.post(`/api/students/${student.id}/notifications/read`);
      setUnreadCount(0);
    } catch {
      // network alert is handled by the axios interceptor
    } finally {
      setLoading(false);
    }
  }, [student, setUnreadCount]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  return (
    <View style={styles.flex}>
      <FlatList
        data={notifications}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.container}
        ListEmptyComponent={
          loading ? null : <Text style={styles.emptyText}>No notifications yet.</Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, !item.is_read && styles.cardUnread]}>
            <View style={styles.iconCircle}>
              <Ionicons name="person" size={18} color={COLORS.white} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.sender}>{item.sender}</Text>
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.date}>{formatDate(item.created_at)}</Text>
            </View>
          </View>
        )}
      />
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
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardUnread: {
    backgroundColor: '#E8F7F7',
    borderColor: COLORS.teal,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sender: {
    fontWeight: 'bold',
    color: COLORS.dark,
    fontSize: 14,
    marginBottom: 2,
  },
  message: {
    color: COLORS.navy,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 6,
  },
  date: {
    color: COLORS.gray,
    fontSize: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.gray,
    marginTop: 30,
  },
});
