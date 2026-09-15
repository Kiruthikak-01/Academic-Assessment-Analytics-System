import React, { useState } from 'react';
import { 
  History, 
  Search, 
  Eye, 
  Trash2, 
  Download, 
  FileSpreadsheet, 
  Filter, 
  Calculator, 
  MessageSquare 
} from 'lucide-react';
import { useAssessment } from '../context/AssessmentContext';
import { HistoryRecord } from '../types/assessment';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';

export const HistoryPage: React.FC = () => {
  const { history, navigateToResult, deleteHistoryRecord } = useAssessment();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<'ALL' | 'Direct' | 'Indirect'>('ALL');
  const [selectedSemester, setSelectedSemester] = useState('ALL');

  const semesters = Array.from(new Set(history.map(h => h.semester)));

  const filteredHistory = history.filter(h => {
    const matchesSearch = 
      h.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.registerNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.courseCode.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesMethod = selectedMethod === 'ALL' || h.method === selectedMethod;
    const matchesSem = selectedSemester === 'ALL' || h.semester === selectedSemester;

    return matchesSearch && matchesMethod && matchesSem;
  });

  const exportToCSV = () => {
    const headers = ['ID,Student Name,Register Number,Course Code,Course Name,Semester,Method,Final Mark,Grade,Status,Date'];
    const rows = filteredHistory.map(h => 
      `"${h.id}","${h.studentName}","${h.registerNumber}","${h.courseCode}","${h.courseName}","${h.semester}","${h.method}",${h.finalMark},"${h.grade}","${h.status}","${h.date}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `MarkFlow_Assessment_History_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Calculation History</h2>
          <p className="text-xs text-slate-500">Filter, search, and export previously computed student mark assessments</p>
        </div>

        <Button
          variant="outline"
          icon={<FileSpreadsheet className="w-4 h-4 text-emerald-600" />}
          onClick={exportToCSV}
          className="shadow-sm font-semibold"
        >
          Export CSV History
        </Button>
      </div>

      {/* Filter and Search controls */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <Input
              placeholder="Search student, reg no, course..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              prefix={<Search className="w-4 h-4 text-slate-400" />}
            />
          </div>

          <Select
            label="Assessment Method"
            options={[
              { label: 'All Calculation Methods', value: 'ALL' },
              { label: 'Direct Calculation Method', value: 'Direct' },
              { label: 'Indirect Calculation Method', value: 'Indirect' }
            ]}
            value={selectedMethod}
            onChange={e => setSelectedMethod(e.target.value as any)}
          />

          <Select
            label="Semester Filter"
            options={[
              { label: 'All Semesters', value: 'ALL' },
              ...semesters.map(s => ({ label: `Semester ${s}`, value: s }))
            ]}
            value={selectedSemester}
            onChange={e => setSelectedSemester(e.target.value)}
          />
        </div>
      </Card>

      {/* History Records Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Register No</th>
                <th className="py-3 px-4">Course Details</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Final Mark</th>
                <th className="py-3 px-4">Grade & Status</th>
                <th className="py-3 px-4">Assessment Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500 text-sm">
                    No calculation records matched your search filters.
                  </td>
                </tr>
              ) : (
                filteredHistory.map(record => (
                  <tr key={record.id} className="hover:bg-slate-50/80 transition duration-150">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {record.studentName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-brand-700">
                      {record.registerNumber}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700">
                      <span className="font-bold">{record.courseCode}</span> — {record.courseName} (Sem {record.semester})
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={record.method === 'Direct' ? 'brand' : 'info'} size="sm">
                        {record.method}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-black text-slate-900 text-base">
                      {record.finalMark} <span className="text-xs font-normal text-slate-400">/ 100</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={record.status === 'PASS' ? 'success' : 'danger'}
                        size="sm"
                      >
                        Grade {record.grade} ({record.status})
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {record.date}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Eye className="w-3.5 h-3.5 text-brand-600" />}
                          onClick={() => navigateToResult(record)}
                        >
                          View Breakdown
                        </Button>
                        <button
                          onClick={() => deleteHistoryRecord(record.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          title="Delete history entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
