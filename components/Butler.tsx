import React, { useState, useRef, useEffect } from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { Send, Bot, User } from 'lucide-react';
import { chatWithButler } from '../services/geminiService';

const Butler: React.FC = () => {
  const { chatHistory, addChatMessage, expenses, settings, walletBalance } = useExpenses();
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = { id: Date.now().toString(), sender: 'user' as const, text: inputText, timestamp: new Date() };
    addChatMessage(userMsg);
    setInputText('');
    setIsTyping(true);

    // Calculate context data
    const currentMonth = new Date().getMonth();
    const monthlySpent = expenses
        .filter(e => new Date(e.date).getMonth() === currentMonth)
        .reduce((acc, curr) => acc + curr.total, 0);

    const context = {
        expenses: expenses,
        budget: settings.monthlyBudget,
        currency: settings.currency,
        remaining: settings.monthlyBudget - monthlySpent
    };

    const replyText = await chatWithButler(userMsg.text, context);
    
    setIsTyping(false);
    addChatMessage({ 
        id: (Date.now() + 1).toString(), 
        sender: 'butler', 
        text: replyText, 
        timestamp: new Date() 
    });
  };

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] flex flex-col bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden animate-fade-in border border-slate-100 dark:border-slate-700">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center space-x-3 shadow-md">
            <div className="p-2 bg-indigo-500 rounded-full">
                <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
                <h3 className="font-bold">AI Budget Butler</h3>
                <p className="text-xs text-indigo-200">Your personal financial assistant</p>
            </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-slate-900">
            {chatHistory.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mx-2 ${
                            msg.sender === 'user' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-800 text-white'
                        }`}>
                            {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                        </div>
                        <div className={`p-4 rounded-2xl shadow-sm text-sm ${
                            msg.sender === 'user' 
                                ? 'bg-indigo-600 text-white rounded-tr-none' 
                                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-gray-200 rounded-tl-none border border-gray-100 dark:border-slate-700'
                        }`}>
                            {msg.text}
                        </div>
                    </div>
                </div>
            ))}
            {isTyping && (
                <div className="flex justify-start">
                     <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-gray-100 dark:border-slate-700 ml-12">
                        <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                        </div>
                    </div>
                </div>
            )}
            <div ref={bottomRef}></div>
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="p-4 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700">
            <div className="flex space-x-2">
                <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ask me about your budget..."
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-900 focus:ring-2 focus:ring-primary focus:outline-none dark:text-white"
                />
                <button 
                    type="submit"
                    className="p-3 bg-primary hover:bg-indigo-600 text-white rounded-xl transition-colors"
                >
                    <Send className="w-5 h-5" />
                </button>
            </div>
        </form>
    </div>
  );
};

export default Butler;