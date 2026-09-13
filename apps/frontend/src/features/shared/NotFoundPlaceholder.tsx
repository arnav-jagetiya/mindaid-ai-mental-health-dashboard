import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPlaceholder: React.FC = () => {
  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white p-8 text-center shadow-md dark:border-slate-800/60 dark:bg-[#162032] my-12">
      <h2 className="text-xl font-bold text-text-primary">404 - Page Not Found</h2>
      <p className="text-sm text-text-secondary mt-2">
        The requested page does not exist.
      </p>
      <Link
        to="/dashboard"
        className="inline-block mt-4 px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus shadow-sm"
      >
        Return to Dashboard
      </Link>
    </div>
  );
};

