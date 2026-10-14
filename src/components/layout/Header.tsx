import React from 'react';
import { Menu, ArrowLeft } from 'lucide-react';
import { useAssessment, NavigationPage } from '../../context/AssessmentContext';
import type { StaffUser } from '../auth/StaffLoginScreen';

interface HeaderProps {
  onOpenMobileNav: () => void;
  currentUser?: StaffUser;
}

// Returns initials from a name, e.g. "Dr. S. Meenakshi" → "SM"
const getInitials = (name: string): string => {
  const parts = name.replace(/^(Dr\.|Prof\.|Mr\.|Mrs\.|Ms\.)\s*/i, '').trim().split(/\s+/);
  return parts
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
};

export const Header: React.FC<HeaderProps> = ({ onOpenMobileNav, currentUser }) => {
  const { currentPage, setCurrentPage } = useAssessment();

  const titles: Record<string, { title: string; subtitle?: string }> = {
    'staff-academic-hub': {
      title: 'Staff & Academic Workspace',
      subtitle: 'Faculty details, assigned courses, class session selector, and enrolled student roster.',
    },
    'staff-center': {
      title: 'Staff Dashboard',
      subtitle: 'Coimbatore Institute of Technology (CIT) OBE System',
    },
    'academic-workspace': {
      title: 'Academic Workspace',
      subtitle: 'Subject, academic year, student year & section selection with enrolled student list.',
    },
    'import-hub': {
      title: 'Assessment Import Hub',
      subtitle: 'Upload, validate, map, and store M1, M2, Assignment, End-Sem & Course Exit Feedback Excel files.',
    },
    'smart-evaluation': {
      title: 'Smart Evaluation Engine',
      subtitle: 'Automated CO % calculation per assessment, Direct CO, Indirect CO, and Final CO attainment.',
    },
    'outcome-intelligence': {
      title: 'Outcome Intelligence',
      subtitle: 'CO-to-PO/PSO matrix mapping and program outcome attainment rollup calculations.',
    },
    reports: {
      title: 'Report & Evidence Center',
      subtitle: 'Comprehensive calculation audit trail (Register No → CO → PO), SAR reports, and Excel export.',
    },
  };

  const currentMeta = titles[currentPage] || titles['staff-academic-hub'];
  const initials = currentUser ? getInitials(currentUser.name) : 'CIT';

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile Menu Trigger & Page Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileNav}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition border border-slate-200"
            aria-label="Open navigation drawer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {currentMeta.title}
            </h1>
            {currentMeta.subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 font-medium hidden sm:block mt-0.5">
                {currentMeta.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Back Button — visible on all pages except the entry-point staff-academic-hub */}
        {currentPage !== 'staff-academic-hub' && currentPage !== 'staff-center' && (
          <button
            onClick={() => {
              const order: NavigationPage[] = ['staff-academic-hub', 'import-hub', 'smart-evaluation', 'outcome-intelligence', 'reports'];
              const idx = order.indexOf(currentPage);
              const prevPage = idx > 0 ? order[idx - 1] : 'staff-academic-hub';
              setCurrentPage(prevPage);
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100 px-3 py-2 rounded-xl border border-slate-200 transition-all duration-200 ml-2"
            title="Go back to previous module"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back</span>
          </button>
        )}

        {/* Right: User Avatar only (greeting shown in dashboard banner) */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 font-black text-xs flex items-center justify-center border border-amber-400/40 shadow-sm select-none">
            {initials}
          </div>
          {currentUser && (
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[160px]">
                {currentUser.name}
              </div>
              <div className="text-[10px] text-slate-500 font-medium">{currentUser.position}</div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
