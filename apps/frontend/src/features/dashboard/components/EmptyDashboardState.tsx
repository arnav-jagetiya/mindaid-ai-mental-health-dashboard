import React from "react";
import { Sparkles, Smile, BookOpen, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const EmptyDashboardState: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#131B2E] border border-border rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row gap-8 items-center">
      
      {/* Left side: Message */}
      <div className="flex-1 flex flex-col justify-center text-center md:text-left">
        <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4 mx-auto md:mx-0 relative">
          <Sparkles className="w-6 h-6 text-accent" />
          <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-warning rounded-full animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold text-text-primary tracking-tight">
          Your wellbeing story starts here
        </h2>
        <p className="text-text-secondary mt-2 text-sm leading-relaxed max-w-md mx-auto md:mx-0">
          This space will transform into your personal wellbeing command center. Log a mood or write a reflection to begin noticing patterns.
        </p>
      </div>

      {/* Right side: Actions */}
      <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
        <button 
          onClick={() => navigate('/mood')}
          className="group flex-1 md:w-40 flex flex-col items-start p-4 bg-surface-subtle border border-border rounded-2xl hover:border-accent dark:hover:border-accent transition-all hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <div className="p-2.5 bg-accent/20 text-accent dark:bg-teal-900/40 text-accent rounded-xl mb-3 group-hover:scale-105 transition-transform">
            <Smile className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-text-primary mb-0.5">Log Mood</h3>
          <div className="flex items-center gap-1 text-accent text-xs font-bold mt-2">
            Start <ArrowRight className="w-3 h-3" />
          </div>
        </button>

        <button 
          onClick={() => navigate('/journal')}
          className="group flex-1 md:w-40 flex flex-col items-start p-4 bg-surface-subtle border border-border rounded-2xl hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <div className="p-2.5 bg-info/10 text-info dark:bg-info/20 text-info rounded-xl mb-3 group-hover:scale-105 transition-transform">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-text-primary mb-0.5">Write Journal</h3>
          <div className="flex items-center gap-1 text-info text-info text-xs font-bold mt-2">
            Start <ArrowRight className="w-3 h-3" />
          </div>
        </button>
      </div>

    </div>
  );
};




