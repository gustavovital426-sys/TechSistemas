
import React, { useEffect } from 'react';
import { useAppStore } from './hooks/useAppStore';
import ChooseDriverPage from './pages/ChooseDriverPage';
import MyRecordsPage from './pages/MyRecordsPage';
import TripRecordPage from './pages/TripRecordPage';
import RefuelRecordPage from './pages/RefuelRecordPage';
import DashboardPage from './pages/DashboardPage';
import HistoryPage from './pages/HistoryPage';
import Layout from './components/Layout';
import { ADMIN_DRIVERS } from './constants';

const App: React.FC = () => {
  const { page, currentUser, initStore } = useAppStore();

  useEffect(() => {
    initStore();
  }, [initStore]);

  const renderPage = () => {
    if (!currentUser) {
      return <ChooseDriverPage />;
    }

    switch (page) {
      case 'MEUS_REGISTROS':
        return <MyRecordsPage />;
      case 'REGISTRO_VIAGEM':
        return <TripRecordPage />;
      case 'REGISTRO_ABASTECIMENTO':
        return <RefuelRecordPage />;
      case 'DASHBOARD':
        if (ADMIN_DRIVERS.includes(currentUser)) {
          return <DashboardPage />;
        }
        return <MyRecordsPage />; // Fallback for non-admin
      case 'HISTORICO':
        if (ADMIN_DRIVERS.includes(currentUser)) {
          return <HistoryPage />;
        }
        return <MyRecordsPage />; // Fallback for non-admin
      default:
        return <MyRecordsPage />;
    }
  };

  return (
    <div className="bg-slate-100 min-h-screen font-sans">
      {currentUser ? <Layout>{renderPage()}</Layout> : renderPage()}
    </div>
  );
};

export default App;
