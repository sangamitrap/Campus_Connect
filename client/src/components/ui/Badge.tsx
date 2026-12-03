import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'royal' | 'yellow' | 'lightblue' | 'success' | 'danger' | 'neutral';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'lightblue',
  className = '',
}) => {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    royal: 'bg-[#1B56A5] text-white',
    yellow: 'bg-[#FFC400] text-[#172B45] font-semibold',
    lightblue: 'bg-[#D8F0FA] text-[#1B56A5] border border-[#A9E0F7]',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    danger: 'bg-red-50 text-red-700 border border-red-200',
    neutral: 'bg-slate-100 text-[#42526E] border border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
