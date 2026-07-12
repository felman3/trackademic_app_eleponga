import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';

export default function AppHeader() {
  const router = useRouter();
  const { student, setStudent, unreadCount } = useAuth();
  const insets = useSafeAreaInsets();

  const [menuOpen, setMenuOpen] = useState(false);

  const goToProfile = () => {
    setMenuOpen(false);
    router.push('/(tabs)/profile');
  };

  const handleLogout = () => {
    setMenuOpen(false);
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          setStudent(null);
          router.replace('/');
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <View style={styles.logoRow}>
        <Ionicons name="school" size={24} color={COLORS.teal} />
        <Text style={styles.logoText}>Trackademic</Text>
      </View>

      <View style={styles.rightRow}>
        <TouchableOpacity style={styles.bellButton} onPress={() => router.push('/notifications')}>
          <Ionicons name="notifications-outline" size={24} color={COLORS.dark} />
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.userButton} onPress={() => setMenuOpen(true)}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {student ? `${student.firstname[0]}${student.lastname[0]}` : '?'}
            </Text>
          </View>
          <View>
            <Text style={styles.name}>
              {student ? `${student.firstname} ${student.lastname}` : ''}
            </Text>
            <Text style={styles.role}>(Student)</Text>
          </View>
          <Ionicons name="chevron-down" size={14} color={COLORS.gray} />
        </TouchableOpacity>
      </View>

      {/* Profile / Logout dropdown */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.menuOverlay} onPress={() => setMenuOpen(false)}>
          <View style={[styles.menu, { top: insets.top + 56 }]}>
            <TouchableOpacity style={styles.menuItem} onPress={goToProfile}>
              <Ionicons name="person-outline" size={20} color={COLORS.navy} />
              <Text style={styles.menuText}>Profile</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.navy} />
              <Text style={styles.menuText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bellButton: {
    padding: 4,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: COLORS.red,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  userButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 13,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.dark,
  },
  role: {
    fontSize: 10,
    color: COLORS.gray,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  menu: {
    position: 'absolute',
    right: 16,
    backgroundColor: COLORS.white,
    borderRadius: 10,
    paddingVertical: 6,
    width: 180,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuText: {
    fontSize: 15,
    color: COLORS.navy,
  },
  menuDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 12,
  },
});
