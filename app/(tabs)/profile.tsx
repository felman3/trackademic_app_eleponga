import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import api from '@/api/axiosConfig';
import AppHeader from '@/components/app-header';
import { COLORS } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { student, setStudent } = useAuth();

  const [activeTab, setActiveTab] = useState<'info' | 'qr'>('info');
  const [firstname, setFirstname] = useState(student?.firstname ?? '');
  const [middleInitial, setMiddleInitial] = useState(student?.middle_initial ?? '');
  const [lastname, setLastname] = useState(student?.lastname ?? '');
  const [section, setSection] = useState(student?.section ?? '');
  const [yearLevel, setYearLevel] = useState(String(student?.year_level ?? ''));
  const [email, setEmail] = useState(student?.email ?? '');
  const [saving, setSaving] = useState(false);

  const handleUpdateProfile = async () => {
    if (!student) return;
    setSaving(true);
    try {
      const response = await api.put(`/api/students/${student.id}`, {
        firstname: firstname.trim(),
        middle_initial: middleInitial.trim(),
        lastname: lastname.trim(),
        section: section.trim(),
        year_level: parseInt(yearLevel, 10) || 1,
        email: email.trim(),
      });
      setStudent(response.data.student);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error: any) {
      if (error.response) {
        Alert.alert('Update Failed', error.response.data.error ?? 'Something went wrong.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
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

  if (!student) return null;

  return (
    <View style={styles.flex}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.pageTitle}>Welcome: {student.firstname} {student.lastname}</Text>

        <View style={styles.banner}>
          <View style={styles.bannerAvatar}>
            <Text style={styles.bannerAvatarText}>
              {student.firstname[0]}
              {student.lastname[0]}
            </Text>
          </View>
          <View>
            <Text style={styles.bannerName}>
              {student.firstname} {student.lastname}
            </Text>
            <Text style={styles.bannerSection}>{student.section}</Text>
          </View>
        </View>

        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'info' && styles.tabButtonActive]}
            onPress={() => setActiveTab('info')}>
            <Text style={[styles.tabText, activeTab === 'info' && styles.tabTextActive]}>
              Personal Info
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'qr' && styles.tabButtonActive]}
            onPress={() => setActiveTab('qr')}>
            <Text style={[styles.tabText, activeTab === 'qr' && styles.tabTextActive]}>
              My QR Code
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'info' ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>About Me</Text>

            <Text style={styles.label}>Firstname</Text>
            <TextInput style={styles.input} value={firstname} onChangeText={setFirstname} />

            <Text style={styles.label}>Middle Initial</Text>
            <TextInput style={styles.input} value={middleInitial} onChangeText={setMiddleInitial} />

            <Text style={styles.label}>Lastname</Text>
            <TextInput style={styles.input} value={lastname} onChangeText={setLastname} />

            <Text style={styles.label}>Section</Text>
            <TextInput style={styles.input} value={section} onChangeText={setSection} />

            <Text style={styles.label}>Year Level</Text>
            <TextInput
              style={styles.input}
              value={yearLevel}
              onChangeText={setYearLevel}
              keyboardType="number-pad"
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdateProfile}
              disabled={saving}>
              <Text style={styles.updateButtonText}>
                {saving ? 'Updating...' : 'Update Profile'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.card, styles.qrCard]}>
            <View style={styles.idCard}>
              <View style={styles.idAvatar}>
                <Text style={styles.idAvatarText}>
                  {student.firstname[0]}
                  {student.lastname[0]}
                </Text>
              </View>
              <Text style={styles.idName}>
                {student.firstname} {student.lastname}
              </Text>
              <Text style={styles.idCode}>Sr Code: {student.sr_code}</Text>
              <View style={styles.qrBox}>
                <QRCode value={student.sr_code} size={180} />
              </View>
            </View>
          </View>
        )}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={COLORS.red} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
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
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 14,
  },
  banner: {
    backgroundColor: COLORS.teal,
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  bannerAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerAvatarText: {
    color: COLORS.teal,
    fontWeight: 'bold',
    fontSize: 22,
  },
  bannerName: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  bannerSection: {
    color: COLORS.white,
    fontSize: 13,
    opacity: 0.9,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: COLORS.teal,
  },
  tabText: {
    fontSize: 14,
    color: COLORS.gray,
    fontWeight: '600',
  },
  tabTextActive: {
    color: COLORS.teal,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    color: COLORS.navy,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.dark,
    marginBottom: 14,
    backgroundColor: COLORS.white,
  },
  updateButton: {
    backgroundColor: COLORS.teal,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  updateButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 15,
  },
  qrCard: {
    alignItems: 'center',
  },
  idCard: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.dark,
    borderRadius: 14,
    padding: 24,
    width: '100%',
  },
  idAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.teal,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.blue,
    marginBottom: 12,
  },
  idAvatarText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 26,
  },
  idName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  idCode: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 16,
  },
  qrBox: {
    padding: 10,
    backgroundColor: COLORS.white,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.red,
    borderRadius: 8,
    paddingVertical: 12,
  },
  logoutText: {
    color: COLORS.red,
    fontWeight: 'bold',
    fontSize: 14,
  },
});
