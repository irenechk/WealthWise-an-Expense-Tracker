import React from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { User, Shield, Calendar, LogOut, TrendingUp, Wallet } from 'lucide-react';

const Profile: React.FC = () => {
  const { currentUser, expenses, settings, logout } = useExpenses();

  if (!currentUser) return null;

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.total, 0);
  const totalTransactions = expenses.length;
  const joinDate = new Date(currentUser.joinedDate).toLocaleDateString('en-US', { 
    month: 'long', 
    year: 'numeric' 
  });

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      {/* Header Profile Card */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden relative">
        <div className="h-32 bg-gradient-to-r from-primary to-purple-600"></div>
        <div className="px-8 pb-8">
            <div className="relative -mt-16 mb-6">
                <div className="w-32 h-32 rounded-full border-4 border-white dark:border-slate-800 bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center text-white font-bold text-5xl shadow-lg">
                    {currentUser.username.charAt(0).toUpperCase()}
                </div>
            </div>
            
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white">{currentUser.username}</h2>
                    <p className="text-slate-500 dark:text-slate-400 flex items-center mt-1">
                        <Shield className="w-4 h-4 mr-1 text-emerald-500" />
                        Pro Member
                    </p>
                </div>
                <button 
                    onClick={logout}
                    className="px-6 py-2 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-900/20 dark:hover:bg-red-900/40 dark:text-red-400 rounded-full font-medium transition-colors flex items-center"
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                </button>
            </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col items-center text-center">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-full text-indigo-600 dark:text-indigo-400 mb-3">
                  <Wallet className="w-6 h-6" />
              </div>
              <p className="text-sm text-gray-500 uppercase font-semibold">Total Spent</p>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mt-1">
                  {settings.currency}{totalSpent.toFixed(2)}
              </h3>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col items-center text-center">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-full text-emerald-600 dark:text-emerald-400 mb-3">
                  <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-sm text-gray-500 uppercase font-semibold">Transactions</p>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mt-1">
                  {totalTransactions}
              </h3>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col items-center text-center">
              <div className="p-3 bg-orange-50 dark:bg-orange-900/30 rounded-full text-orange-600 dark:text-orange-400 mb-3">
                  <Calendar className="w-6 h-6" />
              </div>
              <p className="text-sm text-gray-500 uppercase font-semibold">Joined</p>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mt-1">
                  {joinDate}
              </h3>
          </div>
      </div>

      {/* Account Info */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-slate-100 dark:border-slate-700">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Account Details</h3>
        <div className="space-y-6">
            <div className="flex justify-between items-center pb-6 border-b border-gray-100 dark:border-slate-700">
                <div>
                    <p className="text-sm font-medium text-gray-500">Username</p>
                    <p className="text-lg font-semibold text-slate-800 dark:text-white">{currentUser.username}</p>
                </div>
                <div className="px-3 py-1 bg-gray-100 dark:bg-slate-700 rounded text-xs font-mono text-gray-500">ID: #{currentUser.id.slice(-6)}</div>
            </div>
             <div className="flex justify-between items-center">
                <div>
                    <p className="text-sm font-medium text-gray-500">Password</p>
                    <p className="text-lg font-semibold text-slate-800 dark:text-white">••••••••</p>
                </div>
                <button className="text-sm text-primary font-semibold hover:underline">Change</button>
            </div>
        </div>
      </div>

    </div>
  );
};

export default Profile;
