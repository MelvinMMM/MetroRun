'use client';

import React, { useState, useEffect } from 'react';
import { Wifi, Battery } from 'lucide-react';

export const IosStatusBar: React.FC = () => {
  const [timeStr, setTimeStr] = useState('09:41');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      const hh = d.getHours().toString().padStart(2, '0');
      const mm = d.getMinutes().toString().padStart(2, '0');
      setTimeStr(`${hh}:${mm}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full pt-3 pb-1 px-6 flex items-center justify-between text-xs font-semibold select-none text-slate-300">
      {/* Horloge iOS */}
      <span className="font-mono tracking-tight font-bold text-[13px]">{timeStr}</span>

      {/* Dynamic Island / Notch */}
      <div className="w-24 h-4 rounded-full bg-black border border-white/10 shadow-inner flex items-center justify-center">
        <div className="w-2 h-2 rounded-full bg-slate-900 border border-slate-700 mr-2" />
      </div>

      {/* Indicateurs Réseau & Batterie */}
      <div className="flex items-center gap-1.5 text-slate-300">
        <span className="text-[10px] font-mono font-bold">5G</span>
        <Wifi className="w-3.5 h-3.5" />
        <Battery className="w-4 h-4 fill-current" />
      </div>
    </div>
  );
};
