/**
 * departments.ts — Standard department choices for CIT Academic Assessment
 */
export const DEPARTMENTS = [
  'Department of Computer Science & Engineering',
  'Department of Electronics & Communication Engineering',
  'Department of Electrical & Electronics Engineering',
  'Department of Civil Engineering',
  'Department of Artificial Intelligence & Data Science',
  'Department of Mechanical Engineering',
  'Department of Information Technology',
] as const;

export type DepartmentName = (typeof DEPARTMENTS)[number];
