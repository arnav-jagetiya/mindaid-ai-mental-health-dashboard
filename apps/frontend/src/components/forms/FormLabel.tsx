import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const FormLabel: React.FC<FormLabelProps> = ({ className, required, children, ...props }) => {
  return (
    <label
      className={twMerge(
        clsx("block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5", className)
      )}
      {...props}
    >
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  );
};

