import React from 'react';

export const ResourcesPlaceholder: React.FC = () => {
  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-md dark:border-slate-800/60 dark:bg-[#162032]">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Emergency Resources</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        First-aid and crisis resources placeholder route. Content will be implemented in future feature milestones.
      </p>
    </div>
  );
};
