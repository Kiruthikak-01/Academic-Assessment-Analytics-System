import React from 'react';
import { 
  X, 
  UserCheck, 
  BookOpen, 
  FileSpreadsheet, 
  Calculator, 
  BrainCircuit, 
  FileCheck2,
  Building2
} from 'lucide-react';
import { useAssessment, NavigationPage } from '../../context/AssessmentContext';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {
  const { currentPage, setCurrentPage } = useAssessment();

  if (!isOpen) return null;

  const navItems: { id: NavigationPage; num: string; label: string; icon: React.ReactNode }[] = [
    { id: 'staff-center', num: '1', label: '1. Staff Command Center', icon: <UserCheck className="w-5 h-5 text-amber-400" /> },
    { id: 'academic-workspace', num: '2', label: '2. Academic Workspace', icon: <BookOpen className="w-5 h-5 text-sky-400" /> },
    { id: 'import-hub', num: '3', label: '3. Assessment Import Hub', icon: <FileSpreadsheet className="w-5 h-5 text-emerald-400" /> },
    { id: 'smart-evaluation', num: '4', label: '4. Smart Evaluation Engine', icon: <Calculator className="w-5 h-5 text-indigo-400" /> },
    { id: 'outcome-intelligence', num: '5', label: '5. Outcome Intelligence', icon: <BrainCircuit className="w-5 h-5 text-purple-400" /> },
    { id: 'reports', num: '6', label: '6. Report & Evidence Center', icon: <FileCheck2 className="w-5 h-5 text-rose-400" /> },
  ];

  const handleSelect = (page: NavigationPage) => {
    setCurrentPage(page);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-80 bg-slate-950 text-slate-300 shadow-2xl flex flex-col z-50 border-r border-slate-800">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 border border-amber-400/30">
              <img
                src="https://cit.edu.in/themes/img/cit-fav-logo.png"
                alt="CIT Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">CIT OBE System</h2>
              <p className="text-[10px] text-amber-400 font-medium">Coimbatore Inst. of Tech.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl font-semibold text-xs transition-colors ${
                  isActive
                    ? 'bg-brand-600 text-white font-bold shadow-md'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
          Coimbatore Institute of Technology (CIT)
        </div>
      </div>
    </div>
  );
};
