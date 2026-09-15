import React from 'react';

interface ScoreDonutChartProps {
  midsemScore40: number;
  semesterScore60: number;
  finalScore100: number;
  grade: string;
  status: 'PASS' | 'FAIL';
  size?: number;
}

export const ScoreDonutChart: React.FC<ScoreDonutChartProps> = ({
  midsemScore40,
  semesterScore60,
  finalScore100,
  grade,
  status,
  size = 200,
}) => {
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const midsemPercentage = (midsemScore40 / 40) * 40; // max 40% of total
  const semesterPercentage = (semesterScore60 / 60) * 60; // max 60% of total

  const midsemStroke = (midsemScore40 / 100) * circumference;
  const semesterStroke = (semesterScore60 / 100) * circumference;
  const midsemOffset = 0;
  const semesterOffset = -midsemStroke;

  const isPass = status === 'PASS';

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-100 fill-none"
            strokeWidth={strokeWidth}
          />
          {/* Midsem component (out of 40) - Indigo */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-brand-600 fill-none transition-all duration-700 ease-out"
            strokeWidth={strokeWidth}
            strokeDasharray={`${midsemStroke} ${circumference - midsemStroke}`}
            strokeDashoffset={midsemOffset}
            strokeLinecap="round"
          />
          {/* Semester component (out of 60) - Cyan/Teal */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-sky-500 fill-none transition-all duration-700 ease-out"
            strokeWidth={strokeWidth}
            strokeDasharray={`${semesterStroke} ${circumference - semesterStroke}`}
            strokeDashoffset={semesterOffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {finalScore100}
          </span>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            out of 100
          </span>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                isPass
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              Grade {grade}
            </span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 grid grid-cols-2 gap-4 w-full text-xs">
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <div className="w-3 h-3 rounded-full bg-brand-600 shrink-0" />
          <div>
            <div className="font-medium text-slate-500">Midsem Aggregate</div>
            <div className="font-bold text-slate-900">{midsemScore40} / 40 ({Math.round(midsemPercentage)}%)</div>
          </div>
        </div>
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <div className="w-3 h-3 rounded-full bg-sky-500 shrink-0" />
          <div>
            <div className="font-medium text-slate-500">Semester Exam</div>
            <div className="font-bold text-slate-900">{semesterScore60} / 60 ({Math.round(semesterPercentage)}%)</div>
          </div>
        </div>
      </div>
    </div>
  );
};
