'use client';

import React from 'react';

interface LineBadgeProps {
  code: string;
  name?: string;
  color?: string;
  textColor?: string;
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
}

export const LineBadge: React.FC<LineBadgeProps> = ({
  code,
  name,
  color = '#475569',
  textColor = '#FFFFFF',
  size = 'md',
  showName = false,
}) => {
  const isRER = ['A', 'B', 'C', 'D', 'E'].includes(code.toUpperCase());
  const isTransfer = code.toUpperCase() === 'TRANS';

  const sizeClasses = {
    sm: 'h-6 min-w-6 px-1.5 text-xs font-bold',
    md: 'h-8 min-w-8 px-2 text-sm font-extrabold',
    lg: 'h-11 min-w-11 px-3 text-lg font-black',
  };

  const shapeClass = isTransfer
    ? 'rounded-md'
    : isRER
    ? 'rounded-lg'
    : 'rounded-full';

  return (
    <div className="inline-flex items-center gap-1.5">
      <span
        style={{ backgroundColor: color, color: textColor }}
        className={`inline-flex items-center justify-center shrink-0 shadow-sm ${sizeClasses[size]} ${shapeClass} select-none font-mono tracking-tight`}
      >
        {isTransfer ? 'TRANSIT' : code}
      </span>
      {showName && name && (
        <span className="font-semibold text-slate-200 text-sm">{name}</span>
      )}
    </div>
  );
};
