import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/navigation/Sidebar";
import { Navbar } from "@/components/navigation/Navbar";

export const DashboardLayout: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-page text-text-primary flex flex-row font-sans antialiased selection:bg-accent/20 selection:text-accent">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 p-4 sm:p-6 space-y-4 relative">
        {/* Rounded Content Envelope */}
        <div className="flex-1 rounded-2xl bg-page-elevated border border-border shadow-sm flex flex-col min-w-0 overflow-hidden relative">
          <Navbar />

          <main className="flex-1 overflow-y-auto relative bg-page-elevated">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full p-6"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
};

