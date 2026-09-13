import React from "react";
import { Loader2 } from "lucide-react";

export const LoadingSpinner: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = "" }) => {
  return <Loader2 className={`animate-spin text-blue-600 dark:text-blue-400 ${className}`} size={size} />;
};

