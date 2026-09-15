import React from 'react';
import { Menu, Bell, User, Calculator, Search } from 'lucide-react';
import { useAssessment } from '../../context/AssessmentContext';

interface HeaderProps {
  onOpenMobileNav: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileNav }) => {
  const { currentPage } = useAssessment();

  const titles: Record<string, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Academic Mark Calculator',
      subtitle: 'Calculate and manage student academic marks using Direct and Indirect assessment methods.',
    },
    direct: {
      title: 'Direct Mark Calculation',
      subtitle: 'Compute direct assessment scores using Midsem 1, Midsem 2, and Semester Examination components.',
    },
    indirect: {
      title: 'Indirect Mark Calculation',
      subtitle: 'Calculate assessment marks based on student and course feedback criteria.',
    },
    students: {
      title: 'Student Directory',
      subtitle: 'Manage student records and academic information.',
    },
    history: {
      title: 'Calculation History',
      subtitle: 'Review, filter, and export past mark calculations and assessment reports.',
    },
    settings: {
      title: 'Assessment Configuration',
      subtitle: 'Configure semester lessons, Midsem written/internal marks, and exam conversion rules.',
    },
    'result-detail': {
      title: 'Detailed Assessment Result',
      subtitle: 'Comprehensive breakdown of Midsem components, Semester examination, and Final Direct Mark.',
    },
  };

  const currentMeta = titles[currentPage] || titles.dashboard;

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Left Mobile Menu Trigger & Titles */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileNav}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition"
            aria-label="Open navigation drawer"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {currentMeta.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium hidden sm:block mt-0.5">
              {currentMeta.subtitle}
            </p>
          </div>
        </div>

        {/* Right User / System Info */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200/60 text-xs font-semibold text-slate-600">
            <Calculator className="w-3.5 h-3.5 text-brand-600" />
            <span>Academic Year: 2025-2026</span>
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 font-bold text-xs flex items-center justify-center border border-brand-200">
              FA
            </div>
            <div className="hidden xl:block text-left">
              <div className="text-xs font-bold text-slate-800">Faculty Portal</div>
              <div className="text-[10px] text-slate-500">Department Evaluator</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
