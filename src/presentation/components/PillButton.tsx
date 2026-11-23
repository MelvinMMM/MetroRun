'use client';

import React from 'react';

interface PillButtonProps {
  label: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  badge?: string;
  className?: string;
  type?: 'button' | 'submit';
}

export const PillButton: React.FC<PillButtonProps> = ({
  label,
  onClick,
  icon,
  variant = 'primary',
  disabled = false,
  badge,
  className = '',
  type = 'button',
}) => {
  const baseClasses =
    'w-full py-3.5 px-6 rounded-full font-sans font-bold text-sm tracking-tight flex items-center justify-center gap-2.5 transition-all duration-200 active:scale-[0.98] select-none disabled:opacity-40 disabled:pointer-events-none shadow-lg';

  const variantClasses = {
    primary:
      'bg-gradient-to-r from-violet-600 via-purple-600 to-orange-500 hover:opacity-95 text-white shadow-[0_8px_25px_rgba(139,92,246,0.4)] border border-white/20',
    secondary:
      'bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 border border-white/10 shadow-md',
    danger:
      'bg-gradient-to-r from-rose-600 to-red-500 hover:opacity-95 text-white shadow-[0_8px_20px_rgba(244,63,94,0.35)] border border-rose-400/30',
    ghost:
      'bg-transparent hover:bg-white/5 text-slate-400 hover:text-white border border-transparent shadow-none',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{label}</span>
      {badge && (
        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-black/30 border border-white/15 text-white">
          {badge}
        </span>
      )}
    </button>
  );
};
