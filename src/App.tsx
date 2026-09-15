import React from 'react';
import { AssessmentProvider, useAssessment } from './context/AssessmentContext';
import { Layout } from './components/layout/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { ExcelWorkflowPage } from './pages/ExcelWorkflowPage';
import { DirectCalcPage } from './pages/DirectCalcPage';
import { IndirectCalcPage } from './pages/IndirectCalcPage';
import { StudentsPage } from './pages/StudentsPage';
import { HistoryPage } from './pages/HistoryPage';
import { ResultDetailPage } from './pages/ResultDetailPage';
import { SettingsPage } from './pages/SettingsPage';

const NavigationRouter: React.FC = () => {
  const { currentPage } = useAssessment();

  switch (currentPage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'excel-workflow':
      return <ExcelWorkflowPage />;
    case 'direct':
      return <DirectCalcPage />;
    case 'indirect':
      return <IndirectCalcPage />;
    case 'students':
      return <StudentsPage />;
    case 'history':
      return <HistoryPage />;
    case 'result-detail':
      return <ResultDetailPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
};

export const App: React.FC = () => {
  return (
    <AssessmentProvider>
      <Layout>
        <NavigationRouter />
      </Layout>
    </AssessmentProvider>
  );
};

export default App;
