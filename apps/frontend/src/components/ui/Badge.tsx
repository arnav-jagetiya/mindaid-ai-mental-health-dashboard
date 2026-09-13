import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info";
}

export const Badge: React.FC<BadgeProps> = ({ className, variant = "default", children, ...props }) => {
  const variantClasses = {
    default: "bg-surface-subtle text-text-secondary border border-border",
    success: "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300",
    warning: "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300",
    danger: "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300",
    info: "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300",
  };

  return (
    <span
      className={twMerge(
        clsx(
          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
          variantClasses[variant],
          className
        )
      )}
      {...props}
    >
      {children}
    </span>
  );
};

