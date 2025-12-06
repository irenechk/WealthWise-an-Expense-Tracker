import React, { useState } from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { ShoppingBag, TrendingDown, TrendingUp, Minus, Plus, Loader2, Sparkles, Bell, RefreshCw } from 'lucide-react';
import { predictPriceTrend, analyzeProduct } from '../services/geminiService';
import { WishlistItem } from '../types';

const Wishlist: React.FC = () => {
  const { wishlist, addToWishlist, removeFromWishlist, updateWishlistPrediction, updateWishlistItem, settings } = useExpenses();
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemTarget, setNewItemTarget] = useState('');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isEstimating, setIsEstimating] = useState(false);
  const [isCheckingPrices, setIsCheckingPrices] = useState(false);

  const handleAdd = () => {
      if (!newItemName || !newItemPrice) return;
      const price = parseFloat(newItemPrice);
      // Use user target or default to 10% less
      const target = newItemTarget ? parseFloat(newItemTarget) : price * 0.9;
      
      const newItem: WishlistItem = {
          id: Date.now().toString(),
          name: newItemName,
          currentPrice: price,
          targetPrice: target,
      };
      addToWishlist(newItem);
      setNewItemName('');
      setNewItemPrice('');
      setNewItemTarget('');
  };

  const handleEstimatePrice = async () => {
      if (!newItemName) return;
      setIsEstimating(true);
      try {
          const result = await analyzeProduct(newItemName, settings.currency);
          if (result.estimatedPrice) {
              setNewItemPrice(result.estimatedPrice.toString());
              // Auto-set a target suggestion
              setNewItemTarget((result.estimatedPrice * 0.9).toFixed(2));
          }
      } catch (e) {
          console.error("Price estimation failed");
      } finally {
          setIsEstimating(false);
      }
  };

  const analyzeItem = async (id: string, name: string, price: number) => {
      setLoadingId(id);
      try {
          const prediction = await predictPriceTrend(name, price, settings.currency);
          updateWishlistPrediction(id, prediction);
      } catch (e) {
          alert("Could not analyze item.");
      } finally {
          setLoadingId(null);
      }
  };

  // Simulate a price checker since we don't have a real backend scraper
  const handleCheckPrices = () => {
      setIsCheckingPrices(true);
      setTimeout(() => {
          wishlist.forEach(item => {
              // Simulate random price fluctuation: -20% to +5%
              const changePercent = (Math.random() * 0.25) - 0.20; 
              const newPrice = item.currentPrice * (1 + changePercent);
              
              // Only update price, don't change target
              updateWishlistItem(item.id, { currentPrice: parseFloat(newPrice.toFixed(2)) });
          });
          setIsCheckingPrices(false);
      }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Smart Wishlist</h2>
                <p className="text-slate-500">Track prices and get AI predictions on the best time to buy.</p>
            </div>
            <button 
                onClick={handleCheckPrices}
                disabled={isCheckingPrices || wishlist.length === 0}
                className="flex items-center justify-center px-4 py-2 bg-indigo-50 dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 rounded-xl font-medium transition-all hover:bg-indigo-100 dark:hover:bg-slate-600 disabled:opacity-50"
            >
                <RefreshCw className={`w-5 h-5 mr-2 ${isCheckingPrices ? 'animate-spin' : ''}`} />
                {isCheckingPrices ? 'Checking...' : 'Check Price Updates'}
            </button>
        </header>

        {/* Add Item Form */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 space-y-4">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300">Add New Item</h3>
            <div className="flex flex-col md:flex-row gap-4 items-start">
                <div className="flex-[2] w-full flex gap-2">
                    <input 
                        type="text" 
                        placeholder="Product Name (e.g. Sony WH-1000XM5)" 
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-primary focus:outline-none dark:text-white"
                    />
                    <button
                        onClick={handleEstimatePrice}
                        disabled={!newItemName || isEstimating}
                        className="px-3 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl shadow-md hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center min-w-[3rem]"
                        title="Auto-detect Price with AI"
                    >
                        {isEstimating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    </button>
                </div>
                
                <div className="flex flex-1 gap-2 w-full">
                    <input 
                        type="number" 
                        placeholder="Current" 
                        value={newItemPrice}
                        onChange={(e) => setNewItemPrice(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-primary focus:outline-none dark:text-white"
                        title="Current Price"
                    />
                     <input 
                        type="number" 
                        placeholder="Target" 
                        value={newItemTarget}
                        onChange={(e) => setNewItemTarget(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-primary focus:outline-none dark:text-white"
                        title="Target Price (Alert Trigger)"
                    />
                </div>
                
                <button 
                    onClick={handleAdd}
                    className="w-full md:w-auto bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-600 transition-colors flex items-center justify-center flex-shrink-0"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add
                </button>
            </div>
        </div>

        {/* Wishlist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wishlist.length === 0 ? (
                <div className="col-span-full text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-2xl">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Your wishlist is empty. Add items to track prices!</p>
                </div>
            ) : (
                wishlist.map(item => {
                    const isPriceDrop = item.currentPrice <= item.targetPrice;
                    return (
                        <div 
                            key={item.id} 
                            className={`bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border transition-all duration-300 relative overflow-hidden group ${
                                isPriceDrop ? 'border-emerald-400 ring-2 ring-emerald-400/20' : 'border-slate-100 dark:border-slate-700'
                            }`}
                        >
                            {isPriceDrop && (
                                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl flex items-center shadow-sm">
                                    <Bell className="w-3 h-3 mr-1 animate-pulse" />
                                    PRICE DROP ALERT!
                                </div>
                            )}

                            <div className="flex justify-between items-start mb-4 mt-2">
                                <div>
                                    <h3 className="font-bold text-lg text-slate-800 dark:text-white line-clamp-1">{item.name}</h3>
                                    <div className="flex items-baseline space-x-2 mt-1">
                                        <p className={`text-2xl font-bold ${isPriceDrop ? 'text-emerald-600 dark:text-emerald-400' : 'text-primary'}`}>
                                            {settings.currency}{item.currentPrice.toFixed(2)}
                                        </p>
                                        <p className="text-xs text-gray-400">Target: {settings.currency}{item.targetPrice.toFixed(2)}</p>
                                    </div>
                                </div>
                                <button onClick={() => removeFromWishlist(item.id)} className="text-gray-400 hover:text-red-500 p-1">
                                    <Minus className="w-5 h-5" />
                                </button>
                            </div>

                            {/* AI Prediction Section */}
                            {item.aiPrediction ? (
                                <div className={`p-4 rounded-xl text-sm ${
                                    item.aiPrediction.trend === 'drop' ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200' :
                                    item.aiPrediction.trend === 'rise' ? 'bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-200' :
                                    'bg-gray-50 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                                }`}>
                                    <div className="flex items-center font-bold mb-1">
                                        <Sparkles className="w-4 h-4 mr-2" />
                                        Prediction: {item.aiPrediction.trend.toUpperCase()}
                                        {item.aiPrediction.trend === 'drop' && <TrendingDown className="w-4 h-4 ml-1" />}
                                        {item.aiPrediction.trend === 'rise' && <TrendingUp className="w-4 h-4 ml-1" />}
                                    </div>
                                    <p className="mb-2">{item.aiPrediction.advice}</p>
                                    <p className="text-xs font-semibold opacity-80">Best time to buy: {item.aiPrediction.bestTimeToBuy}</p>
                                </div>
                            ) : (
                                <button 
                                    onClick={() => analyzeItem(item.id, item.name, item.currentPrice)}
                                    disabled={loadingId === item.id}
                                    className="w-full py-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-300 rounded-xl font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors flex items-center justify-center"
                                >
                                    {loadingId === item.id ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Get Price Prediction'}
                                </button>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    </div>
  );
};

export default Wishlist;