export enum ExpenseCategory {
  FoodAndDining = 'Food & Dining',
  Grocery = 'Grocery',
  Travel = 'Travel',
  Transport = 'Transport',
  Shopping = 'Shopping',
  Entertainment = 'Entertainment',
  BillsAndUtilities = 'Bills & Utilities',
  Health = 'Health',
  Education = 'Education',
  Other = 'Other',
}

export interface ExpenseItem {
  id: string;
  name: string; // Product name
  quantity: number;
  price: number;
}

export interface Expense {
  id: string;
  storeName: string;
  date: string; // ISO string
  items: ExpenseItem[];
  subtotal: number;
  tax: number;
  total: number;
  category: ExpenseCategory;
  note?: string;
  receiptImage?: string; // Base64
}

export interface UserSettings {
  currency: string;
  monthlyBudget: number;
  savingsGoals: {
    monthly: number;
    yearly: number;
  };
  darkMode: boolean;
  alertsEnabled: boolean;
}

export interface Insight {
  id: string;
  type: 'warning' | 'suggestion' | 'praise';
  message: string;
  relatedCategory?: ExpenseCategory;
}

export interface User {
  id: string;
  username: string;
  password: string; 
  joinedDate: string;
}

// --- New Features ---

export interface WishlistItem {
  id: string;
  name: string;
  currentPrice: number;
  targetPrice: number;
  notes?: string;
  aiPrediction?: {
    trend: 'drop' | 'rise' | 'stable';
    bestTimeToBuy: string;
    advice: string;
  };
}

export interface Friend {
  id: string;
  name: string;
  owesYou: number;
  youOwe: number;
  sharedExpenses: number;
}

export interface BankTransaction {
  id: string;
  type: 'deposit' | 'withdraw';
  amount: number;
  date: string;
  description: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'butler';
  text: string;
  timestamp: Date;
}