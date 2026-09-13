import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeSelector } from "@/components/navigation/ThemeSelector";
import { HeartPulse } from "lucide-react";

export const AuthLayout: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-page text-text-primary flex antialiased font-sans relative selection:bg-accent/20 selection:text-accent">
      {/* Top Right Theme Selector */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeSelector />
      </div>

      {/* Left side: Atmospheric visual (hidden on mobile) */}
      <div className="hidden lg:flex flex-1 flex-col justify-center relative bg-page-elevated border-r border-border overflow-hidden">
        {/* Deep atmospheric backdrop */}
        <div className="absolute inset-0 bg-gradient-to-br from-page-elevated via-surface to-page" />
        
        {/* Subtle Spatial Object */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none" style={{ perspective: 1000 }}>
          <motion.div 
            className="w-full h-full relative"
            animate={{ rotateZ: 360 }}
            transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
          >
            <div className="absolute inset-0 bg-accent/5 blur-[100px] rounded-full" />
            <div className="absolute inset-20 border border-border/40 rounded-full" />
            <div className="absolute inset-40 bg-gradient-to-tr from-accent/10 to-transparent blur-3xl rounded-full" />
          </motion.div>
        </div>

        <div className="relative z-10 max-w-lg mx-auto p-12 text-center">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-8">
            <img src="/mindaid-logo-transparent.png" alt="MindAid" className="w-full h-full object-contain drop-shadow-lg" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">A quieter space for your mind.</h1>
          <p className="text-lg text-text-secondary leading-relaxed font-medium">Understand patterns, make space to reflect, and find support exactly when you need it.</p>
        </div>
      </div>

      {/* Right side: Form container */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 lg:p-12 relative bg-page">
        {/* Mobile Header (only visible on mobile) */}
        <div className="lg:hidden absolute top-6 left-6 z-20 flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center">
            <img src="/mindaid-logo-transparent.png" alt="MindAid" className="w-full h-full object-contain drop-shadow-sm" />
          </div>
        </div>

        <div className="w-full max-w-sm relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
