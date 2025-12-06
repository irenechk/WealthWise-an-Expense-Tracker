import React, { ReactNode, useState } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  List, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Zap,
  User,
  Wallet,
  ShoppingBag,
  Users,
  Bot
} from 'lucide-react';
import { useExpenses } from '../contexts/ExpenseContext';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { currentUser, logout } = useExpenses();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add', label: 'Add Expense', icon: PlusCircle },
    { id: 'wallet', label: 'My Wallet', icon: Wallet },
    { id: 'wishlist', label: 'Smart Wishlist', icon: ShoppingBag },
    { id: 'social', label: 'Social Spending', icon: Users },
    { id: 'butler', label: 'AI Butler', icon: Bot },
    { id: 'history', label: 'Transactions', icon: List },
    { id: 'insights', label: 'AI Insights', icon: Zap },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 shadow-sm transition-colors duration-200 overflow-y-auto no-scrollbar">
        <div className="p-6 flex items-center justify-center sticky top-0 bg-white dark:bg-slate-800 z-10">
          <div className="flex items-center space-x-2">
            <div className="bg-primary p-2 rounded-lg">
              <Zap className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
              WealthWise
            </h1>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-2 pb-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex items-center w-full px-4 py-3 rounded-xl transition-all duration-200 group ${
                activeTab === item.id 
                  ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary font-semibold' 
                  : 'text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 ${activeTab === item.id ? 'text-primary' : 'group-hover:text-gray-700 dark:group-hover:text-slate-200'}`} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-slate-700 sticky bottom-0 bg-white dark:bg-slate-800">
          <div 
            className="flex items-center mb-4 px-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700/50 p-2 rounded-lg transition-colors"
            onClick={() => handleNavClick('profile')}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center text-white font-bold text-xs">
              {currentUser?.username.charAt(0).toUpperCase()}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium truncate">{currentUser?.username}</p>
              <p className="text-xs text-gray-400">View Profile</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header & Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <header className="md:hidden bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 h-16 flex items-center justify-between px-4 z-20">
            <div className="flex items-center space-x-2">
                <div className="bg-primary p-1.5 rounded-lg">
                    <Zap className="text-white w-5 h-5" />
                </div>
                <h1 className="text-lg font-bold text-slate-800 dark:text-white">WealthWise</h1>
            </div>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-600 dark:text-gray-300">
                {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
        </header>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
            <div className="absolute top-16 left-0 w-full h-[calc(100%-4rem)] bg-white dark:bg-slate-800 z-10 flex flex-col p-4 space-y-2 md:hidden animate-fade-in overflow-y-auto">
                 {navItems.map((item) => (
                    <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center w-full px-4 py-4 rounded-xl transition-all ${
                        activeTab === item.id 
                        ? 'bg-primary/10 text-primary dark:bg-primary/20' 
                        : 'text-gray-500 dark:text-slate-400'
                    }`}
                    >
                    <item.icon className="w-6 h-6 mr-4" />
                    <span className="text-lg">{item.label}</span>
                    </button>
                ))}
                <div className="mt-auto border-t border-gray-200 dark:border-slate-700 pt-4 pb-8">
                    <button onClick={logout} className="flex items-center w-full px-4 py-3 text-red-500">
                        <LogOut className="w-6 h-6 mr-4" />
                        <span className="text-lg">Sign Out</span>
                    </button>
                </div>
            </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative scroll-smooth no-scrollbar">
          <div className="max-w-7xl mx-auto pb-20 md:pb-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;