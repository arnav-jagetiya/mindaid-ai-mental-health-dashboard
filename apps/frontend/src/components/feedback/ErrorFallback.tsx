import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface ErrorFallbackProps {
  error: any;
  resetErrorBoundary: (...args: any[]) => void;
}

export const ErrorFallback: React.FC<ErrorFallbackProps> = ({ error, resetErrorBoundary }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] p-8 text-center rounded-xl border border-red-200 dark:border-red-900 bg-red-50/30 dark:bg-red-950/20">
      <div className="p-3 mb-4 rounded-full bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-text-primary">Something went wrong</h3>
      <p className="mt-1 text-sm text-text-secondary max-w-md">
        {error?.message || "An unexpected error occurred in this section."}
      </p>
      <Button className="mt-5 flex items-center gap-2" variant="outline" onClick={resetErrorBoundary}>
        <RotateCcw className="w-4 h-4" /> Try Again
      </Button>
    </div>
  );
};

