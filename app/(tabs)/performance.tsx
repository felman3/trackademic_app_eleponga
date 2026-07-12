import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import api from '@/api/axiosConfig';
import AppHeader from '@/components/app-header';
import Dropdown from '@/components/dropdown';
import { COLORS } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';

export type PerformanceRow = {
  class_id: number;
  class_code: string;
  course_name: string;
  school_year: string;
  semester: string;
  classwork_id: number;
  title: string;
  total_items: number;
  score: number | null;
  average: string | null;
};

export default function PerformanceScreen() {
  const { student } = useAuth();

  const [rows, setRows] = useState<PerformanceRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [yearFilter, setYearFilter] = useState('All School Years');
  const [semesterFilter, setSemesterFilter] = useState('All Semesters');
  const [subjectFilter, setSubjectFilter] = useState('All Subjects');

  const loadPerformance = useCallback(async () => {
    if (!student) return;
    try {
      const response = await api.get(`/api/students/${student.id}/performance`);
      setRows(response.data.performance);
    } catch {
      // network alert is handled by the axios interceptor
    } finally {
      setLoading(false);
    }
  }, [student]);

  useFocusEffect(
    useCallback(() => {
      loadPerformance();
    }, [loadPerformance])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPerformance();
    setRefreshing(false);
  };

  const yearOptions = ['All School Years', ...new Set(rows.map((r) => r.school_year))];
  const semesterOptions = ['All Semesters', ...new Set(rows.map((r) => r.semester))];
  const subjectOptions = ['All Subjects', ...new Set(rows.map((r) => r.course_name))];

  const filteredRows = rows.filter(
    (r) =>
      (yearFilter === 'All School Years' || r.school_year === yearFilter) &&
      (semesterFilter === 'All Semesters' || r.semester === semesterFilter) &&
      (subjectFilter === 'All Subjects' || r.course_name === subjectFilter)
  );

  const gradedRows = filteredRows.filter((r) => r.average != null);
  const overallAverage =
    gradedRows.length > 0
      ? (gradedRows.reduce((sum, r) => sum + Number(r.average), 0) / gradedRows.length).toFixed(2)
      : null;

  return (
    <View style={styles.flex}>
      <AppHeader />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <Text style={styles.pageTitle}>My Performance</Text>

        <View style={styles.filterRow}>
          <Dropdown options={yearOptions} value={yearFilter} onSelect={setYearFilter} />
          <Dropdown options={semesterOptions} value={semesterFilter} onSelect={setSemesterFilter} />
        </View>
        <View style={styles.filterRow}>
          <Dropdown options={subjectOptions} value={subjectFilter} onSelect={setSubjectFilter} />
        </View>

        {loading && <ActivityIndicator size="large" color={COLORS.teal} style={styles.loader} />}

        {!loading && (
        <View style={styles.table}>
          <View style={[styles.row, styles.headerRow]}>
            <Text style={[styles.cell, styles.headerCell, styles.codeCol]}>Class Code</Text>
            <Text style={[styles.cell, styles.headerCell, styles.titleCol]}>Classwork Title</Text>
            <Text style={[styles.cell, styles.headerCell, styles.numCol]}>Items</Text>
            <Text style={[styles.cell, styles.headerCell, styles.numCol]}>Score</Text>
            <Text style={[styles.cell, styles.headerCell, styles.numCol]}>Ave</Text>
          </View>

          {filteredRows.map((item) => (
            <View key={item.classwork_id} style={styles.row}>
              <Text style={[styles.cell, styles.codeCol, styles.codeText]}>{item.class_code}</Text>
              <Text style={[styles.cell, styles.titleCol]}>{item.title}</Text>
              <Text style={[styles.cell, styles.numCol]}>{item.total_items}</Text>
              <Text style={[styles.cell, styles.numCol]}>{item.score ?? '-'}</Text>
              <Text style={[styles.cell, styles.numCol]}>
                {item.average != null ? `${item.average}%` : '-'}
              </Text>
            </View>
          ))}

          {filteredRows.length === 0 && (
            <Text style={styles.emptyText}>No classwork records found.</Text>
          )}

          {overallAverage != null && (
            <View style={[styles.row, styles.footerRow]}>
              <Text style={[styles.cell, styles.footerLabel]}>Overall Average</Text>
              <Text style={[styles.cell, styles.footerValue]}>{overallAverage}%</Text>
            </View>
          )}
        </View>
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
  filterRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  table: {
    backgroundColor: COLORS.white,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    alignItems: 'center',
  },
  headerRow: {
    backgroundColor: COLORS.inputBg,
  },
  cell: {
    fontSize: 12,
    color: COLORS.dark,
    paddingVertical: 12,
    paddingHorizontal: 6,
  },
  headerCell: {
    fontWeight: 'bold',
  },
  codeCol: {
    width: 74,
  },
  codeText: {
    color: COLORS.teal,
    fontWeight: '600',
  },
  titleCol: {
    flex: 1,
  },
  numCol: {
    width: 48,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.gray,
    padding: 20,
  },
  loader: {
    marginTop: 30,
  },
  footerRow: {
    backgroundColor: COLORS.inputBg,
    borderBottomWidth: 0,
    justifyContent: 'space-between',
  },
  footerLabel: {
    fontWeight: 'bold',
    fontSize: 13,
  },
  footerValue: {
    fontWeight: 'bold',
    fontSize: 13,
    color: COLORS.teal,
    paddingRight: 12,
  },
});
