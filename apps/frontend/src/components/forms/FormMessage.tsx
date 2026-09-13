import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface FormMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {
  error?: string;
}

export const FormMessage: React.FC<FormMessageProps> = ({ className, error, children, ...props }) => {
  const content = error || children;
  if (!content) return null;

  return (
    <p
      className={twMerge(
        clsx("mt-1.5 text-xs text-danger font-medium", className)
      )}
      {...props}
    >
      {content}
    </p>
  );
};

