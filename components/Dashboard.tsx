import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { useExpenses } from '../contexts/ExpenseContext';
import { TrendingUp, TrendingDown, DollarSign, Wallet, AlertTriangle, Target } from 'lucide-react';
import { ExpenseCategory } from '../types';
import MoneyJar from './MoneyJar';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6'];

const Dashboard: React.FC = () => {
  const { expenses, settings, walletBalance, bankTransactions } = useExpenses();
  const { currency, monthlyBudget, savingsGoals } = settings;

  // --- Date & Timezone Handling ---
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const currentDay = now.getDate();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Helper to check if date string matches current month (Robust vs Timezones)
  const isCurrentMonth = (dateStr: string) => {
    const [year, month] = dateStr.split('-').map(Number);
    return year === currentYear && (month - 1) === currentMonth;
  };

  // --- Financial Calculations ---

  // 1. Monthly Spending
  const monthlyExpenses = expenses.filter(e => isCurrentMonth(e.date));
  const monthlySpent = monthlyExpenses.reduce((acc, curr) => acc + curr.total, 0);
  const budgetProgress = Math.min((monthlySpent / monthlyBudget) * 100, 100);
  const remainingBudget = monthlyBudget - monthlySpent;

  // 2. Savings Calculation (The Fix)
  // Check if user has deposited money this month
  const monthlyDeposits = bankTransactions
    .filter(t => t.type === 'deposit' && new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
    .reduce((acc, curr) => acc + curr.amount, 0);

  let monthlySaved = 0;
  
  if (monthlyDeposits > 0) {
    // Mode A: Cash Flow (Deposits - Spent)
    // If user tracks income, savings is what's left of that income
    monthlySaved = Math.max(0, monthlyDeposits - monthlySpent);
  } else {
    // Mode B: Budget Pacing (Pro-rated Budget - Spent)
    // "Savings so far" = (Daily Allowance * Days Passed) - Spent
    // This allows the jar to "grow" as days pass if you stay under budget.
    const proRatedBudget = (monthlyBudget / daysInMonth) * currentDay;
    monthlySaved = Math.max(0, proRatedBudget - monthlySpent);
  }

  const yearlySaved = walletBalance; // Net worth logic

  // --- Charts Data ---

  // Category Pie Chart
  const categoryData = Object.values(ExpenseCategory).map(cat => {
    const total = expenses
      .filter(e => e.category === cat)
      .reduce((acc, curr) => acc + curr.total, 0);
    return { name: cat, value: total };
  }).filter(d => d.value > 0);

  // Trend Bar Chart (Last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(now.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const dailyTrendData = last7Days.map(date => {
    const dayTotal = expenses
      .filter(e => e.date === date)
      .reduce((acc, curr) => acc + curr.total, 0);
    return { date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }), amount: dayTotal };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Financial Dashboard</h2>
        <p className="text-slate-500 dark:text-slate-400">Here's what's happening with your money today.</p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Monthly Spend</p>
              <h3 className="text-2xl font-bold mt-1">{currency}{monthlySpent.toFixed(2)}</h3>
            </div>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${budgetProgress > 90 ? 'bg-red-500' : 'bg-indigo-500'}`} 
                style={{ width: `${budgetProgress}%` }}
              ></div>
            </div>
            <p className="text-xs text-slate-500 mt-2">{budgetProgress.toFixed(0)}% of monthly budget</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Remaining Budget</p>
              <h3 className={`text-2xl font-bold mt-1 ${remainingBudget < 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                {currency}{remainingBudget.toFixed(2)}
              </h3>
            </div>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            {remainingBudget < 0 ? 'You have exceeded your budget!' : 'You are on safe track.'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Receipts</p>
              <h3 className="text-2xl font-bold mt-1">{monthlyExpenses.length}</h3>
            </div>
            <div className="p-2 bg-orange-50 dark:bg-orange-900/30 rounded-lg text-orange-600 dark:text-orange-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
           <p className="text-xs text-slate-500 mt-4">Transactions this month</p>
        </div>

         <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Top Category</p>
              <h3 className="text-lg font-bold mt-1 truncate max-w-[120px]">
                {categoryData.length > 0 ? categoryData.sort((a,b) => b.value - a.value)[0].name : 'N/A'}
              </h3>
            </div>
            <div className="p-2 bg-pink-50 dark:bg-pink-900/30 rounded-lg text-pink-600 dark:text-pink-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
           <p className="text-xs text-slate-500 mt-4">Highest spending area</p>
        </div>
      </div>

      {/* Savings Goal Jars */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold flex items-center text-slate-800 dark:text-white">
            <Target className="w-5 h-5 mr-2 text-primary" />
            Savings Tracker
          </h3>
          <span className="text-xs text-gray-500">
            {monthlyDeposits > 0 ? "Based on Income - Expenses" : "Based on Budget Pacing"}
          </span>
        </div>
        
        <div className="flex justify-around items-end py-4">
           <MoneyJar 
              current={monthlySaved} 
              goal={savingsGoals?.monthly || 5000} 
              label="Monthly Goal" 
              currency={currency} 
           />
           <MoneyJar 
              current={yearlySaved} 
              goal={savingsGoals?.yearly || 100000} 
              label="Yearly Goal" 
              currency={currency} 
           />
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending Trend */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-6 text-slate-800 dark:text-slate-100">Weekly Spending Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrendData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#6366f1" fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-6 text-slate-800 dark:text-slate-100">Category Breakdown</h3>
          <div className="h-64 flex items-center justify-center">
             {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                    data={categoryData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    >
                    {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    </Pie>
                    <Tooltip />
                </PieChart>
                </ResponsiveContainer>
             ) : (
                 <div className="text-gray-400 text-center">No expenses recorded yet.</div>
             )}
          </div>
          <div className="flex flex-wrap gap-2 mt-4 justify-center">
            {categoryData.slice(0, 5).map((cat, idx) => (
                <div key={idx} className="flex items-center text-xs text-slate-500">
                    <span className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    {cat.name}
                </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;