import React from 'react';
import { clsx } from 'clsx';
import {
  FileText,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Eye,
  Edit3,
  RefreshCw,
  UploadCloud,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react';

import type {
  AssessmentType,
  ClassSession,
  UploadStatus,
  AssessmentStatusMap,
} from '../../types/importHub';

import { ClassSelectorBar } from './ClassSelectorBar';
import { Button } from '../ui/Button';
import { useAssessment } from '../../context/AssessmentContext';

interface AssessmentHubHomeProps {
  sessions: ClassSession[];
  selectedSession: ClassSession | null;
  onSessionSelect: (session: ClassSession) => void;
  onSessionsRefresh: () => void;
  statusMap: AssessmentStatusMap;
  onSelectAssessment: (assessmentType: AssessmentType) => void;
  onViewAssessment: (assessmentType: AssessmentType) => void;
  onEditAssessment: (assessmentType: AssessmentType) => void;
  onReplaceAssessment: (assessmentType: AssessmentType) => void;
}

interface AssessmentCardDef {
  id: AssessmentType;
  title: string;
  subTitle: string;
  description: string;
  icon: React.ReactNode;
  bgGradient: string;
}

const CARDS: AssessmentCardDef[] = [
  {
    id: 'M1',
    title: 'Midsem 1',
    subTitle: 'Internal Assessment – Midsem 1',
    description: 'Question-wise internal marks breakdown for Midsem 1.',
    icon: <FileSpreadsheet className="w-6 h-6 text-brand-600" />,
    bgGradient: 'from-blue-50/50 to-indigo-50/30',
  },
  {
    id: 'M2',
    title: 'Midsem 2',
    subTitle: 'Internal Assessment – Midsem 2',
    description: 'Question-wise internal marks breakdown for Midsem 2.',
    icon: <FileSpreadsheet className="w-6 h-6 text-violet-600" />,
    bgGradient: 'from-purple-50/50 to-violet-50/30',
  },
  {
    id: 'Assignment',
    title: 'Assignment',
    subTitle: 'Assignment Assessment',
    description: 'Continuous evaluation and assignment scores per student.',
    icon: <FileText className="w-6 h-6 text-amber-600" />,
    bgGradient: 'from-amber-50/50 to-orange-50/30',
  },
  {
    id: 'EndSem',
    title: 'End Semester',
    subTitle: 'End Semester Examination',
    description: 'Final end semester exam marks or grade points.',
    icon: <Layers className="w-6 h-6 text-emerald-600" />,
    bgGradient: 'from-emerald-50/50 to-teal-50/30',
  },
  {
    id: 'Feedback',
    title: 'Course Exit Feedback',
    subTitle: 'Course Exit Survey',
    description: 'Student exit feedback survey ratings (Weak, Medium, Strong per CO).',
    icon: <Sparkles className="w-6 h-6 text-rose-600" />,
    bgGradient: 'from-rose-50/50 to-pink-50/30',
  },
];

export const AssessmentHubHome: React.FC<AssessmentHubHomeProps> = ({
  sessions,
  selectedSession,
  onSessionSelect,
  onSessionsRefresh,
  statusMap,
  onSelectAssessment,
  onViewAssessment,
  onEditAssessment,
  onReplaceAssessment,
}) => {
  const { setCurrentPage } = useAssessment();

  // Count how many assessments are validated or replaced
  const validatedCount = Object.values(statusMap).filter(
    (entry) => entry && (entry.status === 'validated' || entry.status === 'replaced')
  ).length;

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Member 2 — Module 3: Assessment Import Hub
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Excel Ingestion & Validation Hub
            </h1>
          </div>

          <div className="flex items-center gap-4 bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 backdrop-blur-xs">
            <div className="text-center px-4 border-r border-slate-700">
              <div className="text-3xl font-black text-brand-400">{validatedCount} / 5</div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Uploaded & Validated</div>
            </div>
            <div className="text-center px-4">
              <div className="text-xl font-bold text-emerald-400">
                {selectedSession ? `${selectedSession.subject_code}` : 'No Class'}
              </div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                {selectedSession ? `Sec ${selectedSession.section} (Yr ${selectedSession.student_year})` : 'Select Session'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Class Session Selector */}
      <ClassSelectorBar
        sessions={sessions}
        selectedSession={selectedSession}
        onSessionSelect={onSessionSelect}
        onSessionsRefresh={onSessionsRefresh}
        studentCount={selectedSession ? 60 : 0}
      />

      {/* Primary Question Section */}
      <div className="pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              What assessment do you want to upload?
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Select an assessment card to launch its dedicated upload, mapping, preview, and validation wizard.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            {validatedCount} of 5 Assessments Completed
          </div>
        </div>

        {/* 5 Assessment Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CARDS.map((card) => {
            const entry = statusMap[card.id];
            const status: UploadStatus = entry ? entry.status : 'not_uploaded';
            const isValidated = status === 'validated' || status === 'replaced';
            const isFailed = status === 'validation_failed';
            const totalRows = entry?.total_rows || entry?.valid_rows || 0;
            const updatedDate = entry?.uploaded_at ? new Date(entry.uploaded_at).toLocaleDateString() : null;

            return (
              <div
                key={card.id}
                className={clsx(
                  'bg-white rounded-2xl border transition-all duration-200 hover:shadow-lg flex flex-col justify-between overflow-hidden group',
                  isValidated ? 'border-emerald-300 ring-1 ring-emerald-200/50' : isFailed ? 'border-rose-300 ring-1 ring-rose-200/50' : 'border-slate-200 hover:border-brand-300'
                )}
              >
                {/* Card Header */}
                <div className={clsx('p-6 bg-gradient-to-br border-b border-slate-100', card.bgGradient)}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-200/80 flex items-center justify-center shrink-0">
                      {card.icon}
                    </div>

                    {/* Status Badge */}
                    {isValidated ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Validated
                      </span>
                    ) : isFailed ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 shadow-2xs">
                        Validation Failed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Not Uploaded
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">{card.subTitle}</p>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {card.description}
                  </p>

                  {isValidated && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between font-semibold">
                        <span>Students Processed:</span>
                        <span className="text-emerald-700">{totalRows > 0 ? `${totalRows} Students` : '60 Students'}</span>
                      </div>
                      {updatedDate && (
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>Last Updated:</span>
                          <span>{updatedDate}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="pt-2">
                    {!isValidated ? (
                      <button
                        onClick={() => onSelectAssessment(card.id)}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm bg-brand-600 text-white hover:bg-brand-700 shadow-md shadow-brand-600/20 transition-all"
                      >
                        <UploadCloud className="w-4 h-4" />
                        Upload {card.title}
                        <ArrowRight className="w-4 h-4 ml-auto" />
                      </button>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => onViewAssessment(card.id)}
                          className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          View
                        </button>
                        <button
                          onClick={() => onEditAssessment(card.id)}
                          className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/60 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                          Edit
                        </button>
                        <button
                          onClick={() => onReplaceAssessment(card.id)}
                          className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200/60 transition"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-indigo-600" />
                          Replace
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Next Module Navigation */}
        <div className="mt-8 p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center justify-end">
          <Button
            onClick={() => setCurrentPage('smart-evaluation')}
            className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2"
          >
            Next
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
};
