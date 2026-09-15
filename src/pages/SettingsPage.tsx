import React, { useState } from 'react';
import { 
  Settings, 
  Save, 
  RotateCcw, 
  BookOpen, 
  Sliders, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import { useAssessment } from '../context/AssessmentContext';
import { AssessmentConfig } from '../types/config';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';

export const SettingsPage: React.FC = () => {
  const { config, updateConfig, resetConfig } = useAssessment();
  const [formData, setFormData] = useState<AssessmentConfig>(config);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateConfig(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleReset = () => {
    if (window.confirm('Reset all assessment rules to default college regulation settings?')) {
      resetConfig();
      setFormData(config);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 pb-12">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Assessment Configuration & Rules</h2>
          <p className="text-xs text-slate-500">Configure academic marks distribution, lesson limits, and exam conversion weightages</p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            icon={<RotateCcw className="w-4 h-4" />}
            onClick={handleReset}
          >
            Reset Defaults
          </Button>

          <Button
            type="submit"
            variant="primary"
            icon={<Save className="w-4 h-4" />}
            className="shadow-md font-bold"
          >
            Save Configuration
          </Button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-semibold flex items-center gap-2">
          <Check className="w-5 h-5 text-emerald-600" />
          <span>Assessment rules updated successfully! All future mark calculations will use this configuration.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Semester & Lesson Config */}
        <Card title="1. Semester & Syllabus Configuration">
          <div className="space-y-4">
            <Input
              label="Total Lessons in Semester"
              type="number"
              min="1"
              max="10"
              value={formData.semester.totalLessons}
              onChange={e => setFormData({
                ...formData,
                semester: { ...formData.semester, totalLessons: parseInt(e.target.value) || 5 }
              })}
              helperText="Default total syllabus units/lessons in a standard semester course"
            />
          </div>
        </Card>

        {/* Semester Exam Conversion Config */}
        <Card title="2. Semester Examination Weightage">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Semester Exam Raw Max"
              type="number"
              value={formData.semesterExam.rawMaxMarks}
              onChange={e => setFormData({
                ...formData,
                semesterExam: { ...formData.semesterExam, rawMaxMarks: parseInt(e.target.value) || 100 }
              })}
              suffix="marks"
            />
            <Input
              label="Converted Weightage Component"
              type="number"
              value={formData.semesterExam.convertedMaxMarks}
              onChange={e => setFormData({
                ...formData,
                semesterExam: { ...formData.semesterExam, convertedMaxMarks: parseInt(e.target.value) || 60 }
              })}
              suffix="out of 60"
            />
          </div>
          <p className="mt-3 text-xs text-slate-500 italic">
            Semester exam marks will automatically be scaled to this converted weightage (e.g. 100 raw marks converted to 60 marks).
          </p>
        </Card>

        {/* Written Exam Rules */}
        <Card title="3. Written Examination Structure (Midsem)">
          <div className="space-y-6">
            <div>
              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Part A Questions</h5>
              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Marks / Question"
                  type="number"
                  value={formData.writtenExam.partA.marksPerQuestion}
                  onChange={e => setFormData({
                    ...formData,
                    writtenExam: {
                      ...formData.writtenExam,
                      partA: { ...formData.writtenExam.partA, marksPerQuestion: parseInt(e.target.value) || 2 }
                    }
                  })}
                />
                <Input
                  label="Number of Questions"
                  type="number"
                  value={formData.writtenExam.partA.numberOfQuestions}
                  onChange={e => setFormData({
                    ...formData,
                    writtenExam: {
                      ...formData.writtenExam,
                      partA: { ...formData.writtenExam.partA, numberOfQuestions: parseInt(e.target.value) || 10 }
                    }
                  })}
                />
                <Input
                  label="Total Part A Max"
                  type="number"
                  value={formData.writtenExam.partA.totalMax}
                  onChange={e => setFormData({
                    ...formData,
                    writtenExam: {
                      ...formData.writtenExam,
                      partA: { ...formData.writtenExam.partA, totalMax: parseInt(e.target.value) || 20 }
                    }
                  })}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Part B Questions</h5>
              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Number of Questions"
                  type="number"
                  value={formData.writtenExam.partB.numberOfQuestions}
                  onChange={e => setFormData({
                    ...formData,
                    writtenExam: {
                      ...formData.writtenExam,
                      partB: { ...formData.writtenExam.partB, numberOfQuestions: parseInt(e.target.value) || 4 }
                    }
                  })}
                />
                <Input
                  label="Marks / Question"
                  type="number"
                  value={formData.writtenExam.partB.marksPerQuestion}
                  onChange={e => setFormData({
                    ...formData,
                    writtenExam: {
                      ...formData.writtenExam,
                      partB: { ...formData.writtenExam.partB, marksPerQuestion: parseInt(e.target.value) || 10 }
                    }
                  })}
                />
                <Input
                  label="Total Part B Max"
                  type="number"
                  value={formData.writtenExam.partB.totalMax}
                  onChange={e => setFormData({
                    ...formData,
                    writtenExam: {
                      ...formData.writtenExam,
                      partB: { ...formData.writtenExam.partB, totalMax: parseInt(e.target.value) || 40 }
                    }
                  })}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Internal Assessment Rules */}
        <Card title="4. Internal Assessment Component Breakdown">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Assignment Count"
                type="number"
                value={formData.internalAssessment.assignments.count}
                onChange={e => setFormData({
                  ...formData,
                  internalAssessment: {
                    ...formData.internalAssessment,
                    assignments: { ...formData.internalAssessment.assignments, count: parseInt(e.target.value) || 4 }
                  }
                })}
              />
              <Input
                label="Assignments Max Total"
                type="number"
                value={formData.internalAssessment.assignments.totalMax}
                onChange={e => setFormData({
                  ...formData,
                  internalAssessment: {
                    ...formData.internalAssessment,
                    assignments: { ...formData.internalAssessment.assignments, totalMax: parseInt(e.target.value) || 20 }
                  }
                })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <Input
                label="Tutorial Count"
                type="number"
                value={formData.internalAssessment.tutorials.count}
                onChange={e => setFormData({
                  ...formData,
                  internalAssessment: {
                    ...formData.internalAssessment,
                    tutorials: { ...formData.internalAssessment.tutorials, count: parseInt(e.target.value) || 5 }
                  }
                })}
              />
              <Input
                label="Tutorials Max Total"
                type="number"
                value={formData.internalAssessment.tutorials.totalMax}
                onChange={e => setFormData({
                  ...formData,
                  internalAssessment: {
                    ...formData.internalAssessment,
                    tutorials: { ...formData.internalAssessment.tutorials, totalMax: parseInt(e.target.value) || 10 }
                  }
                })}
              />
            </div>

            <div className="pt-3 border-t border-slate-100">
              <Input
                label="Other Internal Activities Max Total"
                type="number"
                value={formData.internalAssessment.otherActivities.totalMax}
                onChange={e => setFormData({
                  ...formData,
                  internalAssessment: {
                    ...formData.internalAssessment,
                    otherActivities: { ...formData.internalAssessment.otherActivities, totalMax: parseInt(e.target.value) || 10 }
                  }
                })}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Save bar */}
      <div className="p-4 bg-slate-900 text-white rounded-xl flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-brand-400" />
          <span className="text-sm font-semibold">Changes affect all new Direct & Indirect calculation workflows</span>
        </div>
        <Button type="submit" variant="primary" icon={<Save className="w-4 h-4" />}>
          Save Configuration
        </Button>
      </div>
    </form>
  );
};
