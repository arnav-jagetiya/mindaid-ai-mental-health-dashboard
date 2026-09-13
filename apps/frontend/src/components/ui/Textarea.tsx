import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={twMerge(
          clsx(
            "w-full px-4 py-3 rounded-xl text-sm transition-all outline-none border resize-none",
            "bg-surface text-text-primary placeholder:text-text-muted",
            "leading-relaxed",
            error
              ? "border-danger focus:ring-2 focus:ring-danger focus:border-danger"
              : "border-border focus:border-focus focus:ring-2 focus:ring-focus focus:ring-offset-1 focus:ring-offset-page",
            className
          )
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";

