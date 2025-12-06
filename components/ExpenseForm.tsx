import React, { useState, useRef, useEffect } from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { ExpenseCategory, Expense } from '../types';
import { Camera, Mic, Type, Loader2, Save, Wallet, CheckCircle, MicOff, Sparkles } from 'lucide-react';
import { parseReceiptImage, parseVoiceCommand, analyzeProduct } from '../services/geminiService';

const ExpenseForm: React.FC = () => {
  const { addExpense, settings, expenses } = useExpenses();
  const [activeMode, setActiveMode] = useState<'manual' | 'scan' | 'voice'>('manual');
  const [loading, setLoading] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [productName, setProductName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [total, setTotal] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<ExpenseCategory>(ExpenseCategory.Other);
  const [items, setItems] = useState<{name:string, price:number, quantity:number}[]>([]);

  // Calculate current remaining budget for display
  const currentMonth = new Date().getMonth();
  const monthlySpent = expenses
    .filter(e => new Date(e.date).getMonth() === currentMonth)
    .reduce((acc, curr) => acc + curr.total, 0);
  const remainingBudget = settings.monthlyBudget - monthlySpent;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const resetForm = () => {
    setProductName('');
    setStoreName('');
    setTotal('');
    setDate(new Date().toISOString().split('T')[0]);
    setCategory(ExpenseCategory.Other);
    setItems([]);
    setVoiceText('');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!total) return;

    const amount = parseFloat(total);
    
    // Construct items list. Use parsed items if available, otherwise create one from productName
    const expenseItems = items.length > 0 
        ? items.map(i => ({ ...i, id: Math.random().toString() }))
        : productName 
            ? [{ id: Date.now().toString(), name: productName, quantity: 1, price: amount }]
            : [];

    const newExpense: Expense = {
      id: Date.now().toString(),
      storeName: storeName || (productName ? 'General Store' : 'Unknown Store'),
      date,
      total: amount,
      subtotal: amount, // Simplified
      tax: 0,
      items: expenseItems,
      category,
    };

    addExpense(newExpense);
    
    // Calculate new remaining budget for feedback
    const newRemaining = remainingBudget - amount;
    
    resetForm();
    setSuccessMsg(`Expense added! New Remaining Budget: ${settings.currency}${newRemaining.toFixed(2)}`);
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  const handleAutoFill = async () => {
    if (!productName.trim()) return;
    setLoading(true);
    try {
        const result = await analyzeProduct(productName, settings.currency);
        if (result.estimatedPrice) {
            setTotal(result.estimatedPrice.toString());
        }
        if (result.category) {
             const matchedCategory = Object.values(ExpenseCategory).find(c => c === result.category) || ExpenseCategory.Other;
             setCategory(matchedCategory);
        }
    } catch (error) {
        console.error("Auto-fill failed");
    } finally {
        setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64 = (reader.result as string).split(',')[1];
        const data = await parseReceiptImage(base64);
        
        // Auto-fill form
        setStoreName(data.storeName || 'Unknown Store');
        setTotal(data.total?.toString() || '0');
        setDate(data.date || new Date().toISOString().split('T')[0]);
        if (data.items) setItems(data.items);
        
        // Map AI category to Enum
        const matchedCategory = Object.values(ExpenseCategory).find(c => c === data.category) || ExpenseCategory.Other;
        setCategory(matchedCategory);

        setActiveMode('manual'); // Switch to manual for review
      } catch (err) {
        alert("Failed to analyze receipt. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const startListening = () => {
    if (isRecording) {
      stopListening();
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition not supported in this browser. Please type the command.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = true; // Essential for real-time feedback
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        setIsRecording(true);
        setVoiceText('');
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        interimTranscript += event.results[i][0].transcript;
      }
      setVoiceText(interimTranscript);

      if (event.results[0].isFinal) {
         processVoiceCommand(event.results[0][0].transcript);
         stopListening();
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsRecording(false);
      if (event.error === 'not-allowed') {
        alert("Microphone access denied. Check your browser settings.");
      } else if (event.error === 'no-speech') {
        // Just stop cleanly if no speech detected
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    try {
        recognition.start();
    } catch (e) {
        console.error("Failed to start recognition", e);
    }
  };

  const processVoiceCommand = async (text: string) => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const data = await parseVoiceCommand(text, settings.currency);
      setStoreName(data.storeName || 'Unknown');
      setTotal(data.total?.toString() || '0');
      
      const matchedCategory = Object.values(ExpenseCategory).find(c => c === data.category) || ExpenseCategory.Other;
      setCategory(matchedCategory);
      if(data.date) setDate(data.date);
      if(data.note) setProductName(data.note); // Use note as product name description
      
      setActiveMode('manual'); // Go to review
    } catch (err) {
      alert("Could not understand command. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      
      {/* Budget Status Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg mb-6 flex justify-between items-center animate-fade-in">
        <div>
            <p className="text-indigo-100 text-sm font-medium">Available Budget</p>
            <h2 className="text-3xl font-bold">{settings.currency}{remainingBudget.toFixed(2)}</h2>
        </div>
        <div className="bg-white/20 p-3 rounded-xl">
            <Wallet className="w-8 h-8 text-white" />
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center text-emerald-700 dark:text-emerald-300 animate-fade-in">
            <CheckCircle className="w-5 h-5 mr-3" />
            <span className="font-medium">{successMsg}</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden border border-slate-100 dark:border-slate-700">
        
        {/* Mode Tabs */}
        <div className="flex border-b border-gray-100 dark:border-slate-700">
          <button 
            onClick={() => setActiveMode('manual')}
            className={`flex-1 py-4 flex flex-col items-center justify-center transition-colors ${activeMode === 'manual' ? 'bg-primary/5 text-primary' : 'hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-500'}`}
          >
            <Type className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Manual</span>
          </button>
          <button 
            onClick={() => setActiveMode('scan')}
            className={`flex-1 py-4 flex flex-col items-center justify-center transition-colors ${activeMode === 'scan' ? 'bg-primary/5 text-primary' : 'hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-500'}`}
          >
            <Camera className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Scan Receipt</span>
          </button>
          <button 
            onClick={() => setActiveMode('voice')}
            className={`flex-1 py-4 flex flex-col items-center justify-center transition-colors ${activeMode === 'voice' ? 'bg-primary/5 text-primary' : 'hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-500'}`}
          >
            <Mic className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Voice</span>
          </button>
        </div>

        <div className="p-8">
          {loading ? (
             <div className="flex flex-col items-center justify-center py-12">
               <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
               <p className="text-slate-500 animate-pulse">AI is processing your request...</p>
             </div>
          ) : (
            <>
              {activeMode === 'manual' && (
                <form onSubmit={handleManualSubmit} className="space-y-5">
                  {/* New Product/Item Name Field */}
                  <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500 uppercase">What did you buy?</label>
                      <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                            className="flex-1 px-4 py-3 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 focus:ring-2 focus:ring-primary focus:outline-none text-slate-800 dark:text-white"
                            placeholder="e.g. Starbucks Latte, Netflix"
                        />
                        <button 
                            type="button"
                            onClick={handleAutoFill}
                            disabled={!productName}
                            className="px-4 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl shadow-md hover:shadow-lg disabled:opacity-50 transition-all flex items-center font-medium"
                            title="Auto-fill Price & Category"
                        >
                            <Sparkles className="w-5 h-5 mr-1" />
                            Auto
                        </button>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Amount ({settings.currency})</label>
                      <input 
                        type="number" 
                        required
                        step="0.01"
                        value={total} 
                        onChange={e => setTotal(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 focus:ring-2 focus:ring-primary focus:outline-none text-2xl font-bold text-slate-800 dark:text-white"
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                      <input 
                        type="date" 
                        required
                        value={date} 
                        onChange={e => setDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 focus:ring-2 focus:ring-primary focus:outline-none text-slate-800 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Store / Payee (Optional)</label>
                    <input 
                      type="text" 
                      value={storeName} 
                      onChange={e => setStoreName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 focus:ring-2 focus:ring-primary focus:outline-none text-slate-800 dark:text-white"
                      placeholder="e.g., Starbucks"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Category</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {Object.values(ExpenseCategory).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors border ${
                            category === cat 
                            ? 'bg-primary text-white border-primary' 
                            : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:border-primary'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Items list preview if parsed from receipt */}
                  {items.length > 0 && (
                    <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-xl">
                      <p className="text-xs font-bold text-gray-500 uppercase mb-2">Detailed Items Parsed</p>
                      <ul className="text-sm space-y-1 text-slate-600 dark:text-slate-300">
                        {items.map((item, idx) => (
                          <li key={idx} className="flex justify-between">
                            <span>{item.quantity}x {item.name}</span>
                            <span>{settings.currency}{item.price}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <button 
                    type="submit" 
                    className="w-full py-4 bg-primary hover:bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all active:scale-[0.98] flex items-center justify-center"
                  >
                    <Save className="w-5 h-5 mr-2" />
                    Save Expense
                  </button>
                </form>
              )}

              {activeMode === 'scan' && (
                <div className="text-center py-10 space-y-6">
                  <div className="w-24 h-24 bg-indigo-50 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Camera className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold">Scan or Upload Receipt</h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                    Take a photo of your receipt or upload from gallery. AI will extract details automatically.
                  </p>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="px-8 py-3 bg-slate-900 dark:bg-white dark:text-slate-900 text-white font-semibold rounded-full hover:opacity-90 transition-opacity"
                  >
                    Select Image
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    capture="environment"
                    onChange={handleFileUpload}
                  />
                </div>
              )}

              {activeMode === 'voice' && (
                <div className="text-center py-10 space-y-6">
                  <button 
                    onClick={isRecording ? stopListening : startListening}
                    className={`w-28 h-28 rounded-full flex items-center justify-center mx-auto transition-all duration-300 ${
                      isRecording 
                        ? 'bg-red-500 shadow-lg shadow-red-500/50 scale-110' 
                        : 'bg-primary shadow-lg shadow-indigo-500/30 hover:scale-105'
                    }`}
                  >
                    {isRecording ? <MicOff className="w-10 h-10 text-white animate-pulse" /> : <Mic className="w-10 h-10 text-white" />}
                  </button>
                  
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                        {isRecording ? 'Listening...' : 'Tap to Speak'}
                    </h3>
                    <div className="h-8 mt-2 flex items-center justify-center">
                        {isRecording ? (
                            <p className="text-primary font-medium italic animate-pulse">
                                "{voiceText || 'Say something...'}"
                            </p>
                        ) : (
                            <p className="text-gray-500">Try saying: "Bought a Coffee"</p>
                        )}
                    </div>
                  </div>
                  
                  {/* Fallback Text Input */}
                  <div className="mt-8 pt-6 border-t border-gray-100 dark:border-slate-700">
                    <p className="text-xs text-gray-400 mb-2">OR TYPE COMMAND</p>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            className="flex-1 px-4 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 dark:text-white focus:outline-none focus:border-primary"
                            placeholder="e.g. Lunch"
                            value={voiceText}
                            onChange={(e) => setVoiceText(e.target.value)}
                        />
                         <button 
                            onClick={() => processVoiceCommand(voiceText)}
                            className="bg-primary hover:bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                         >
                            Go
                         </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpenseForm;