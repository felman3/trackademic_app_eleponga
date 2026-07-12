import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import api from '@/api/axiosConfig';
import AppHeader from '@/components/app-header';
import Dropdown from '@/components/dropdown';
import { COLORS } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { formatTime } from '@/utils/format';

export type ClassInfo = {
  id: number;
  class_code: string;
  class_title: string;
  course_name: string;
  school_year: string;
  semester: string;
  status: 'Active' | 'Archived';
  instructor: string;
  schedules: { day_of_week: string; start_time: string; end_time: string }[];
};

export default function ClassesScreen() {
  const router = useRouter();
  const { student } = useAuth();

  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [yearFilter, setYearFilter] = useState('All School Years');
  const [semesterFilter, setSemesterFilter] = useState('All Semesters');
  const [joinVisible, setJoinVisible] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);

  const loadClasses = useCallback(async () => {
    if (!student) return;
    try {
      const response = await api.get(`/api/students/${student.id}/classes`);
      setClasses(response.data.classes);
    } catch {
      // network alert is handled by the axios interceptor
    } finally {
      setLoading(false);
    }
  }, [student]);

  useFocusEffect(
    useCallback(() => {
      loadClasses();
    }, [loadClasses])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadClasses();
    setRefreshing(false);
  };

  const handleJoinClass = async () => {
    if (!joinCode.trim() || !student) {
      Alert.alert('Missing Field', 'Please enter a class code.');
      return;
    }
    setJoining(true);
    try {
      await api.post(`/api/students/${student.id}/join-class`, { class_code: joinCode.trim() });
      setJoinVisible(false);
      setJoinCode('');
      Alert.alert('Success', 'You have joined the class!');
      loadClasses();
    } catch (error: any) {
      if (error.response) {
        Alert.alert('Join Failed', error.response.data.error ?? 'Something went wrong.');
      }
    } finally {
      setJoining(false);
    }
  };

  const yearOptions = ['All School Years', ...new Set(classes.map((c) => c.school_year))];
  const semesterOptions = ['All Semesters', ...new Set(classes.map((c) => c.semester))];

  const filteredClasses = classes.filter(
    (c) =>
      (yearFilter === 'All School Years' || c.school_year === yearFilter) &&
      (semesterFilter === 'All Semesters' || c.semester === semesterFilter)
  );

  return (
    <View style={styles.flex}>
      <AppHeader />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <Text style={styles.pageTitle}>My Classes</Text>

        <View style={styles.filterRow}>
          <Dropdown options={yearOptions} value={yearFilter} onSelect={setYearFilter} />
          <Dropdown options={semesterOptions} value={semesterFilter} onSelect={setSemesterFilter} />
        </View>

        <TouchableOpacity style={styles.joinButton} onPress={() => setJoinVisible(true)}>
          <Ionicons name="add" size={18} color={COLORS.white} />
          <Text style={styles.joinButtonText}>Join Class</Text>
        </TouchableOpacity>

        {loading && <ActivityIndicator size="large" color={COLORS.teal} style={styles.loader} />}

        {!loading && filteredClasses.map((item) => (
          <View key={item.id} style={styles.card}>
            <View
              style={[
                styles.cardHeader,
                { backgroundColor: item.status === 'Active' ? COLORS.blue : COLORS.lightGray },
              ]}>
              <Text style={styles.cardTitle}>{item.class_title}</Text>
              <Text style={styles.cardLine}>
                <Text style={styles.cardLabel}>Course Name: </Text>| {item.course_name}
              </Text>
              <Text style={styles.cardLine}>
                <Text style={styles.cardLabel}>Instructor: </Text>| {item.instructor}
              </Text>
              <Text style={styles.cardLine}>
                <Text style={styles.cardLabel}>S.Y / Semester: </Text>| {item.school_year} |{' '}
                {item.semester}
              </Text>
              <Text style={styles.cardLine}>
                <Text style={styles.cardLabel}>Class Status: </Text>| {item.status}
              </Text>
            </View>

            <View style={styles.cardBody}>
              <Text style={styles.scheduleTitle}>Schedule:</Text>
              {item.schedules.map((s, index) => (
                <Text key={index} style={styles.scheduleLine}>
                  {s.day_of_week}: {formatTime(s.start_time)} - {formatTime(s.end_time)}
                </Text>
              ))}

              <TouchableOpacity
                style={styles.viewButton}
                onPress={() =>
                  router.push({ pathname: '/class/[id]', params: { id: String(item.id) } })
                }>
                <Text style={styles.viewButtonText}>View Class</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {!loading && filteredClasses.length === 0 && (
          <Text style={styles.emptyText}>No classes found.</Text>
        )}
      </ScrollView>

      <Modal visible={joinVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Join Class</Text>
            <Text style={styles.modalSubtitle}>Enter the class code from your instructor.</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Class Code"
              placeholderTextColor={COLORS.gray}
              value={joinCode}
              onChangeText={setJoinCode}
              autoCapitalize="none"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setJoinVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleJoinClass}
                disabled={joining}>
                <Text style={styles.confirmButtonText}>{joining ? 'Joining...' : 'Join'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  filterRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.teal,
    borderRadius: 8,
    paddingVertical: 10,
    gap: 4,
    marginBottom: 16,
  },
  joinButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 10,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardHeader: {
    padding: 14,
  },
  cardTitle: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 8,
  },
  cardLine: {
    color: COLORS.white,
    fontSize: 12.5,
    marginBottom: 3,
  },
  cardLabel: {
    fontWeight: 'bold',
  },
  cardBody: {
    padding: 14,
  },
  scheduleTitle: {
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 6,
  },
  scheduleLine: {
    color: COLORS.navy,
    fontSize: 13,
    marginBottom: 3,
  },
  viewButton: {
    borderWidth: 1,
    borderColor: COLORS.teal,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  viewButtonText: {
    color: COLORS.teal,
    fontWeight: '600',
    fontSize: 13,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.gray,
    marginTop: 20,
  },
  loader: {
    marginTop: 30,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: COLORS.inputBg,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.dark,
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalButton: {
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  cancelButton: {
    backgroundColor: COLORS.border,
  },
  cancelButtonText: {
    color: COLORS.dark,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: COLORS.teal,
  },
  confirmButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
});
