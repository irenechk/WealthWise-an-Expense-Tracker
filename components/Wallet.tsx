import React, { useState } from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, QrCode, CreditCard, Edit2, Check } from 'lucide-react';

const Wallet: React.FC = () => {
  const { walletBalance, bankTransactions, handleBankTransaction, settings, updateSettings, currentUser } = useExpenses();
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<'view' | 'deposit'>('view');
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [newBudget, setNewBudget] = useState(settings.monthlyBudget.toString());

  const handleTransaction = () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) return;
    
    handleBankTransaction('deposit', val);
    setAmount('');
    setMode('view');
  };

  const handleSaveBudget = () => {
      updateSettings({ monthlyBudget: parseFloat(newBudget) });
      setIsEditingBudget(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        
        {/* Wallet Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden h-64 flex flex-col justify-between">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                
                <div className="flex justify-between items-start z-10">
                    <div>
                        <p className="text-indigo-200 font-medium mb-1">Total Balance</p>
                        <h2 className="text-4xl font-bold">{settings.currency}{walletBalance.toFixed(2)}</h2>
                    </div>
                    <CreditCard className="w-8 h-8 text-indigo-200" />
                </div>

                <div className="z-10">
                    <p className="text-indigo-200 text-sm tracking-widest mb-1">ACCOUNT HOLDER</p>
                    <p className="font-semibold text-lg uppercase tracking-wide">{currentUser?.username}</p>
                </div>
            </div>

            {/* Quick Actions & Budget */}
            <div className="space-y-4">
                 <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Monthly Budget</p>
                        {isEditingBudget ? (
                            <div className="flex items-center space-x-2">
                                <input 
                                    type="number" 
                                    value={newBudget}
                                    onChange={(e) => setNewBudget(e.target.value)}
                                    className="w-32 px-2 py-1 border rounded dark:bg-slate-700 dark:text-white"
                                />
                                <button onClick={handleSaveBudget} className="p-1 bg-green-100 text-green-600 rounded">
                                    <Check className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-2">
                                <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{settings.currency}{settings.monthlyBudget}</h3>
                                <button onClick={() => setIsEditingBudget(true)} className="text-gray-400 hover:text-primary">
                                    <Edit2 className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="h-12 w-12 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                        <WalletIcon className="w-6 h-6" />
                    </div>
                </div>

                <div className="w-full">
                    <button 
                        onClick={() => setMode('deposit')}
                        className="w-full flex flex-col items-center justify-center p-6 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/30 rounded-2xl transition-colors text-emerald-600 dark:text-emerald-400"
                    >
                        <div className="bg-white dark:bg-emerald-900 p-3 rounded-full mb-2 shadow-sm">
                            <ArrowDownLeft className="w-6 h-6" />
                        </div>
                        <span className="font-semibold">Deposit Funds</span>
                    </button>
                </div>
            </div>
        </div>

        {/* Transaction Modal Area */}
        {mode === 'deposit' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-indigo-100 dark:border-slate-700 animate-fade-in">
                <h3 className="text-lg font-bold mb-4 capitalize">Deposit Money</h3>
                <div className="flex space-x-4">
                    <input 
                        type="number" 
                        placeholder="Amount" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-transparent text-xl font-bold"
                    />
                    <button 
                        onClick={handleTransaction}
                        className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-600 transition-colors"
                    >
                        Confirm
                    </button>
                    <button 
                        onClick={() => setMode('view')}
                        className="px-6 py-3 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        )}

        {/* QR Code & Recent History */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-lg mb-4 text-slate-800 dark:text-white">Recent Transactions</h3>
                <div className="space-y-4">
                    {bankTransactions.length === 0 ? (
                        <p className="text-gray-400 text-center py-4">No transactions yet.</p>
                    ) : (
                        bankTransactions.slice(0, 5).map(tx => (
                            <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors">
                                <div className="flex items-center space-x-3">
                                    <div className={`p-2 rounded-full ${tx.type === 'deposit' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                                        {tx.type === 'deposit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-800 dark:text-white">{tx.description}</p>
                                        <p className="text-xs text-gray-500">{new Date(tx.date).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <span className={`font-bold ${tx.type === 'deposit' ? 'text-emerald-600' : 'text-red-600'}`}>
                                    {tx.type === 'deposit' ? '+' : '-'}{settings.currency}{tx.amount.toFixed(2)}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col items-center justify-center text-center">
                <h3 className="font-bold text-lg mb-4 text-slate-800 dark:text-white">Receive Money</h3>
                <div className="bg-white p-4 rounded-xl border-2 border-slate-900 mb-4">
                     <QrCode className="w-32 h-32 text-slate-900" />
                </div>
                <p className="text-sm text-gray-500">Scan to pay directly to your<br/>WealthWise Wallet</p>
            </div>
        </div>
    </div>
  );
};

export default Wallet;