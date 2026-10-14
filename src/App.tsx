import React, { useState } from 'react';
import { AssessmentProvider, useAssessment } from './context/AssessmentContext';
import { Layout } from './components/layout/Layout';

import { CITPreloader } from './components/auth/CITPreloader';
import { StaffLoginScreen, StaffUser } from './components/auth/StaffLoginScreen';

import { StaffAcademicHubPage } from './pages/StaffAcademicHubPage';
import { StaffCommandCenterPage } from './pages/StaffCommandCenterPage';
import { AcademicWorkspacePage } from './pages/AcademicWorkspacePage';
import { AssessmentImportHubPage } from './pages/AssessmentImportHubPage';
import { SmartEvaluationEnginePage } from './pages/SmartEvaluationEnginePage';
import { OutcomeIntelligencePage } from './pages/OutcomeIntelligencePage';
import { ReportEvidenceCenterPage } from './pages/ReportEvidenceCenterPage';

interface NavigationRouterProps {
  currentUser: StaffUser;
  onLogout: () => void;
}

const NavigationRouter: React.FC<NavigationRouterProps> = ({ currentUser, onLogout }) => {
  const { currentPage } = useAssessment();

  switch (currentPage) {
    case 'staff-academic-hub':
      return <StaffAcademicHubPage currentUser={currentUser} onLogout={onLogout} />;
    case 'staff-center':
      return <StaffAcademicHubPage currentUser={currentUser} onLogout={onLogout} />;
    case 'academic-workspace':
      return <StaffAcademicHubPage currentUser={currentUser} onLogout={onLogout} />;
    case 'import-hub':
      return <AssessmentImportHubPage />;
    case 'smart-evaluation':
      return <SmartEvaluationEnginePage />;
    case 'outcome-intelligence':
      return <OutcomeIntelligencePage />;
    case 'reports':
      return <ReportEvidenceCenterPage />;
    default:
      return <StaffAcademicHubPage currentUser={currentUser} onLogout={onLogout} />;
  }
};

export const AppContent: React.FC = () => {
  const [isPreloading, setIsPreloading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<StaffUser | null>(null);

  if (isPreloading) {
    return <CITPreloader onComplete={() => setIsPreloading(false)} durationMs={7000} />;
  }

  if (!isAuthenticated || !currentUser) {
    return (
      <StaffLoginScreen
        onLogin={(user) => {
          setCurrentUser(user);
          setIsAuthenticated(true);
        }}
      />
    );
  }

  return (
    <Layout currentUser={currentUser}>
      <NavigationRouter
        currentUser={currentUser}
        onLogout={() => {
          setIsAuthenticated(false);
          setCurrentUser(null);
        }}
      />
    </Layout>
  );
};

export const App: React.FC = () => {
  return (
    <AssessmentProvider>
      <AppContent />
    </AssessmentProvider>
  );
};

export default App;
