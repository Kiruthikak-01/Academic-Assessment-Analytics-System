import React from 'react';
import { clsx } from 'clsx';
import { ChevronDown } from 'lucide-react';
import type { ColumnMapping, AssessmentType } from '../../types/importHub';

interface ColumnMappingTableProps {
  excelColumns: string[];
  mapping: ColumnMapping;
  assessmentType: AssessmentType;
  onChange: (newMapping: ColumnMapping) => void;
}

// System fields available for mapping
function getSystemFields(assessmentType: AssessmentType): { value: string; label: string }[] {
  const base = [{ value: 'register_no', label: 'Register Number' }];
  const cos = [1, 2, 3, 4, 5];

  if (assessmentType === 'Feedback') {
    return [
      ...base,
      ...cos.flatMap((n) => [
        { value: `co${n}_response`, label: `CO${n} Response (1/2/3 or Weak/Medium/Strong)` },
      ]),
    ];
  }

  // M1, M2, Assignment, EndSem
  return [
    ...base,
    { value: 'student_name', label: 'Student Name (optional)' },
    ...cos.flatMap((n) => [
      { value: `co${n}_obtained`, label: `CO${n} Marks Obtained` },
      { value: `co${n}_allocated`, label: `CO${n} Marks Allocated / Max` },
    ]),
    { value: '__ignore__', label: '— Ignore this column —' },
  ];
}

export const ColumnMappingTable: React.FC<ColumnMappingTableProps> = ({
  excelColumns,
  mapping,
  assessmentType,
  onChange,
}) => {
  const systemFields = getSystemFields(assessmentType);
  const mappedSystemFields = Object.values(mapping).filter((v) => v && v !== '__ignore__');

  const handleChange = (excelCol: string, systemField: string) => {
    onChange({ ...mapping, [excelCol]: systemField });
  };

  // Detect duplicates in mapping (same system field mapped twice)
  const fieldCounts: Record<string, number> = {};
  mappedSystemFields.forEach((f) => {
    fieldCounts[f] = (fieldCounts[f] || 0) + 1;
  });
  const hasDuplicates = Object.values(fieldCounts).some((c) => c > 1);

  return (
    <div className="space-y-3">
      {hasDuplicates && (
        <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          ⚠ Some system fields are mapped to more than one Excel column. Please fix before validating.
        </div>
      )}

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="min-w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="py-2 px-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-1/2">
                Excel Column
              </th>
              <th className="py-2 px-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-1/2">
                Maps To (System Field)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {excelColumns.map((col) => {
              const selectedVal = mapping[col] || '';
              const isDuplicate =
                selectedVal && selectedVal !== '__ignore__' && fieldCounts[selectedVal] > 1;
              return (
                <tr key={col} className={clsx('hover:bg-slate-50/60', isDuplicate && 'bg-amber-50/30')}>
                  <td className="py-2.5 px-4">
                    <span className="font-mono text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-xs">
                      {col}
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="relative">
                      <select
                        className={clsx(
                          'w-full appearance-none bg-white border rounded-lg pl-3 pr-8 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition',
                          isDuplicate
                            ? 'border-amber-400 ring-1 ring-amber-300'
                            : selectedVal && selectedVal !== '__ignore__'
                            ? 'border-emerald-300'
                            : 'border-slate-300'
                        )}
                        value={selectedVal}
                        onChange={(e) => handleChange(col, e.target.value)}
                      >
                        <option value="">— Not mapped —</option>
                        {systemFields.map((sf) => (
                          <option key={sf.value} value={sf.value}>
                            {sf.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400">
        Auto-detected mappings are pre-filled. Review and adjust before validating.
      </p>
    </div>
  );
};
