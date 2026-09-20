import React, { useState, useEffect, useCallback } from 'react';

import type {
  AssessmentType,
  ClassSession,
  AssessmentStatusMap,
} from '../types/importHub';

import { importHubService } from '../services/importHubService';
import { useAssessment } from '../context/AssessmentContext';

import { AssessmentHubHome } from '../components/importHub/AssessmentHubHome';
import { AssessmentUploadWizard } from '../components/importHub/AssessmentUploadWizard';
import { AssessmentViewModal } from '../components/importHub/AssessmentViewModal';
import { AssessmentEditModal } from '../components/importHub/AssessmentEditModal';
import { ReplaceConfirmModal } from '../components/importHub/ReplaceConfirmModal';

const DEFAULT_SESSIONS: ClassSession[] = [
  {
    id: 1,
    subject_code: 'CS501',
    subject_name: 'Data Structures & Algorithms',
    academic_year: '2025-26',
    student_year: 3,
    section: 'A',
    department: 'Department of Computer Science & Engineering',
    faculty_name: 'Dr. S. Meenakshi',
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    subject_code: 'CS502',
    subject_name: 'Operating Systems & Kernel Design',
    academic_year: '2025-26',
    student_year: 3,
    section: 'B',
    department: 'Department of Computer Science & Engineering',
    faculty_name: 'Dr. S. Meenakshi',
    created_at: new Date().toISOString(),
  },
  {
    id: 3,
    subject_code: 'IT601',
    subject_name: 'Cloud Computing & Virtualization',
    academic_year: '2025-26',
    student_year: 3,
    section: 'A',
    department: 'Department of Information Technology',
    faculty_name: 'Dr. R. Rajendran',
    created_at: new Date().toISOString(),
  },
  {
    id: 4,
    subject_code: 'IT602',
    subject_name: 'Web Technology & Frameworks',
    academic_year: '2025-26',
    student_year: 3,
    section: 'C',
    department: 'Department of Information Technology',
    faculty_name: 'Dr. R. Rajendran',
    created_at: new Date().toISOString(),
  },
];

export const AssessmentImportHubPage: React.FC = () => {
  const { activeSession } = useAssessment();
  // Session state
  const [sessions, setSessions] = useState<ClassSession[]>(DEFAULT_SESSIONS);
  const [selectedSession, setSelectedSession] = useState<ClassSession | null>(activeSession || DEFAULT_SESSIONS[0]);

  useEffect(() => {
    if (activeSession) {
      setSelectedSession(activeSession);
    }
  }, [activeSession]);

  // Status map of 5 assessment types for active session
  const [statusMap, setStatusMap] = useState<AssessmentStatusMap>({
    M1: { assessment_type: 'M1', status: 'not_uploaded' },
    M2: { assessment_type: 'M2', status: 'not_uploaded' },
    Assignment: { assessment_type: 'Assignment', status: 'not_uploaded' },
    EndSem: { assessment_type: 'EndSem', status: 'not_uploaded' },
    Feedback: { assessment_type: 'Feedback', status: 'not_uploaded' },
  });

  // Active View Mode: 'home' | 'wizard'
  const [viewMode, setViewMode] = useState<'home' | 'wizard'>('home');
  const [targetAssessment, setTargetAssessment] = useState<AssessmentType>('M1');

  // Modals state
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [replaceModalOpen, setReplaceModalOpen] = useState(false);

  // Load sessions on mount
  const fetchSessions = useCallback(async () => {
    try {
      const data = await importHubService.getSessions();
      if (Array.isArray(data) && data.length > 0) {
        setSessions(data);
        if (!selectedSession) {
          setSelectedSession(data[0]);
        }
      } else {
        setSessions(DEFAULT_SESSIONS);
        setSelectedSession(DEFAULT_SESSIONS[0]);
      }
    } catch (err: any) {
      console.warn('Backend API connection fallback:', err);
      setSessions(DEFAULT_SESSIONS);
      if (!selectedSession) {
        setSelectedSession(DEFAULT_SESSIONS[0]);
      }
    }
  }, [selectedSession]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Load assessment statuses when selectedSession changes
  const fetchStatuses = useCallback(async () => {
    if (!selectedSession) return;
    try {
      const data = await importHubService.getStatus(selectedSession.id);
      if (data) {
        setStatusMap(data);
      }
    } catch (err: any) {
      console.warn('Error fetching assessment status:', err);
    }
  }, [selectedSession]);

  useEffect(() => {
    fetchStatuses();
  }, [fetchStatuses]);

  // Launch upload wizard for an assessment
  const handleStartUpload = (assessmentType: AssessmentType) => {
    setTargetAssessment(assessmentType);
    setViewMode('wizard');
  };

  // Launch View Modal
  const handleViewAssessment = (assessmentType: AssessmentType) => {
    setTargetAssessment(assessmentType);
    setViewModalOpen(true);
  };

  // Launch Edit Modal
  const handleEditAssessment = (assessmentType: AssessmentType) => {
    setTargetAssessment(assessmentType);
    setEditModalOpen(true);
  };

  // Launch Replace Modal
  const handleReplaceAssessment = (assessmentType: AssessmentType) => {
    setTargetAssessment(assessmentType);
    setReplaceModalOpen(true);
  };

  return (
    <>
      {viewMode === 'home' ? (
        <AssessmentHubHome
          sessions={sessions}
          selectedSession={selectedSession}
          onSessionSelect={(s) => setSelectedSession(s)}
          onSessionsRefresh={fetchSessions}
          statusMap={statusMap}
          onSelectAssessment={handleStartUpload}
          onViewAssessment={handleViewAssessment}
          onEditAssessment={handleEditAssessment}
          onReplaceAssessment={handleReplaceAssessment}
        />
      ) : (
        selectedSession && (
          <AssessmentUploadWizard
            assessmentType={targetAssessment}
            session={selectedSession}
            onBack={() => setViewMode('home')}
            onSaveSuccess={() => {
              fetchStatuses();
              setViewMode('home');
            }}
          />
        )
      )}

      {/* View Modal */}
      {selectedSession && (
        <AssessmentViewModal
          isOpen={viewModalOpen}
          assessmentType={targetAssessment}
          session={selectedSession}
          onClose={() => setViewModalOpen(false)}
        />
      )}

      {/* Edit Modal */}
      {selectedSession && (
        <AssessmentEditModal
          isOpen={editModalOpen}
          assessmentType={targetAssessment}
          session={selectedSession}
          onClose={() => setEditModalOpen(false)}
          onSaveSuccess={() => {
            fetchStatuses();
          }}
        />
      )}

      {/* Replace Confirmation Modal */}
      <ReplaceConfirmModal
        isOpen={replaceModalOpen}
        assessmentType={targetAssessment}
        onConfirm={() => {
          setReplaceModalOpen(false);
          setViewMode('wizard');
        }}
        onCancel={() => setReplaceModalOpen(false)}
      />
    </>
  );
};
