import React from 'react';

const MoneyJar: React.FC<{ 
  current: number; 
  goal: number; 
  label: string; 
  currency: string 
}> = ({ current, goal, label, currency }) => {
  const percentage = Math.min(Math.max((current / goal) * 100, 0), 100);
  const uniqueId = label.replace(/\s+/g, '-').toLowerCase();
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-40 mb-4 group">
        {/* SVG Jar */}
        <svg viewBox="0 0 100 120" className="w-full h-full drop-shadow-xl">
           {/* Glass Jar Body */}
           <path d="M 20 10 L 80 10 L 85 20 L 85 110 Q 85 120 50 120 Q 15 120 15 110 L 15 20 Z" 
                 fill="rgba(255,255,255,0.2)" 
                 stroke="#94a3b8" 
                 strokeWidth="2" 
                 className="dark:stroke-slate-500"
           />
           {/* Lid */}
           <rect x="15" y="0" width="70" height="10" rx="2" fill="#64748b" />
           
           {/* Liquid Fill - Animated */}
           <mask id={`mask-${uniqueId}`}>
             <path d="M 20 10 L 80 10 L 85 20 L 85 110 Q 85 120 50 120 Q 15 120 15 110 L 15 20 Z" fill="white" />
           </mask>
           <rect 
              x="0" 
              y={120 - (100 * (percentage / 100))} 
              width="100" 
              height="120" 
              fill={`url(#goldGradient-${uniqueId})`} 
              mask={`url(#mask-${uniqueId})`}
              className="transition-all duration-1000 ease-out"
           />
           
           {/* Reflections */}
           <path d="M 20 20 L 20 100" stroke="white" strokeWidth="2" strokeOpacity="0.3" fill="none" mask={`url(#mask-${uniqueId})`} />
           
           <defs>
             <linearGradient id={`goldGradient-${uniqueId}`} x1="0" x2="0" y1="0" y2="1">
               <stop offset="0%" stopColor="#fbbf24" />
               <stop offset="100%" stopColor="#d97706" />
             </linearGradient>
           </defs>
        </svg>
        
        {/* Percentage Label */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 font-bold text-slate-800 dark:text-white drop-shadow-md">
          {percentage.toFixed(0)}%
        </div>
      </div>
      <h4 className="font-semibold text-slate-700 dark:text-slate-200">{label}</h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
        {currency}{current.toFixed(0)} / {currency}{goal.toLocaleString()}
      </p>
    </div>
  );
};

export default MoneyJar;