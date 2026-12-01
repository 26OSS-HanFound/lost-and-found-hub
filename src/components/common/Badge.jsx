import React from 'react';
import { STATUSES } from '../../constants/statuses';

export const StatusBadge = ({ status, className = '' }) => {
  const statusConfig = STATUSES[status?.toUpperCase()] || {
    label: status || '알 수 없음',
    badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${statusConfig.badgeClass} ${className}`}
    >
      {statusConfig.label}
    </span>
  );
};
