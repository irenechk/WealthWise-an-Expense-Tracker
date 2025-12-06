import React, { useEffect, useState } from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { generateFinancialInsights } from '../services/geminiService';
import { Insight } from '../types';
import { Lightbulb, AlertOctagon, TrendingUp, Sparkles, Loader2 } from 'lucide-react';

const Insights: React.FC = () => {
  const { expenses, settings } = useExpenses();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      if (expenses.length === 0) return;
      setLoading(true);
      try {
        const rawInsights = await generateFinancialInsights(expenses, settings.monthlyBudget, settings.currency);
        // Map raw JSON to Insight interface with IDs
        const formattedInsights: Insight[] = rawInsights.map((i: any, idx: number) => ({
          id: idx.toString(),
          type: i.type,
          message: i.message,
          relatedCategory: i.relatedCategory
        }));
        setInsights(formattedInsights);
      } catch (e) {
        console.error("Failed to fetch insights");
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, [expenses.length, settings.monthlyBudget]); // Re-run when expenses change significantly

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <header className="text-center space-y-2">
        <div className="inline-block p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg mb-4">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white">AI Financial Advisor</h2>
        <p className="text-slate-500">Personalized insights based on your spending habits.</p>
      </header>

      {/* Manual Money Saving Suggestions (Fixed per requirement) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-100 dark:border-emerald-800 p-6 rounded-2xl">
           <div className="flex items-start space-x-3">
             <div className="bg-emerald-100 dark:bg-emerald-900 p-2 rounded-lg text-emerald-600 dark:text-emerald-300">
               <TrendingUp className="w-6 h-6" />
             </div>
             <div>
               <h4 className="font-bold text-emerald-900 dark:text-emerald-100 mb-1">Standard Saving Tip #1</h4>
               <p className="text-sm text-emerald-800 dark:text-emerald-200">
                 Apply the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings/debt repayment. This structure helps balance enjoying life today while securing your future.
               </p>
             </div>
           </div>
        </div>
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-100 dark:border-emerald-800 p-6 rounded-2xl">
           <div className="flex items-start space-x-3">
             <div className="bg-emerald-100 dark:bg-emerald-900 p-2 rounded-lg text-emerald-600 dark:text-emerald-300">
               <TrendingUp className="w-6 h-6" />
             </div>
             <div>
               <h4 className="font-bold text-emerald-900 dark:text-emerald-100 mb-1">Standard Saving Tip #2</h4>
               <p className="text-sm text-emerald-800 dark:text-emerald-200">
                 Wait 24 hours before making significant non-essential purchases. This "cooling-off" period often eliminates impulse buying and saves money.
               </p>
             </div>
           </div>
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-slate-700 pt-8">
        <h3 className="text-xl font-semibold mb-6 flex items-center">
            Your Monthly Analysis
            {loading && <Loader2 className="ml-2 w-5 h-5 animate-spin text-primary" />}
        </h3>
        
        <div className="space-y-4">
          {expenses.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 dark:bg-slate-800 rounded-2xl border border-dashed border-gray-300 dark:border-slate-600">
                <p className="text-gray-500">Add some expenses to unlock AI insights.</p>
            </div>
          ) : (
            insights.map((insight) => (
              <div 
                key={insight.id} 
                className={`p-5 rounded-xl border flex items-start space-x-4 transition-all hover:scale-[1.01] ${
                    insight.type === 'warning' 
                        ? 'bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/50' 
                        : insight.type === 'praise'
                        ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/50'
                        : 'bg-indigo-50 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-900/50'
                }`}
              >
                <div className={`p-2 rounded-lg ${
                     insight.type === 'warning' ? 'bg-red-100 text-red-600' : 
                     insight.type === 'praise' ? 'bg-blue-100 text-blue-600' : 'bg-indigo-100 text-indigo-600'
                }`}>
                    {insight.type === 'warning' ? <AlertOctagon className="w-5 h-5" /> : <Lightbulb className="w-5 h-5" />}
                </div>
                <div>
                    <h4 className={`font-semibold capitalize mb-1 ${
                        insight.type === 'warning' ? 'text-red-700 dark:text-red-300' : 
                        insight.type === 'praise' ? 'text-blue-700 dark:text-blue-300' : 'text-indigo-700 dark:text-indigo-300'
                    }`}>
                        {insight.type}
                    </h4>
                    <p className="text-slate-700 dark:text-slate-300 text-sm">{insight.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Insights;
