import { LoanStatus, LoanStatusLabels, LoanStatusColors } from '../types/loan';
import clsx from 'clsx';

interface StatusBadgeProps {
  status: LoanStatus;
  size?: 'sm' | 'md' | 'lg';
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full',
        LoanStatusColors[status],
        sizeClasses[size]
      )}
    >
      {LoanStatusLabels[status]}
    </span>
  );
}

