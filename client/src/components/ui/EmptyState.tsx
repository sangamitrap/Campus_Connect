import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[#D8F0FA] p-10 text-center flex flex-col items-center">
      <div className="h-12 w-12 rounded-full bg-[#D8F0FA] text-[#1B56A5] flex items-center justify-center mb-3">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-[#172B45]">{title}</h3>
      <p className="text-sm text-[#42526E] mt-1 max-w-md">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
