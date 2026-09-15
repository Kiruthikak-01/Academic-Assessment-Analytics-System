import React from 'react';
import { 
  LayoutDashboard, 
  Calculator, 
  MessageSquare, 
  GraduationCap, 
  History, 
  Settings, 
  BookOpen, 
  Sparkles,
  FileSpreadsheet
} from 'lucide-react';
import { useAssessment, NavigationPage } from '../../context/AssessmentContext';

interface NavItem {
  id: NavigationPage;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

export const Sidebar: React.FC = () => {
  const { currentPage, setCurrentPage } = useAssessment();

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      id: 'excel-workflow',
      label: 'Excel Calculation',
      icon: <FileSpreadsheet className="w-5 h-5" />,
      badge: 'Excel',
    },
    {
      id: 'direct',
      label: 'Direct Calculation',
      icon: <Calculator className="w-5 h-5" />,
      badge: 'Manual',
    },
    {
      id: 'indirect',
      label: 'Indirect Calculation',
      icon: <MessageSquare className="w-5 h-5" />,
    },
    {
      id: 'students',
      label: 'Student Details',
      icon: <GraduationCap className="w-5 h-5" />,
    },
    {
      id: 'history',
      label: 'Calculation History',
      icon: <History className="w-5 h-5" />,
    },
    {
      id: 'settings',
      label: 'Assessment Settings',
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-slate-900 text-slate-300 z-30 border-r border-slate-800">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-md shadow-brand-600/30">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
            MarkFlow
            <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-400 border border-brand-500/30">
              v1.0
            </span>
          </h1>
          <p className="text-[11px] text-slate-400 font-medium">
            Academic Assessment System
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Main Navigation
        </div>
        {navItems.map((item) => {
          const isActive = currentPage === item.id || (item.id === 'history' && currentPage === 'result-detail');
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-150 group ${
                isActive
                  ? 'bg-brand-600 text-white font-semibold shadow-md shadow-brand-600/20'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Info Box */}
      <div className="p-4 m-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
        <div className="flex items-center gap-2 text-xs font-semibold text-brand-400 mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Configurable Weights</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Direct Assessment: 40% Midsem Aggregate + 60% Semester Examination.
        </p>
      </div>
    </aside>
  );
};
