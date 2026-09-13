import React from "react";
import { Link } from "react-router-dom";
import { Plus, BookOpen, Smile, Phone } from "lucide-react";
import { isFeatureEnabled } from "@/config/features";

export const QuickActions: React.FC<{ aiEnabled?: boolean }> = ({ aiEnabled }) => {
  const actions = [
    {
      to: "/journal?action=new",
      icon: BookOpen,
      label: "New Entry",
      color: "bg-info/10 text-info hover:bg-info/20",
      enabled: isFeatureEnabled("JOURNAL"),
    },
    {
      to: "/mood?action=new",
      icon: Smile,
      label: "Log Mood",
      color: "bg-warning/10 text-warning hover:bg-warning/20",
      enabled: isFeatureEnabled("MOOD_TRACKING"),
    },
    {
      to: "/resources?filter=crisis",
      icon: Phone,
      label: "Crisis Help",
      color: "bg-danger/10 text-danger hover:bg-danger/20",
      enabled: isFeatureEnabled("RESOURCES"),
    },
  ].filter((a) => a.enabled);

  return (
    <div className="flex flex-wrap gap-3">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <Link
            key={action.to}
            to={action.to}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full transition-all duration-200 hover:scale-105 font-bold tracking-wide text-xs uppercase ${action.color}`}
          >
            <Icon className="w-4 h-4" />
            {action.label}
          </Link>
        );
      })}
    </div>
  );
};
