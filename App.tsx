import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Insights from './components/Insights';
import Settings from './components/Settings';
import Welcome from './components/Welcome';
import Profile from './components/Profile';
import Wallet from './components/Wallet';
import Wishlist from './components/Wishlist';
import SocialMap from './components/SocialMap';
import Butler from './components/Butler';
import { ExpenseProvider, useExpenses } from './contexts/ExpenseContext';

// Inner component to access context
const AppContent: React.FC = () => {
  const { currentUser } = useExpenses();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!currentUser) {
    return <Welcome />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'add':
        return <ExpenseForm />;
      case 'history':
        return <ExpenseList />;
      case 'insights':
        return <Insights />;
      case 'profile':
        return <Profile />;
      case 'settings':
        return <Settings />;
      case 'wallet':
        return <Wallet />;
      case 'wishlist':
        return <Wishlist />;
      case 'social':
        return <SocialMap />;
      case 'butler':
        return <Butler />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <ExpenseProvider>
      <AppContent />
    </ExpenseProvider>
  );
};

export default App;