import React, { createContext, useContext, useState, useEffect } from 'react';
import { Student, HistoryRecord } from '../types/assessment';
import { AssessmentConfig } from '../types/config';
import { storageService } from '../services/storageService';
import type { ClassSession } from '../types/importHub';
import type { ConsolidatedCalculationOutput } from '../types/excelWorkflow';

export type NavigationPage = 
  | 'staff-academic-hub'
  | 'staff-center'
  | 'academic-workspace'
  | 'import-hub'
  | 'smart-evaluation'
  | 'outcome-intelligence'
  | 'reports'
  | 'dashboard'
  | 'excel-workflow'
  | 'direct'
  | 'indirect'
  | 'students'
  | 'history'
  | 'settings'
  | 'result-detail';

interface AssessmentContextType {
  currentPage: NavigationPage;
  setCurrentPage: (page: NavigationPage) => void;
  history: HistoryRecord[];
  students: Student[];
  config: AssessmentConfig;
  selectedRecord: HistoryRecord | null;
  setSelectedRecord: (record: HistoryRecord | null) => void;
  activeCalcStudent: Student | null;
  setActiveCalcStudent: (student: Student | null) => void;
  activeSession: ClassSession | null;
  setActiveSession: (session: ClassSession | null) => void;
  consolidatedOutput: ConsolidatedCalculationOutput | null;
  setConsolidatedOutput: (output: ConsolidatedCalculationOutput | null) => void;
  // Actions
  addHistoryRecord: (record: HistoryRecord) => void;
  deleteHistoryRecord: (id: string) => void;
  addOrUpdateStudent: (student: Student) => void;
  updateConfig: (newConfig: AssessmentConfig) => void;
  resetConfig: () => void;
  navigateToResult: (record: HistoryRecord) => void;
  startDirectCalcForStudent: (student?: Student) => void;
  startIndirectCalcForStudent: (student?: Student) => void;
}

const AssessmentContext = createContext<AssessmentContextType | undefined>(undefined);

export const AssessmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<NavigationPage>('staff-academic-hub');
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [config, setConfig] = useState<AssessmentConfig>(storageService.getConfig());
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);
  const [activeCalcStudent, setActiveCalcStudent] = useState<Student | null>(null);
  const [activeSession, setActiveSession] = useState<ClassSession | null>(null);
  const [consolidatedOutput, setConsolidatedOutput] = useState<ConsolidatedCalculationOutput | null>(null);

  useEffect(() => {
    setHistory(storageService.getHistory());
    setStudents(storageService.getStudents());
    setConfig(storageService.getConfig());
  }, []);

  const addHistoryRecord = (record: HistoryRecord) => {
    const updated = storageService.addHistoryRecord(record);
    setHistory(updated);
  };

  const deleteHistoryRecord = (id: string) => {
    const updated = storageService.deleteHistoryRecord(id);
    setHistory(updated);
  };

  const addOrUpdateStudent = (student: Student) => {
    const updated = storageService.addOrUpdateStudent(student);
    setStudents(updated);
  };

  const updateConfig = (newConfig: AssessmentConfig) => {
    storageService.saveConfig(newConfig);
    setConfig(newConfig);
  };

  const resetConfig = () => {
    const reset = storageService.resetConfig();
    setConfig(reset);
  };

  const navigateToResult = (record: HistoryRecord) => {
    setSelectedRecord(record);
    setCurrentPage('result-detail');
  };

  const startDirectCalcForStudent = (student?: Student) => {
    if (student) setActiveCalcStudent(student);
    setCurrentPage('direct');
  };

  const startIndirectCalcForStudent = (student?: Student) => {
    if (student) setActiveCalcStudent(student);
    setCurrentPage('indirect');
  };

  return (
    <AssessmentContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        history,
        students,
        config,
        selectedRecord,
        setSelectedRecord,
        activeCalcStudent,
        setActiveCalcStudent,
        activeSession,
        setActiveSession,
        consolidatedOutput,
        setConsolidatedOutput,
        addHistoryRecord,
        deleteHistoryRecord,
        addOrUpdateStudent,
        updateConfig,
        resetConfig,
        navigateToResult,
        startDirectCalcForStudent,
        startIndirectCalcForStudent,
      }}
    >
      {children}
    </AssessmentContext.Provider>
  );
};

export const useAssessment = () => {
  const context = useContext(AssessmentContext);
  if (!context) {
    throw new Error('useAssessment must be used within an AssessmentProvider');
  }
  return context;
};
