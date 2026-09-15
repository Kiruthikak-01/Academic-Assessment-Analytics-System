import { HistoryRecord, Student } from '../types/assessment';
import { AssessmentConfig, defaultConfig } from '../types/config';
import { mockHistoryRecords, mockStudents } from '../data/mockData';

const KEYS = {
  HISTORY: 'markflow_history',
  STUDENTS: 'markflow_students',
  CONFIG: 'markflow_config',
};

export const storageService = {
  // History
  getHistory(): HistoryRecord[] {
    try {
      const data = localStorage.getItem(KEYS.HISTORY);
      return data ? JSON.parse(data) : mockHistoryRecords;
    } catch {
      return mockHistoryRecords;
    }
  },

  saveHistory(records: HistoryRecord[]): void {
    try {
      localStorage.setItem(KEYS.HISTORY, JSON.stringify(records));
    } catch (e) {
      console.error('Failed to save history to storage', e);
    }
  },

  addHistoryRecord(record: HistoryRecord): HistoryRecord[] {
    const history = this.getHistory();
    const updated = [record, ...history.filter(r => r.id !== record.id)];
    this.saveHistory(updated);
    return updated;
  },

  deleteHistoryRecord(id: string): HistoryRecord[] {
    const history = this.getHistory();
    const updated = history.filter(r => r.id !== id);
    this.saveHistory(updated);
    return updated;
  },

  // Students
  getStudents(): Student[] {
    try {
      const data = localStorage.getItem(KEYS.STUDENTS);
      return data ? JSON.parse(data) : mockStudents;
    } catch {
      return mockStudents;
    }
  },

  saveStudents(students: Student[]): void {
    try {
      localStorage.setItem(KEYS.STUDENTS, JSON.stringify(students));
    } catch (e) {
      console.error('Failed to save students', e);
    }
  },

  addOrUpdateStudent(student: Student): Student[] {
    const students = this.getStudents();
    const index = students.findIndex(s => s.id === student.id || s.registerNumber === student.registerNumber);
    let updated: Student[];
    if (index >= 0) {
      updated = [...students];
      updated[index] = student;
    } else {
      updated = [student, ...students];
    }
    this.saveStudents(updated);
    return updated;
  },

  // Configuration
  getConfig(): AssessmentConfig {
    try {
      const data = localStorage.getItem(KEYS.CONFIG);
      return data ? JSON.parse(data) : defaultConfig;
    } catch {
      return defaultConfig;
    }
  },

  saveConfig(config: AssessmentConfig): void {
    try {
      localStorage.setItem(KEYS.CONFIG, JSON.stringify(config));
    } catch (e) {
      console.error('Failed to save config', e);
    }
  },

  resetConfig(): AssessmentConfig {
    this.saveConfig(defaultConfig);
    return defaultConfig;
  }
};
