import React from 'react';
import { 
  UserCheck, 
  BookOpen, 
  FileSpreadsheet, 
  Calculator, 
  BrainCircuit, 
  FileCheck2,
  Sparkles,
  Building2,
  ExternalLink
} from 'lucide-react';
import { useAssessment, NavigationPage } from '../../context/AssessmentContext';

interface NavItem {
  id: NavigationPage;
  num: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

export const Sidebar: React.FC = () => {
  const { currentPage, setCurrentPage } = useAssessment();

  const navItems: NavItem[] = [
    {
      id: 'staff-center',
      num: '1',
      label: 'Staff Command Center',
      icon: <UserCheck className="w-5 h-5 text-amber-400" />,
      badge: 'Portal',
    },
    {
      id: 'academic-workspace',
      num: '2',
      label: 'Academic Workspace',
      icon: <BookOpen className="w-5 h-5 text-sky-400" />,
      badge: 'Roster',
    },
    {
      id: 'import-hub',
      num: '3',
      label: 'Assessment Import Hub',
      icon: <FileSpreadsheet className="w-5 h-5 text-emerald-400" />,
      badge: 'Excel Hub',
    },
    {
      id: 'smart-evaluation',
      num: '4',
      label: 'Smart Evaluation Engine',
      icon: <Calculator className="w-5 h-5 text-indigo-400" />,
      badge: 'CO Engine',
    },
    {
      id: 'outcome-intelligence',
      num: '5',
      label: 'Outcome Intelligence',
      icon: <BrainCircuit className="w-5 h-5 text-purple-400" />,
      badge: 'PO Matrix',
    },
    {
      id: 'reports',
      num: '6',
      label: 'Report & Evidence Center',
      icon: <FileCheck2 className="w-5 h-5 text-rose-400" />,
      badge: 'NBA SAR',
    },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col w-64 lg:fixed lg:inset-y-0 bg-slate-950 text-slate-300 z-30 border-r border-slate-800/80 shadow-2xl">
      {/* CIT Brand Header */}
      <div className="p-5 border-b border-slate-800/80 bg-slate-900/60">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-md border border-amber-400/30">
            <img
              src="https://cit.edu.in/themes/img/cit-fav-logo.png"
              alt="CIT Logo"
              className="w-full h-full object-contain"
              onError={(e) => {
                // Fallback icon if image doesn't load offline
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <div>
            <h1 className="text-base font-black text-white tracking-tight leading-tight flex items-center gap-1.5">
              CIT CO–PO System
            </h1>
            <p className="text-[11px] text-amber-400 font-semibold tracking-wide mt-0.5">
              Coimbatore Inst. of Tech.
            </p>
            <div className="text-[10px] text-slate-400 font-medium">
              Autonomous | Est. 1956
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Modules (1 through 6) */}
      <div className="flex-1 py-5 px-3 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center justify-between">
          <span>System Modules</span>
          <span className="text-amber-400 font-mono">6 Modules</span>
        </div>

        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold text-xs transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-brand-600 to-blue-700 text-white shadow-lg shadow-brand-600/25 ring-1 ring-white/20'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-bold shrink-0 ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-white'
                }`}>
                  {item.num}
                </span>
                <span className="text-left leading-tight">{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* CIT Footer Info */}
      <div className="p-4 m-3 rounded-2xl bg-slate-900/80 border border-slate-800/80 text-xs text-slate-400 space-y-1">
        <div className="flex items-center justify-between font-bold text-slate-200">
          <span className="flex items-center gap-1 text-amber-400">
            <Building2 className="w-3.5 h-3.5" /> CIT Coimbatore
          </span>
          <a
            href="https://cit.edu.in/"
            target="_blank"
            rel="noreferrer"
            className="text-[10px] text-blue-400 hover:underline flex items-center gap-0.5"
          >
            cit.edu.in <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          NBA & NAAC Accredited OBE Attainment Framework.
        </p>
      </div>
    </aside>
  );
};
