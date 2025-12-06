import React from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { Moon, Sun, Bell, CreditCard, DollarSign, Target } from 'lucide-react';
import MoneyJar from './MoneyJar';

const Settings: React.FC = () => {
  const { settings, updateSettings, expenses, walletBalance, bankTransactions } = useExpenses();

  // --- Savings Calculation Logic (Synced with Dashboard) ---
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const currentDay = now.getDate();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const isCurrentMonth = (dateStr: string) => {
    const [year, month] = dateStr.split('-').map(Number);
    return year === currentYear && (month - 1) === currentMonth;
  };

  const monthlySpent = expenses
    .filter(e => isCurrentMonth(e.date))
    .reduce((acc, curr) => acc + curr.total, 0);

  const monthlyDeposits = bankTransactions
    .filter(t => t.type === 'deposit' && new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
    .reduce((acc, curr) => acc + curr.amount, 0);

  let monthlySaved = 0;
  if (monthlyDeposits > 0) {
    monthlySaved = Math.max(0, monthlyDeposits - monthlySpent);
  } else {
    // Pro-rated budget pacing
    const proRatedBudget = (settings.monthlyBudget / daysInMonth) * currentDay;
    monthlySaved = Math.max(0, proRatedBudget - monthlySpent);
  }
  
  const yearlySaved = walletBalance;

  const handleGoalChange = (type: 'monthly' | 'yearly', value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      updateSettings({
        savingsGoals: {
          ...settings.savingsGoals,
          [type]: num
        }
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h2>

      {/* Theme Section */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h3 className="text-lg font-semibold mb-4">Appearance</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
                {settings.darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
             </div>
             <span className="font-medium">Dark Mode</span>
          </div>
          <button 
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${settings.darkMode ? 'bg-primary' : 'bg-gray-300'}`}
          >
            <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${settings.darkMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
        </div>
      </div>

      {/* Budget & Currency */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 space-y-6">
        <h3 className="text-lg font-semibold">Financial Preferences</h3>
        
        <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500">Monthly Budget Limit</label>
            <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                    type="number" 
                    value={settings.monthlyBudget}
                    onChange={(e) => updateSettings({ monthlyBudget: parseFloat(e.target.value) })}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-primary focus:outline-none"
                />
            </div>
        </div>

        <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500">Currency Symbol</label>
            <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select 
                    value={settings.currency}
                    onChange={(e) => updateSettings({ currency: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-primary focus:outline-none appearance-none"
                >
                    <option value="₹">₹ INR</option>
                    <option value="$">$ USD</option>
                    <option value="€">€ EUR</option>
                    <option value="£">£ GBP</option>
                </select>
            </div>
        </div>
      </div>

      {/* Savings Goals */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 space-y-6">
        <h3 className="text-lg font-semibold flex items-center">
          <Target className="w-5 h-5 mr-2 text-primary" />
          Savings Goals
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Monthly Goal</label>
              <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 font-bold">{settings.currency}</span>
                  <input 
                      type="number" 
                      value={settings.savingsGoals?.monthly || 5000}
                      onChange={(e) => handleGoalChange('monthly', e.target.value)}
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-primary focus:outline-none"
                  />
              </div>
          </div>
          
          <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Yearly Goal</label>
              <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 font-bold">{settings.currency}</span>
                  <input 
                      type="number" 
                      value={settings.savingsGoals?.yearly || 100000}
                      onChange={(e) => handleGoalChange('yearly', e.target.value)}
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-primary focus:outline-none"
                  />
              </div>
          </div>
        </div>

        {/* Visualization of Goals */}
        <div className="mt-6 pt-6 border-t border-gray-100 dark:border-slate-700">
            <h4 className="text-sm font-semibold text-gray-500 mb-4 text-center">Current Progress Visualization</h4>
            <div className="flex justify-around items-end bg-gray-50 dark:bg-slate-700/30 rounded-2xl p-6 border border-dashed border-gray-200 dark:border-slate-600">
                <MoneyJar 
                    current={monthlySaved} 
                    goal={settings.savingsGoals?.monthly || 5000} 
                    label="Monthly" 
                    currency={settings.currency} 
                />
                <MoneyJar 
                    current={yearlySaved} 
                    goal={settings.savingsGoals?.yearly || 100000} 
                    label="Yearly" 
                    currency={settings.currency} 
                />
            </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h3 className="text-lg font-semibold mb-4">Notifications</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
                <Bell className="w-5 h-5" />
             </div>
             <div>
                <span className="font-medium block">Overspending Alerts</span>
                <span className="text-xs text-gray-500">Get notified when you approach budget limits</span>
             </div>
          </div>
          <button 
            onClick={() => updateSettings({ alertsEnabled: !settings.alertsEnabled })}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${settings.alertsEnabled ? 'bg-primary' : 'bg-gray-300'}`}
          >
            <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${settings.alertsEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
        </div>
      </div>

    </div>
  );
};

export default Settings;