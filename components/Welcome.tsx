import React, { useState } from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { Zap, ArrowRight, ShieldCheck, UserPlus, LogIn } from 'lucide-react';

const Welcome: React.FC = () => {
  const { login, signup } = useExpenses();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (isLogin) {
      const success = login(username, password);
      if (!success) setError('Invalid username or password');
    } else {
      const success = signup(username, password);
      if (!success) setError('Username already exists');
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] rounded-full bg-primary/10 blur-[100px]"></div>
          <div className="absolute top-[40%] -left-[10%] w-[400px] h-[400px] rounded-full bg-purple-500/10 blur-[100px]"></div>
      </div>

      <div className="max-w-md w-full relative z-10 text-center">
        
        <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-6">
                <Zap className="text-white w-8 h-8" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">WealthWise AI</h1>
            <p className="text-slate-500 text-lg">Your intelligent companion for smarter spending and effortless financial mastery.</p>
        </div>

        <div className="bg-gray-50 dark:bg-slate-800 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-xl transition-all duration-300">
            {/* Toggle Switch */}
            <div className="flex bg-gray-200 dark:bg-slate-700 rounded-xl p-1 mb-6">
                <button 
                  onClick={() => { setIsLogin(true); setError(''); }}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${isLogin ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-800 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                >
                  Sign In
                </button>
                <button 
                  onClick={() => { setIsLogin(false); setError(''); }}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${!isLogin ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-800 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                >
                  Sign Up
                </button>
            </div>

            <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white">
                {isLogin ? 'Welcome Back!' : 'Create Account'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="text-left">
                    <label className="text-xs font-semibold text-gray-500 uppercase ml-1">Username</label>
                    <input 
                        type="text" 
                        placeholder="e.g. johndoe" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary focus:outline-none transition-all dark:text-white mt-1"
                    />
                </div>
                
                <div className="text-left">
                    <label className="text-xs font-semibold text-gray-500 uppercase ml-1">Password</label>
                    <input 
                        type="password" 
                        placeholder="••••••••" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary focus:outline-none transition-all dark:text-white mt-1"
                    />
                </div>

                {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg">
                        {error}
                    </div>
                )}

                <button 
                    type="submit" 
                    className="w-full py-3 bg-primary hover:bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center group mt-4"
                >
                    {isLogin ? (
                        <>
                           Sign In <LogIn className="w-5 h-5 ml-2" />
                        </>
                    ) : (
                        <>
                           Create Account <UserPlus className="w-5 h-5 ml-2" />
                        </>
                    )}
                </button>
            </form>
        </div>

        <div className="flex items-center justify-center text-xs text-gray-400 space-x-2 mt-8">
            <ShieldCheck className="w-4 h-4" />
            <span>Secure & Private. Data stored locally.</span>
        </div>

      </div>
    </div>
  );
};

export default Welcome;