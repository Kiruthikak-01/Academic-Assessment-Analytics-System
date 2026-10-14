import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  UserPlus, 
  Calculator, 
  MessageSquare, 
  Edit3, 
  GraduationCap, 
  BookOpen, 
  Plus 
} from 'lucide-react';
import { useAssessment } from '../context/AssessmentContext';
import { Student } from '../types/assessment';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';

export const StudentsPage: React.FC = () => {
  const { 
    students, 
    addOrUpdateStudent, 
    startDirectCalcForStudent, 
    startIndirectCalcForStudent 
  } = useAssessment();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Modal Form State
  const [formData, setFormData] = useState<Partial<Student>>({
    name: '',
    registerNumber: '',
    department: 'Artificial Intelligence & Data Science',
    programme: 'B.Tech.',
    semester: 'V',
    section: 'A',
    academicYear: '2025-2026',
    courseCode: 'AD501',
    courseName: 'Deep Learning & Neural Networks',
    facultyName: 'Dr. S. Meenakshi'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setFormData({
      name: '',
      registerNumber: '',
      department: 'Artificial Intelligence & Data Science',
      programme: 'B.Tech.',
      semester: 'V',
      section: 'A',
      academicYear: '2025-2026',
      courseCode: 'AD501',
      courseName: 'Deep Learning & Neural Networks',
      facultyName: 'Dr. S. Meenakshi'
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (student: Student) => {
    setEditingStudent(student);
    setFormData(student);
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = 'Student name is required';
    if (!formData.registerNumber?.trim()) newErrors.registerNumber = 'Register number is required';
    if (!formData.courseCode?.trim()) newErrors.courseCode = 'Course code is required';
    if (!formData.courseName?.trim()) newErrors.courseName = 'Course name is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const studentToSave: Student = {
      id: editingStudent?.id || `std-${Date.now()}`,
      name: formData.name || '',
      registerNumber: formData.registerNumber || '',
      department: formData.department || 'Artificial Intelligence & Data Science',
      programme: formData.programme || 'B.Tech.',
      semester: formData.semester || 'V',
      section: formData.section || 'A',
      academicYear: formData.academicYear || '2025-2026',
      courseCode: formData.courseCode || '',
      courseName: formData.courseName || '',
      facultyName: formData.facultyName || 'Faculty Evaluator'
    };

    addOrUpdateStudent(studentToSave);
    setIsModalOpen(false);
  };

  const departments = Array.from(new Set(students.map(s => s.department)));

  const filteredStudents = students.filter(s => {
    const matchesSearch = 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.registerNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.courseName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDept = selectedDept === 'ALL' || s.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Student Directory</h2>
          <p className="text-xs text-slate-500">Manage student academic records and launch mark calculation workflows</p>
        </div>

        <Button
          variant="primary"
          icon={<UserPlus className="w-4 h-4" />}
          onClick={handleOpenAddModal}
          className="shadow-sm font-bold"
        >
          Add New Student
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1 w-full">
            <Input
              placeholder="Search student by name, register number, course..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              prefix={<Search className="w-4 h-4 text-slate-400" />}
            />
          </div>

          <div className="w-full sm:w-64">
            <Select
              options={[
                { label: 'All Departments', value: 'ALL' },
                ...departments.map(d => ({ label: d, value: d }))
              ]}
              value={selectedDept}
              onChange={e => setSelectedDept(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Students Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                <th className="py-3 px-4">Student Details</th>
                <th className="py-3 px-4">Department & Sem</th>
                <th className="py-3 px-4">Enrolled Course</th>
                <th className="py-3 px-4">Faculty</th>
                <th className="py-3 px-4 text-right">Calculate Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                    No student records found. Click "Add New Student" to register a record.
                  </td>
                </tr>
              ) : (
                filteredStudents.map(student => (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition duration-150">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{student.name}</div>
                      <div className="font-mono text-xs text-brand-600">{student.registerNumber}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <div className="font-medium">{student.department}</div>
                      <div className="text-slate-400">Sem {student.semester} - Sec {student.section} ({student.programme})</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-800">
                      <div className="font-semibold">{student.courseCode}</div>
                      <div className="text-slate-500">{student.courseName}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {student.facultyName}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          icon={<Calculator className="w-3.5 h-3.5 text-brand-600" />}
                          onClick={() => startDirectCalcForStudent(student)}
                        >
                          Direct
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<MessageSquare className="w-3.5 h-3.5 text-sky-600" />}
                          onClick={() => startIndirectCalcForStudent(student)}
                        >
                          Indirect
                        </Button>
                        <button
                          onClick={() => handleOpenEditModal(student)}
                          className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                          title="Edit Student"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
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

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingStudent ? 'Edit Student Details' : 'Register New Student'}
        maxWidth="xl"
      >
        <form onSubmit={handleSaveStudent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Student Name"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              error={errors.name}
              placeholder="e.g. Arun Kumar"
            />
            <Input
              label="Register Number"
              required
              value={formData.registerNumber}
              onChange={e => setFormData({ ...formData, registerNumber: e.target.value })}
              error={errors.registerNumber}
              placeholder="e.g. 23CSE101"
            />
            <Input
              label="Department"
              value={formData.department}
              onChange={e => setFormData({ ...formData, department: e.target.value })}
              placeholder="Artificial Intelligence & Data Science"
            />
            <Input
              label="Programme"
              value={formData.programme}
              onChange={e => setFormData({ ...formData, programme: e.target.value })}
              placeholder="B.E."
            />
            <Input
              label="Semester"
              value={formData.semester}
              onChange={e => setFormData({ ...formData, semester: e.target.value })}
              placeholder="V"
            />
            <Input
              label="Section"
              value={formData.section}
              onChange={e => setFormData({ ...formData, section: e.target.value })}
              placeholder="A"
            />
            <Input
              label="Academic Year"
              value={formData.academicYear}
              onChange={e => setFormData({ ...formData, academicYear: e.target.value })}
              placeholder="2025-2026"
            />
            <Input
              label="Course Code"
              required
              value={formData.courseCode}
              onChange={e => setFormData({ ...formData, courseCode: e.target.value })}
              error={errors.courseCode}
              placeholder="CS501"
            />
            <Input
              label="Course Name"
              required
              value={formData.courseName}
              onChange={e => setFormData({ ...formData, courseName: e.target.value })}
              error={errors.courseName}
              placeholder="Data Structures & Algorithms"
              className="sm:col-span-2"
            />
            <Input
              label="Faculty Name"
              value={formData.facultyName}
              onChange={e => setFormData({ ...formData, facultyName: e.target.value })}
              placeholder="Dr. R. Meenakshi"
              className="sm:col-span-2"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingStudent ? 'Update Record' : 'Save Student'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
