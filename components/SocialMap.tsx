import React, { useState } from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { Users, UserPlus, Divide, ArrowRight, MapPin, CheckCircle } from 'lucide-react';

const SocialMap: React.FC = () => {
  const { friends, addFriend, splitBill, settleUp, settings } = useExpenses();
  const [newFriendName, setNewFriendName] = useState('');
  const [splitAmount, setSplitAmount] = useState('');

  const handleAddFriend = () => {
      if (!newFriendName) return;
      addFriend(newFriendName);
      setNewFriendName('');
  };

  const handleSplit = (friendId: string, youPaid: boolean) => {
      const amount = parseFloat(splitAmount);
      if (!amount || amount <= 0) return;
      splitBill(friendId, amount, youPaid);
      setSplitAmount('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <header>
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Social Spending Map</h2>
            <p className="text-slate-500">Track debts, split bills, and see friendship spending insights.</p>
        </header>

        {/* Add Friend */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex gap-4">
             <input 
                type="text" 
                placeholder="Friend's Name" 
                value={newFriendName}
                onChange={(e) => setNewFriendName(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-primary focus:outline-none dark:text-white"
            />
            <button 
                onClick={handleAddFriend}
                className="bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-600 transition-colors flex items-center"
            >
                <UserPlus className="w-5 h-5 mr-2" />
                Add
            </button>
        </div>

        {/* Friends Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {friends.map(friend => {
                const balance = friend.owesYou - friend.youOwe;
                return (
                    <div key={friend.id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-pink-400 to-red-500 flex items-center justify-center text-white font-bold text-lg">
                                {friend.name.charAt(0)}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-slate-800 dark:text-white">{friend.name}</h3>
                                <p className="text-xs text-gray-400">Total Spent Together: {settings.currency}{friend.sharedExpenses}</p>
                            </div>
                        </div>

                        {/* Balance Badge */}
                        <div className={`p-4 rounded-xl mb-6 text-center font-bold flex flex-col items-center justify-center gap-2 ${
                            balance > 0 ? 'bg-emerald-50 text-emerald-600' : 
                            balance < 0 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-500'
                        }`}>
                            <span className="text-lg">
                                {balance === 0 ? "Settled Up" : 
                                 balance > 0 ? `Owes you ${settings.currency}${balance}` : 
                                 `You owe ${settings.currency}${Math.abs(balance)}`}
                            </span>
                            
                            {balance !== 0 && (
                                <button 
                                    onClick={() => settleUp(friend.id)}
                                    className="flex items-center space-x-1 px-3 py-1.5 bg-white/80 hover:bg-white text-xs rounded-full shadow-sm transition-all border border-current opacity-90 hover:opacity-100"
                                >
                                    <CheckCircle className="w-3 h-3" />
                                    <span>Mark as Settled</span>
                                </button>
                            )}
                        </div>

                        {/* Insights Mockup */}
                        <div className="flex items-center text-xs text-gray-500 mb-4 bg-gray-50 dark:bg-slate-700/50 p-2 rounded-lg">
                             <MapPin className="w-3 h-3 mr-2 text-primary" />
                             You & {friend.name} spend most at Cafés.
                        </div>

                        {/* Split Actions */}
                        <div className="space-y-2">
                             <input 
                                type="number" 
                                placeholder="Amount" 
                                value={splitAmount}
                                onChange={(e) => setSplitAmount(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-600 bg-transparent text-sm mb-2"
                            />
                            <div className="flex gap-2">
                                <button onClick={() => handleSplit(friend.id, true)} className="flex-1 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors">
                                    You Paid
                                </button>
                                <button onClick={() => handleSplit(friend.id, false)} className="flex-1 py-2 bg-orange-50 text-orange-600 rounded-lg text-xs font-bold hover:bg-orange-100 transition-colors">
                                    They Paid
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    </div>
  );
};

export default SocialMap;