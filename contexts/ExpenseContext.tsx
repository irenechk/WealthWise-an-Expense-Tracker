import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Expense, UserSettings, User, WishlistItem, Friend, BankTransaction, ChatMessage } from '../types';

interface ExpenseContextType {
  expenses: Expense[];
  addExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  currentUser: User | null;
  login: (username: string, password: string) => boolean;
  signup: (username: string, password: string) => boolean;
  logout: () => void;
  
  // Wallet
  walletBalance: number;
  bankTransactions: BankTransaction[];
  handleBankTransaction: (type: 'deposit' | 'withdraw', amount: number) => void;

  // Wishlist
  wishlist: WishlistItem[];
  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (id: string) => void;
  updateWishlistItem: (id: string, updates: Partial<WishlistItem>) => void;
  updateWishlistPrediction: (id: string, prediction: any) => void;

  // Social
  friends: Friend[];
  addFriend: (name: string) => void;
  splitBill: (friendId: string, amount: number, youPaid: boolean) => void;
  settleUp: (friendId: string) => void;

  // Chat
  chatHistory: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

const DEFAULT_SETTINGS: UserSettings = {
  currency: '₹',
  monthlyBudget: 25000,
  savingsGoals: {
    monthly: 5000,
    yearly: 100000
  },
  darkMode: false,
  alertsEnabled: true
};

export const ExpenseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // --- User Management State ---
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('ww_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedId = localStorage.getItem('ww_current_user_id');
    const allUsers = JSON.parse(localStorage.getItem('ww_users') || '[]');
    return savedId ? allUsers.find((u: User) => u.id === savedId) || null : null;
  });

  // --- Data State ---
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  
  // New Features State
  const [walletBalance, setWalletBalance] = useState(5000);
  const [bankTransactions, setBankTransactions] = useState<BankTransaction[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('ww_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ww_current_user_id', currentUser.id);
      
      // Load user-specific data
      const load = (key: string, setter: any, def: any) => {
          const saved = localStorage.getItem(`ww_${key}_${currentUser.id}`);
          setter(saved ? JSON.parse(saved) : def);
      };

      load('expenses', setExpenses, []);
      load('settings', setSettings, DEFAULT_SETTINGS);
      load('wallet', setWalletBalance, 5000);
      load('bank_tx', setBankTransactions, []);
      load('wishlist', setWishlist, []);
      load('friends', setFriends, []);
      load('chat', setChatHistory, [{ id: '1', sender: 'butler', text: 'Good day! I am your AI Budget Butler. How may I assist your finances today?', timestamp: new Date() }]);

      // Apply theme
      const savedSettings = localStorage.getItem(`ww_settings_${currentUser.id}`);
      const userSettings = savedSettings ? JSON.parse(savedSettings) : DEFAULT_SETTINGS;
      if (userSettings.darkMode) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');

    } else {
      localStorage.removeItem('ww_current_user_id');
      setExpenses([]);
      setSettings(DEFAULT_SETTINGS);
      document.documentElement.classList.remove('dark');
    }
  }, [currentUser]);

  // Save changes helper
  const save = (key: string, data: any) => {
    if (currentUser) localStorage.setItem(`ww_${key}_${currentUser.id}`, JSON.stringify(data));
  };

  useEffect(() => save('expenses', expenses), [expenses, currentUser]);
  useEffect(() => save('settings', settings), [settings, currentUser]);
  useEffect(() => save('wallet', walletBalance), [walletBalance, currentUser]);
  useEffect(() => save('bank_tx', bankTransactions), [bankTransactions, currentUser]);
  useEffect(() => save('wishlist', wishlist), [wishlist, currentUser]);
  useEffect(() => save('friends', friends), [friends, currentUser]);
  useEffect(() => save('chat', chatHistory), [chatHistory, currentUser]);

  useEffect(() => {
    if (settings.darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [settings.darkMode]);

  // --- Actions ---

  const addExpense = (expense: Expense) => {
    setExpenses(prev => [expense, ...prev]);
    setWalletBalance(prev => prev - expense.total); // Deduct from wallet automatically
    setBankTransactions(prev => [{
        id: Date.now().toString(),
        type: 'withdraw',
        amount: expense.total,
        date: new Date().toISOString(),
        description: `Expense: ${expense.storeName}`
    }, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const login = (username: string, password: string): boolean => {
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const signup = (username: string, password: string): boolean => {
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) return false;
    const newUser: User = { id: Date.now().toString(), username, password, joinedDate: new Date().toISOString() };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return true;
  };

  const logout = () => setCurrentUser(null);

  // Feature Actions
  const handleBankTransaction = (type: 'deposit' | 'withdraw', amount: number) => {
      setWalletBalance(prev => type === 'deposit' ? prev + amount : prev - amount);
      setBankTransactions(prev => [{
          id: Date.now().toString(),
          type,
          amount,
          date: new Date().toISOString(),
          description: type === 'deposit' ? 'Manual Deposit' : 'Manual Withdrawal'
      }, ...prev]);
  };

  const addToWishlist = (item: WishlistItem) => setWishlist(prev => [item, ...prev]);
  const removeFromWishlist = (id: string) => setWishlist(prev => prev.filter(i => i.id !== id));
  const updateWishlistItem = (id: string, updates: Partial<WishlistItem>) => {
      setWishlist(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };
  const updateWishlistPrediction = (id: string, prediction: any) => {
      setWishlist(prev => prev.map(item => item.id === id ? { ...item, aiPrediction: prediction } : item));
  };

  const addFriend = (name: string) => {
      setFriends(prev => [...prev, { id: Date.now().toString(), name, owesYou: 0, youOwe: 0, sharedExpenses: 0 }]);
  };

  const splitBill = (friendId: string, amount: number, youPaid: boolean) => {
      setFriends(prev => prev.map(f => {
          if (f.id !== friendId) return f;
          return {
              ...f,
              owesYou: youPaid ? f.owesYou + (amount / 2) : f.owesYou,
              youOwe: !youPaid ? f.youOwe + (amount / 2) : f.youOwe,
              sharedExpenses: f.sharedExpenses + amount
          };
      }));
  };

  const settleUp = (friendId: string) => {
      setFriends(prev => prev.map(f => {
          if (f.id !== friendId) return f;
          return {
              ...f,
              owesYou: 0,
              youOwe: 0
          };
      }));
  };

  const addChatMessage = (msg: ChatMessage) => setChatHistory(prev => [...prev, msg]);

  return (
    <ExpenseContext.Provider value={{ 
        expenses, addExpense, deleteExpense, settings, updateSettings, currentUser, login, signup, logout,
        walletBalance, bankTransactions, handleBankTransaction,
        wishlist, addToWishlist, removeFromWishlist, updateWishlistItem, updateWishlistPrediction,
        friends, addFriend, splitBill, settleUp,
        chatHistory, addChatMessage
    }}>
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (!context) throw new Error('useExpenses must be used within an ExpenseProvider');
  return context;
};