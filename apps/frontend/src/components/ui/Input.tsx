import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={twMerge(
          clsx(
            "w-full px-4 py-2.5 rounded-xl text-sm transition-all outline-none border",
            "bg-surface text-text-primary placeholder:text-text-muted",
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

Input.displayName = "Input";

