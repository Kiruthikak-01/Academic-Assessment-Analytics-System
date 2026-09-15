import React from 'react';
import { 
  X, 
  LayoutDashboard, 
  Calculator, 
  MessageSquare, 
  GraduationCap, 
  History, 
  Settings, 
  BookOpen,
  FileSpreadsheet
} from 'lucide-react';
import { useAssessment, NavigationPage } from '../../context/AssessmentContext';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {
  const { currentPage, setCurrentPage } = useAssessment();

  if (!isOpen) return null;

  const navItems: { id: NavigationPage; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'excel-workflow', label: 'Excel Workflow', icon: <FileSpreadsheet className="w-5 h-5" /> },
    { id: 'direct', label: 'Direct Calculation', icon: <Calculator className="w-5 h-5" /> },
    { id: 'indirect', label: 'Indirect Calculation', icon: <MessageSquare className="w-5 h-5" /> },
    { id: 'students', label: 'Student Details', icon: <GraduationCap className="w-5 h-5" /> },
    { id: 'history', label: 'Calculation History', icon: <History className="w-5 h-5" /> },
    { id: 'settings', label: 'Assessment Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const handleSelect = (page: NavigationPage) => {
    setCurrentPage(page);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-72 bg-slate-900 text-slate-300 shadow-2xl flex flex-col z-50">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">MarkFlow</h2>
              <p className="text-[10px] text-slate-400">Academic Calculator</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium text-sm transition-colors ${
                  isActive
                    ? 'bg-brand-600 text-white font-semibold shadow-md'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
          MarkFlow Academic Assessment System
        </div>
      </div>
    </div>
  );
};
