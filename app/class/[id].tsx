import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import api from '@/api/axiosConfig';
import { COLORS } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { formatDateLong, formatDateTimeAt, formatTime } from '@/utils/format';
import type { ClassInfo } from './../(tabs)/classes';

type TabKey = 'stream' | 'materials' | 'classmates' | 'attendance';

type Post = {
  id: number;
  message: string;
  created_at: string;
};

type Material = {
  id: number;
  title: string;
  description: string;
  file_type: string;
  posted_at: string;
};

type Classmate = {
  id: number;
  sr_code: string;
  firstname: string;
  middle_initial: string;
  lastname: string;
  email: string;
};

type AttendanceRow = {
  att_date: string;
  time_in: string | null;
  status: string;
  points: number;
};

const TABS: { key: TabKey; label: string }[] = [
  { key: 'stream', label: 'Stream' },
  { key: 'materials', label: 'Materials' },
  { key: 'classmates', label: 'Classmates' },
  { key: 'attendance', label: 'Attendance' },
];

const FILE_ICONS: Record<string, { icon: keyof typeof Ionicons.glyphMap; color: string }> = {
  pdf: { icon: 'document-text', color: '#E94F4F' },
  ppt: { icon: 'easel', color: '#E8842C' },
  doc: { icon: 'document', color: '#2F76F3' },
};

export default function ClassDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { student } = useAuth();

  const [activeTab, setActiveTab] = useState<TabKey>('stream');
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [classmates, setClassmates] = useState<Classmate[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [totalPoints, setTotalPoints] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!student) return;
    try {
      const [classRes, postsRes, materialsRes, classmatesRes, attendanceRes] = await Promise.all([
        api.get(`/api/students/${student.id}/classes`),
        api.get(`/api/classes/${id}/posts`),
        api.get(`/api/classes/${id}/materials`),
        api.get(`/api/classes/${id}/classmates`),
        api.get(`/api/classes/${id}/attendance/${student.id}`),
      ]);
      setClassInfo(classRes.data.classes.find((c: ClassInfo) => String(c.id) === id) ?? null);
      setPosts(postsRes.data.posts);
      setMaterials(materialsRes.data.materials);
      setClassmates(classmatesRes.data.classmates);
      setAttendance(attendanceRes.data.attendance);
      setTotalPoints(attendanceRes.data.totalPoints);
    } catch {
      // network alert is handled by the axios interceptor
    } finally {
      setLoading(false);
    }
  }, [student, id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const notAvailable = (what: string) =>
    Alert.alert(what, `${what} is available on the Trackademic website.`);

  const filteredClassmates = classmates.filter((c) =>
    `${c.lastname} ${c.firstname}`.toLowerCase().includes(search.toLowerCase())
  );

  if (loading || !classInfo) {
    return (
      <View style={[styles.flex, styles.center]}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.teal} />
        ) : (
          <Text style={styles.emptyText}>Class not found.</Text>
        )}
      </View>
    );
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View
        style={[
          styles.headerCard,
          { backgroundColor: classInfo.status === 'Active' ? COLORS.blue : COLORS.lightGray },
        ]}>
        <Text style={styles.headerTitle}>Class Details: {classInfo.class_title}</Text>
        <Text style={styles.headerLine}>Instructor: {classInfo.instructor}</Text>
        <Text style={styles.headerLine}>
          S.Y / Semester: {classInfo.school_year} | {classInfo.semester}
        </Text>
        <Text style={styles.headerLine}>
          Schedule:{' '}
          {classInfo.schedules
            .map((s) => `${s.day_of_week} ${formatTime(s.start_time)} - ${formatTime(s.end_time)}`)
            .join(', ')}
        </Text>
      </View>

      <View style={styles.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tabButton, activeTab === tab.key && styles.tabButtonActive]}
            onPress={() => setActiveTab(tab.key)}>
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'stream' && (
        <>
          <View style={[styles.card, styles.codeCard]}>
            <Text style={styles.codeLabel}>Class Code</Text>
            <Text style={styles.codeValue}>{classInfo.class_code}</Text>
            <View style={styles.codeDivider} />
            <TouchableOpacity style={styles.meetButton} onPress={() => notAvailable('Join Meet')}>
              <Text style={styles.meetButtonText}>Join Meet</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            {posts.length === 0 ? (
              <View style={styles.center}>
                <Ionicons name="chatbubbles-outline" size={40} color={COLORS.lightGray} />
                <Text style={styles.emptyText}>
                  No posts yet. Be the first to share something with your class!
                </Text>
                <TouchableOpacity style={styles.addPostButton} disabled>
                  <Ionicons name="add" size={16} color={COLORS.teal} />
                  <Text style={styles.addPostText}>Add Post (Available Soon)</Text>
                </TouchableOpacity>
              </View>
            ) : (
              posts.map((post) => (
                <View key={post.id} style={styles.postRow}>
                  <Text style={styles.postMessage}>{post.message}</Text>
                  <Text style={styles.postDate}>{formatDateTimeAt(post.created_at)}</Text>
                </View>
              ))
            )}
          </View>
        </>
      )}

      {activeTab === 'materials' && (
        <>
          {materials.map((item) => {
            const file = FILE_ICONS[item.file_type] ?? FILE_ICONS.pdf;
            return (
              <View key={item.id} style={[styles.card, styles.materialCard]}>
                <Ionicons name={file.icon} size={30} color={file.color} />
                <View style={styles.flex}>
                  <Text style={styles.materialTitle}>{item.title}</Text>
                  {!!item.description && (
                    <Text style={styles.materialDescription}>{item.description}</Text>
                  )}
                  <Text style={styles.materialDate}>
                    Date Posted: {formatDateTimeAt(item.posted_at)}
                  </Text>
                  <View style={styles.materialButtons}>
                    <TouchableOpacity
                      style={styles.outlineButton}
                      onPress={() => notAvailable('View File')}>
                      <Text style={styles.outlineButtonText}>View File</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.outlineButton}
                      onPress={() => notAvailable('Download')}>
                      <Text style={styles.outlineButtonText}>Download</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
          {materials.length === 0 && (
            <Text style={styles.emptyText}>No learning materials yet.</Text>
          )}
        </>
      )}

      {activeTab === 'classmates' && (
        <View style={styles.card}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search student..."
            placeholderTextColor={COLORS.gray}
            value={search}
            onChangeText={setSearch}
          />
          {filteredClassmates.map((c) => (
            <View key={c.id} style={styles.classmateRow}>
              <View style={styles.classmateAvatar}>
                <Text style={styles.classmateAvatarText}>
                  {c.firstname[0]}
                  {c.lastname[0]}
                </Text>
              </View>
              <Text style={styles.classmateName}>
                {c.lastname.toUpperCase()}, {c.firstname.toUpperCase()}{' '}
                {c.middle_initial
                  ? `${c.middle_initial.toUpperCase()}${c.middle_initial.length === 1 ? '.' : ''}`
                  : ''}
              </Text>
              <Ionicons name="mail-outline" size={20} color={COLORS.teal} />
            </View>
          ))}
          {filteredClassmates.length === 0 && (
            <Text style={styles.emptyText}>No students found.</Text>
          )}
        </View>
      )}

      {activeTab === 'attendance' && (
        <View style={styles.card}>
          <View style={styles.attendanceInfoRow}>
            <Text style={styles.attendanceInfoLabel}>Sr Code</Text>
            <Text style={styles.attendanceInfoValue}>{student?.sr_code}</Text>
          </View>
          <View style={styles.attendanceInfoRow}>
            <Text style={styles.attendanceInfoLabel}>Name</Text>
            <Text style={styles.attendanceInfoValue}>
              {student?.firstname} {student?.middle_initial}. {student?.lastname}
            </Text>
          </View>

          <Text style={styles.attendanceSheetTitle}>Attendance Sheet</Text>

          <View style={[styles.attRow, styles.attHeaderRow]}>
            <Text style={[styles.attCell, styles.attHeaderCell, styles.attDateCol]}>Date</Text>
            <Text style={[styles.attCell, styles.attHeaderCell, styles.attTimeCol]}>Time In</Text>
            <Text style={[styles.attCell, styles.attHeaderCell, styles.attStatusCol]}>Status</Text>
            <Text style={[styles.attCell, styles.attHeaderCell, styles.attPointsCol]}>Points</Text>
          </View>

          {attendance.map((row, index) => (
            <View key={index} style={styles.attRow}>
              <Text style={[styles.attCell, styles.attDateCol]}>{formatDateLong(row.att_date)}</Text>
              <Text style={[styles.attCell, styles.attTimeCol]}>
                {row.time_in ? formatTime(row.time_in) : ''}
              </Text>
              <Text
                style={[
                  styles.attCell,
                  styles.attStatusCol,
                  { color: row.status === 'Absent' ? COLORS.red : COLORS.teal },
                ]}>
                {row.status}
              </Text>
              <Text style={[styles.attCell, styles.attPointsCol]}>
                -{Math.abs(row.points)}
              </Text>
            </View>
          ))}

          {attendance.length === 0 ? (
            <Text style={styles.emptyText}>No attendance records for this class yet.</Text>
          ) : (
            <View style={[styles.attRow, styles.attFooterRow]}>
              <Text style={[styles.attCell, styles.attFooterLabel]}>Total Points:</Text>
              <Text style={[styles.attCell, styles.attFooterValue]}>{totalPoints}</Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  headerCard: {
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
  },
  headerTitle: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 8,
  },
  headerLine: {
    color: COLORS.white,
    fontSize: 12.5,
    marginBottom: 3,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 14,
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
    fontSize: 12.5,
    color: COLORS.gray,
    fontWeight: '600',
  },
  tabTextActive: {
    color: COLORS.teal,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  codeCard: {
    alignItems: 'center',
  },
  codeLabel: {
    color: COLORS.gray,
    fontSize: 14,
    marginBottom: 4,
  },
  codeValue: {
    color: COLORS.teal,
    fontSize: 30,
    fontWeight: '600',
    marginBottom: 12,
  },
  codeDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    alignSelf: 'stretch',
    marginBottom: 12,
  },
  meetButton: {
    backgroundColor: COLORS.teal,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  meetButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.gray,
    padding: 14,
  },
  addPostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.teal,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    opacity: 0.6,
  },
  addPostText: {
    color: COLORS.teal,
    fontSize: 13,
    fontWeight: '600',
  },
  postRow: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
  },
  postMessage: {
    color: COLORS.dark,
    fontSize: 14,
    marginBottom: 4,
  },
  postDate: {
    color: COLORS.gray,
    fontSize: 12,
  },
  materialCard: {
    flexDirection: 'row',
    gap: 12,
  },
  materialTitle: {
    fontWeight: 'bold',
    color: COLORS.dark,
    fontSize: 14.5,
    marginBottom: 3,
  },
  materialDescription: {
    color: COLORS.navy,
    fontSize: 13,
    marginBottom: 3,
  },
  materialDate: {
    color: COLORS.gray,
    fontSize: 11.5,
    marginBottom: 10,
  },
  materialButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: COLORS.teal,
    borderRadius: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  outlineButtonText: {
    color: COLORS.teal,
    fontSize: 12.5,
    fontWeight: '600',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.dark,
    marginBottom: 12,
  },
  classmateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  classmateAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  classmateAvatarText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 12,
  },
  classmateName: {
    flex: 1,
    color: COLORS.dark,
    fontSize: 13,
    fontWeight: '600',
  },
  attendanceInfoRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderBottomWidth: 0,
  },
  attendanceInfoLabel: {
    width: 90,
    fontWeight: 'bold',
    color: COLORS.dark,
    fontSize: 13,
    padding: 10,
    backgroundColor: COLORS.inputBg,
  },
  attendanceInfoValue: {
    flex: 1,
    color: COLORS.dark,
    fontSize: 13,
    padding: 10,
  },
  attendanceSheetTitle: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: COLORS.dark,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
  },
  attRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderTopWidth: 0,
    alignItems: 'center',
  },
  attHeaderRow: {
    backgroundColor: COLORS.inputBg,
  },
  attCell: {
    fontSize: 11.5,
    color: COLORS.dark,
    paddingVertical: 9,
    paddingHorizontal: 4,
  },
  attHeaderCell: {
    fontWeight: 'bold',
  },
  attDateCol: {
    flex: 1.4,
  },
  attTimeCol: {
    flex: 0.9,
    textAlign: 'center',
  },
  attStatusCol: {
    flex: 1.4,
    textAlign: 'center',
  },
  attPointsCol: {
    flex: 0.6,
    textAlign: 'center',
  },
  attFooterRow: {
    backgroundColor: COLORS.inputBg,
    justifyContent: 'flex-end',
  },
  attFooterLabel: {
    fontWeight: 'bold',
    fontSize: 12.5,
  },
  attFooterValue: {
    fontWeight: 'bold',
    fontSize: 12.5,
    paddingRight: 12,
  },
});
