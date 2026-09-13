import React from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const AIEntry: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate('/insights')}
      className="bg-gradient-to-br from-surface to-surface-subtle border border-border/40 rounded-3xl p-6 shadow-sm cursor-pointer group hover:border-accent/30 transition-all"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-accent font-bold text-[15px]">
          <Sparkles className="w-4 h-4" />
          AI Assistant
        </div>
        <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-accent group-hover:translate-x-1 transition-all" />
      </div>
      <p className="text-sm text-text-secondary leading-relaxed font-medium">
        Talk through what you're feeling in a supportive reflection space.
      </p>
    </div>
  );
};
