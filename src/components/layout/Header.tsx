import React from 'react';
import { Menu, Building2, ShieldCheck, UserCheck } from 'lucide-react';
import { useAssessment } from '../../context/AssessmentContext';

interface HeaderProps {
  onOpenMobileNav: () => void;
}

const getGreetingText = () => {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) return 'Good Morning! ☀️';
  if (hour >= 12 && hour < 17) return 'Good Afternoon! 🌤️';
  if (hour >= 17 && hour < 21) return 'Good Evening! 🌙';
  return 'Hello & Welcome! 👋';
};

export const Header: React.FC<HeaderProps> = ({ onOpenMobileNav }) => {
  const { currentPage } = useAssessment();

  const titles: Record<string, { title: string; subtitle?: string }> = {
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

  const currentMeta = titles[currentPage] || titles['staff-center'];

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-4">
        {/* Left Mobile Menu Trigger & Titles */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileNav}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition border border-slate-200"
            aria-label="Open navigation drawer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              {currentMeta.title}
            </h1>
            {currentMeta.subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 font-medium hidden sm:block mt-0.5">
                {currentMeta.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right CIT Institution Info & User Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50/90 border border-amber-300 text-xs font-bold text-amber-900 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <span>Autonomous | NBA & NAAC Accredited</span>
          </div>

          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 font-black text-xs flex items-center justify-center border border-amber-400/40 shadow-sm">
              CIT
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                Faculty Portal
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <div className="text-[10px] text-slate-500 font-medium">Coimbatore Inst. of Tech.</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
