import React from "react";
import { HeartPulse } from "lucide-react";
import { CardHeader, CardTitle } from "@/components/ui/Card";

export interface AuthCardHeaderProps {
  title: string;
  subtitle: string;
}

export const AuthCardHeader: React.FC<AuthCardHeaderProps> = ({ title, subtitle }) => {
  return (
    <CardHeader className="text-center pb-2">
      <div className="mx-auto w-12 h-12 flex items-center justify-center mb-3">
        <img src="/mindaid-logo-transparent.png" alt="MindAid" className="w-full h-full object-contain drop-shadow-sm" />
      </div>
      <CardTitle className="text-2xl font-bold tracking-tight text-text-primary">
        {title}
      </CardTitle>
      <p className="text-sm text-text-secondary mt-1">
        {subtitle}
      </p>
    </CardHeader>
  );
};
