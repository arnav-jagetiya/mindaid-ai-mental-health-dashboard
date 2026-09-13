import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useReducedMotion, useMotionValue, useSpring } from "framer-motion";
import { HeartPulse, ArrowRight, Activity, BookOpen, ShieldAlert, Sparkles, Smile, MessageSquareText, ArrowUp, CloudRain, Cloud, SunMedium, Sun, BookMarked, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ThemeSelector } from "@/components/navigation/ThemeSelector";

export const LandingPage: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const yOrb = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const opacityOrb = useTransform(scrollYProgress, [0, 0.5], [1, 0.2]);

  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse coordinates (-1 to 1) and set motion values directly (no React re-render)
      if (!prefersReducedMotion) {
        mouseX.set((e.clientX / window.innerWidth) * 2 - 1);
        mouseY.set((e.clientY / window.innerHeight) * 2 - 1);
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY, prefersReducedMotion]);

  // Smooth springs for camera rotation and parallax (computed completely outside React render cycle)
  const smoothMouseX = useSpring(mouseX, { damping: 30, stiffness: 200, mass: 0.8 });
  const smoothMouseY = useSpring(mouseY, { damping: 30, stiffness: 200, mass: 0.8 });

  // Transforms for specific layers
  const rotateXCam = useTransform(smoothMouseY, [-1, 1], [4, -4]);
  const rotateYCam = useTransform(smoothMouseX, [-1, 1], [-5, 5]);
  
  const bgX1 = useTransform(smoothMouseX, [-1, 1], [-30, 30]);
  const bgY1 = useTransform(smoothMouseY, [-1, 1], [-30, 30]);
  
  const bgX2 = useTransform(smoothMouseX, [-1, 1], [40, -40]);
  const bgY2 = useTransform(smoothMouseY, [-1, 1], [40, -40]);

  // Pill parallax offsets
  const pill1X = useTransform(smoothMouseX, [-1, 1], [10, -10]);
  const pill2X = useTransform(smoothMouseX, [-1, 1], [15, -15]);
  const pill3X = useTransform(smoothMouseX, [-1, 1], [8, -8]);
  const particleParallaxX = useTransform(smoothMouseX, [-1, 1], [15, -15]);

  return (
    <div className="min-h-screen bg-page text-text-primary selection:bg-accent/20 selection:text-accent overflow-x-hidden font-sans">
      
      {/* Dynamic Background Atmosphere */}
      <div className="fixed inset-0 pointer-events-none -z-20 overflow-hidden">
        <motion.div
          style={{ x: bgX1, y: bgY1 }}
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-20%] left-[10%] w-[70vw] h-[70vw] max-w-[1000px] rounded-full bg-gradient-to-br from-accent/10 to-transparent blur-[120px] mix-blend-normal"
        />
        <motion.div
          style={{ x: bgX2, y: bgY2 }}
          className="absolute bottom-[-10%] right-[5%] w-[50vw] h-[50vw] max-w-[800px] rounded-full bg-gradient-to-tl from-info/10 to-transparent blur-[100px] mix-blend-normal"
        />
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-20 flex items-center justify-between px-6 md:px-12 z-50 backdrop-blur-xl bg-page/60 border-b border-border/30 transition-all duration-500">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center">
            <img src="/mindaid-logo-transparent.png" alt="MindAid" className="w-full h-full object-contain drop-shadow-sm" />
          </div>
          <span className="font-bold tracking-tight text-lg hidden sm:block">MindAid</span>
        </div>
        <nav className="flex items-center gap-4">
          <ThemeSelector />
          <div className="w-px h-5 bg-border/60 mx-1 hidden sm:block" />
          <Link to="/login" className="text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors hidden sm:block">
            Log in
          </Link>
          <Link to="/register">
            <Button size="sm" className="rounded-full px-5 py-1.5 text-sm">
              Get Started
            </Button>
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 md:pt-48 md:pb-32 px-6 flex flex-col items-center text-center max-w-7xl mx-auto z-10">
        
        {/* 2.5D Interactive Logo */}
        <div className="relative w-[320px] h-[320px] md:w-[520px] md:h-[520px] mb-16" style={{ perspective: 1400 }}>
          <motion.div
            style={{ 
              rotateX: rotateXCam, 
              rotateY: rotateYCam,
              transformStyle: "preserve-3d" 
            }}
            className="w-full h-full relative flex items-center justify-center"
          >
            {/* BACKGROUND ORBIT SEGMENTS (Layer 0) - Farther, dimmer */}
            <div className="absolute inset-0 z-0 pointer-events-none">
              
              {/* Orbit A - Back */}
              <motion.div 
                className="absolute inset-[-10px] md:inset-[-30px] rounded-full border border-[#0B8F9A]/20 dark:border-info/20" 
                style={{ clipPath: "polygon(0 -10%, 110% -10%, 110% 50.5%, -10% 50.5%)" }}
                animate={prefersReducedMotion ? { rotateX: 72, rotateY: -15, rotateZ: 0 } : {
                  rotateX: [72, 69, 73, 72],
                  rotateY: [-15, -12, -16, -15],
                  rotateZ: [0, 360],
                }}
                transition={{
                  rotateZ: { duration: 34, repeat: Infinity, ease: "linear" },
                  rotateX: { duration: 18, repeat: Infinity, ease: "easeInOut" },
                  rotateY: { duration: 22, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                {/* Light Point 1 */}
                <div className="absolute inset-0" style={{ transform: "rotate(0deg)" }}>
                  <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 flex items-center">
                    <div className="w-[60px] md:w-[100px] h-[1px] bg-gradient-to-r from-transparent to-info/40" />
                    <div className="w-[3px] h-[3px] md:w-[4px] md:h-[4px] rounded-full bg-white/80 shadow-[0_0_10px_2px_rgba(0,180,216,0.5)]" />
                  </div>
                </div>
              </motion.div>

              {/* Orbit B - Back */}
              <motion.div 
                className="absolute inset-[20px] md:inset-[30px] rounded-full border border-[#1677C8]/15 dark:border-accent/20" 
                style={{ clipPath: "polygon(0 -10%, 110% -10%, 110% 50.5%, -10% 50.5%)" }}
                animate={prefersReducedMotion ? { rotateX: 65, rotateY: 25, rotateZ: 0 } : {
                  rotateX: [65, 68, 64, 65],
                  rotateY: [25, 21, 26, 25],
                  rotateZ: [360, 0],
                }}
                transition={{
                  rotateZ: { duration: 42, repeat: Infinity, ease: "linear" },
                  rotateX: { duration: 24, repeat: Infinity, ease: "easeInOut" },
                  rotateY: { duration: 19, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                {/* Light Point 1 */}
                <div className="absolute inset-0" style={{ transform: "rotate(0deg)" }}>
                  <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 flex items-center">
                    <div className="w-[3px] h-[3px] md:w-[4px] md:h-[4px] rounded-full bg-white/80 shadow-[0_0_10px_2px_rgba(0,200,180,0.5)]" />
                    <div className="w-[60px] md:w-[100px] h-[1px] bg-gradient-to-l from-transparent to-accent/40" />
                  </div>
                </div>
                {/* Light Point 2 */}
                <div className="absolute inset-0" style={{ transform: "rotate(180deg)" }}>
                  <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 flex items-center">
                    <div className="w-[3px] h-[3px] md:w-[4px] md:h-[4px] rounded-full bg-white/80 shadow-[0_0_10px_2px_rgba(0,200,180,0.5)]" />
                    <div className="w-[60px] md:w-[100px] h-[1px] bg-gradient-to-l from-transparent to-accent/40" />
                  </div>
                </div>
              </motion.div>

              {/* Orbit C - Back */}
              <motion.div 
                className="absolute inset-[50px] md:inset-[70px] rounded-full border border-[#0F8F87]/15 dark:border-info/10" 
                style={{ clipPath: "polygon(0 -10%, 110% -10%, 110% 50.5%, -10% 50.5%)" }}
                animate={prefersReducedMotion ? { rotateX: 82, rotateY: 5, rotateZ: 0 } : {
                  rotateX: [82, 79, 83, 82],
                  rotateY: [5, 8, 4, 5],
                  rotateZ: [0, 360],
                }}
                transition={{
                  rotateZ: { duration: 54, repeat: Infinity, ease: "linear" },
                  rotateX: { duration: 28, repeat: Infinity, ease: "easeInOut" },
                  rotateY: { duration: 32, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                {/* Light Point 1 */}
                <div className="absolute inset-0" style={{ transform: "rotate(90deg)" }}>
                  <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 flex items-center">
                    <div className="w-[40px] md:w-[60px] h-[1px] bg-gradient-to-r from-transparent to-info/40" />
                    <div className="w-[2px] h-[2px] md:w-[3px] md:h-[3px] rounded-full bg-white/80 shadow-[0_0_10px_2px_rgba(0,180,216,0.5)]" />
                  </div>
                </div>
              </motion.div>
              
              {/* Deep Ambient Glow (Layer 1) */}
              <motion.div 
                className="absolute inset-4 bg-accent/10 dark:bg-accent/20 blur-[100px] rounded-full" 
                animate={prefersReducedMotion ? {} : { opacity: [0.6, 1, 0.6], scale: [1, 1.02, 1] }}
                transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
              />
              
              {/* Atmospheric Light/Aura (Layer 2) */}
              <motion.div 
                className="absolute inset-10 bg-info/10 dark:bg-info/15 blur-[70px] rounded-full"
                animate={prefersReducedMotion ? {} : { scale: [1, 1.05, 1], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              />
              
              {/* Backdrop Glow for Wordmark Readability (Layer 3) */}
              <div className="absolute inset-20 bg-white/40 dark:bg-accent/25 blur-[45px] rounded-full" />
              
              {/* Soft subtle shadow beneath logo (Layer 4) */}
              <div className="absolute inset-16 bg-black/5 dark:bg-black/30 blur-[30px] rounded-full" />

              {/* Tiny Particles (Max 6) */}
              {[
                { top: "25%", left: "75%", delay: 0 },
                { top: "70%", left: "25%", delay: 1 },
                { top: "35%", left: "85%", delay: 2 },
                { top: "80%", left: "20%", delay: 0.5 },
                { top: "15%", left: "35%", delay: 1.5 },
                { top: "85%", left: "70%", delay: 2.5 }
              ].map((p, i) => (
                <motion.div
                  key={i}
                  className="absolute"
                  style={{ top: p.top, left: p.left, x: particleParallaxX }}
                >
                  <motion.div
                    className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-accent/50 dark:bg-accent/70 blur-[1px]"
                    animate={prefersReducedMotion ? {} : {
                      y: [0, -10, 0],
                      opacity: [0.1, 0.6, 0.1],
                    }}
                    transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay: p.delay }}
                  />
                </motion.div>
              ))}
            </div>

            {/* MAIN LOGO (Layer 5) */}
            <motion.div 
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
              animate={prefersReducedMotion ? {} : { 
                y: [0, -4, 0],
                scale: [1, 1.008, 1],
                rotateX: [0, 2, 0],
                rotateY: [0, -2, 0]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            >
              <img src="/mindaid-logo-transparent.png" alt="MindAid Logo" className="w-[85%] h-[85%] object-contain drop-shadow-[0_15px_35px_rgba(0,0,0,0.1)] dark:drop-shadow-[0_20px_40px_rgba(0,0,0,0.4)]" />
            </motion.div>

            {/* FOREGROUND ORBIT SEGMENTS (Layer 6) - Closer, brighter */}
            <div className="absolute inset-0 z-20 pointer-events-none">
              
              {/* Orbit A - Front */}
              <motion.div 
                className="absolute inset-[-10px] md:inset-[-30px] rounded-full border border-[#0B8F9A]/60 dark:border-info/50 shadow-[0_0_15px_rgba(11,143,154,0.15)] dark:shadow-[0_0_15px_rgba(0,180,216,0.3)]" 
                style={{ clipPath: "polygon(0 49.5%, 110% 49.5%, 110% 110%, -10% 110%)" }}
                animate={prefersReducedMotion ? { rotateX: 72, rotateY: -15, rotateZ: 0 } : {
                  rotateX: [72, 69, 73, 72],
                  rotateY: [-15, -12, -16, -15],
                  rotateZ: [0, 360],
                }}
                transition={{
                  rotateZ: { duration: 34, repeat: Infinity, ease: "linear" },
                  rotateX: { duration: 18, repeat: Infinity, ease: "easeInOut" },
                  rotateY: { duration: 22, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                {/* Light Point 1 */}
                <div className="absolute inset-0" style={{ transform: "rotate(0deg)" }}>
                  <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 flex items-center">
                    <div className="w-[60px] md:w-[100px] h-[1px] bg-gradient-to-r from-transparent to-info/80" />
                    <div className="w-[3px] h-[3px] md:w-[4px] md:h-[4px] rounded-full bg-white shadow-[0_0_12px_3px_rgba(0,180,216,0.9)]" />
                  </div>
                </div>
              </motion.div>

              {/* Orbit B - Front */}
              <motion.div 
                className="absolute inset-[20px] md:inset-[30px] rounded-full border border-[#1677C8]/50 dark:border-accent/60 shadow-[0_0_20px_rgba(22,119,200,0.15)] dark:shadow-[0_0_20px_rgba(0,200,180,0.35)]" 
                style={{ clipPath: "polygon(0 49.5%, 110% 49.5%, 110% 110%, -10% 110%)" }}
                animate={prefersReducedMotion ? { rotateX: 65, rotateY: 25, rotateZ: 0 } : {
                  rotateX: [65, 68, 64, 65],
                  rotateY: [25, 21, 26, 25],
                  rotateZ: [360, 0],
                }}
                transition={{
                  rotateZ: { duration: 42, repeat: Infinity, ease: "linear" },
                  rotateX: { duration: 24, repeat: Infinity, ease: "easeInOut" },
                  rotateY: { duration: 19, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                {/* Light Point 1 */}
                <div className="absolute inset-0" style={{ transform: "rotate(0deg)" }}>
                  <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 flex items-center">
                    <div className="w-[3px] h-[3px] md:w-[4px] md:h-[4px] rounded-full bg-white shadow-[0_0_12px_3px_rgba(0,200,180,0.9)]" />
                    <div className="w-[60px] md:w-[100px] h-[1px] bg-gradient-to-l from-transparent to-accent/80" />
                  </div>
                </div>
                {/* Light Point 2 */}
                <div className="absolute inset-0" style={{ transform: "rotate(180deg)" }}>
                  <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 flex items-center">
                    <div className="w-[3px] h-[3px] md:w-[4px] md:h-[4px] rounded-full bg-white shadow-[0_0_12px_3px_rgba(0,200,180,0.9)]" />
                    <div className="w-[60px] md:w-[100px] h-[1px] bg-gradient-to-l from-transparent to-accent/80" />
                  </div>
                </div>
              </motion.div>

              {/* Orbit C - Front */}
              <motion.div 
                className="absolute inset-[50px] md:inset-[70px] rounded-full border border-[#0F8F87]/50 dark:border-info/40 shadow-[0_0_10px_rgba(15,143,135,0.15)] dark:shadow-[0_0_10px_rgba(0,180,216,0.25)]" 
                style={{ clipPath: "polygon(0 49.5%, 110% 49.5%, 110% 110%, -10% 110%)" }}
                animate={prefersReducedMotion ? { rotateX: 82, rotateY: 5, rotateZ: 0 } : {
                  rotateX: [82, 79, 83, 82],
                  rotateY: [5, 8, 4, 5],
                  rotateZ: [0, 360],
                }}
                transition={{
                  rotateZ: { duration: 54, repeat: Infinity, ease: "linear" },
                  rotateX: { duration: 28, repeat: Infinity, ease: "easeInOut" },
                  rotateY: { duration: 32, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                {/* Light Point 1 */}
                <div className="absolute inset-0" style={{ transform: "rotate(90deg)" }}>
                  <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 flex items-center">
                    <div className="w-[40px] md:w-[60px] h-[1px] bg-gradient-to-r from-transparent to-info/80" />
                    <div className="w-[2px] h-[2px] md:w-[3px] md:h-[3px] rounded-full bg-white shadow-[0_0_10px_2px_rgba(0,180,216,0.9)]" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Floating Elements (Layer 6) */}
            <motion.div 
               className="absolute top-12 -left-8 px-5 py-2.5 bg-surface/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.2)] hidden md:flex items-center gap-2"
               style={{ transform: "translateZ(100px)", x: pill1X }}
               animate={prefersReducedMotion ? {} : { 
                 y: [0, -6, 0]
               }}
               transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
            >
               <Sparkles className="w-4 h-4 text-accent" />
               <span className="text-sm font-bold text-text-primary">Reflect Freely</span>
            </motion.div>
            
            <motion.div 
               className="absolute bottom-20 -right-12 px-5 py-2.5 bg-surface/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.2)] hidden md:flex items-center gap-2 opacity-90"
               style={{ transform: "translateZ(70px)", x: pill2X }}
               animate={prefersReducedMotion ? {} : { 
                 y: [0, -5, 0]
               }}
               transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.1 }}
            >
               <Smile className="w-4 h-4 text-info" />
               <span className="text-sm font-bold text-text-primary">Find Balance</span>
            </motion.div>
            
            <motion.div 
               className="absolute -bottom-4 left-16 px-5 py-2.5 bg-surface/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.2)] hidden md:flex items-center gap-2 opacity-95"
               style={{ transform: "translateZ(130px)", x: pill3X }}
               animate={prefersReducedMotion ? {} : { 
                 y: [0, -7, 0]
               }}
               transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
            >
               <Activity className="w-4 h-4 text-warning" />
               <span className="text-sm font-bold text-text-primary">Track Your Mood</span>
            </motion.div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="max-w-4xl space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface/50 backdrop-blur-md border border-border/50 text-[13px] font-medium text-text-secondary shadow-sm">
            <Sparkles className="w-4 h-4 text-accent" />
            <span>Your private space for reflection</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-[5rem] font-bold tracking-tight text-text-primary leading-[1.05]">
            A quieter space <br className="hidden md:block" />
            <span className="text-text-muted">for your mind.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed font-medium">
            Understand your patterns, make space to reflect, and access supportive guidance exactly when you need it.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <Link to="/register">
              <Button size="lg" className="rounded-full px-8 py-6 text-base font-semibold group bg-text-primary text-page hover:bg-text-secondary hover:scale-105 transition-all duration-300 shadow-xl shadow-text-primary/10">
                Start your journey
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Visual Narrative Sections */}
      <section className="py-24 px-6 md:px-12 max-w-[1400px] mx-auto space-y-40 md:space-y-56">
        
        {/* Story 1: Dashboard / Patterns */}
        <FeatureBlock
          title="Notice patterns, not just numbers."
          description="See how your mood changes over time without judgment. A calm observatory for your personal wellbeing trends, stress, energy, and sleep."
          icon={<Activity />}
          align="left"
          mockup={
            <div className="w-full h-full p-8 flex flex-col gap-6 font-sans">
              <div className="flex items-center justify-between border-b border-border/40 pb-4">
                <div>
                  <h4 className="text-sm font-bold text-text-primary">Wellbeing Overview</h4>
                  <p className="text-[11px] text-text-muted mt-1">Last 7 days</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-text-primary">Good</div>
                  <p className="text-[11px] text-accent font-semibold flex items-center justify-end gap-1"><ArrowUp className="w-3 h-3"/> 12%</p>
                </div>
              </div>
              <div className="flex gap-4 mb-2">
                <div className="flex-1 bg-surface-elevated rounded-xl p-3 border border-border/50 shadow-sm">
                  <p className="text-[10px] text-text-muted font-semibold uppercase tracking-wider mb-1">Avg Sleep</p>
                  <p className="text-lg font-bold text-text-primary">7.2<span className="text-[11px] text-text-muted font-medium ml-1">hrs</span></p>
                </div>
                <div className="flex-1 bg-surface-elevated rounded-xl p-3 border border-border/50 shadow-sm">
                  <p className="text-[10px] text-text-muted font-semibold uppercase tracking-wider mb-1">Stress</p>
                  <p className="text-lg font-bold text-text-primary">Low</p>
                </div>
              </div>
              <div className="flex-1 rounded-2xl bg-gradient-to-t from-accent/5 to-transparent border border-border flex items-end p-4 gap-3 relative overflow-hidden shadow-sm">
                <div className="absolute inset-0 bg-surface/30 mix-blend-overlay pointer-events-none"></div>
                {[40, 60, 30, 80, 50, 70, 45].map((h, i) => (
                  <motion.div 
                    key={i}
                    initial={{ height: "10%" }}
                    whileInView={{ height: `${h}%` }}
                    transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                    className="flex-1 bg-accent/40 rounded-t-sm relative z-10"
                  />
                ))}
              </div>
            </div>
          }
        />

        {/* Story 2: Journal */}
        <FeatureBlock
          title="Make space to put your thoughts somewhere."
          description="A private, encrypted journal that feels like a quiet room. Write, tag, and reflect on your days without the noise of the internet."
          icon={<BookOpen />}
          align="right"
          mockup={
<div className="w-full h-full p-8 flex flex-col gap-6 font-sans">
              <div className="flex items-center justify-between border-b border-border/40 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest bg-surface-elevated px-2 py-0.5 rounded-sm">Sunday</span>
                    <span className="text-[10px] font-semibold text-text-muted">Oct 24, 2026</span>
                  </div>
                  <h4 className="text-xl font-bold text-text-primary tracking-tight">Sunday Reflection</h4>
                </div>
                <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center border border-accent/20">
                  <Sparkles className="w-4 h-4 text-accent" />
                </div>
              </div>
              <div className="flex-1 space-y-4">
                <p className="text-sm font-medium text-text-secondary leading-relaxed">
                  Today was much better. I took a walk in the morning and finally felt some clarity. The stress from the week is still lingering, but I managed to let go of the things I can't control.
                </p>
                <div className="w-2/3 h-2 bg-surface-elevated rounded-full animate-pulse"></div>
                <div className="w-1/2 h-2 bg-surface-elevated rounded-full animate-pulse"></div>
              </div>
              <div className="flex gap-2 mt-auto">
                <span className="text-[10px] font-semibold text-text-muted bg-surface-elevated px-2 py-1 rounded-md border border-border/50">#clarity</span>
                <span className="text-[10px] font-semibold text-text-muted bg-surface-elevated px-2 py-1 rounded-md border border-border/50">#walking</span>
              </div>
            </div>
          }
        />

        {/* Story 3: Mood */}
        <FeatureBlock
          title="Check in with yourself daily."
          description="A calm ritual to record how you're feeling. Simple, expressive emotional states that help you stay connected to your inner world."
          icon={<Smile />}
          align="left"
          mockup={
            <div className="w-full h-full p-8 flex flex-col items-center justify-center gap-8 relative">
              <div className="absolute top-8 text-sm font-bold tracking-widest text-text-muted uppercase">Daily Check-in</div>
              <h4 className="text-2xl font-bold text-text-primary tracking-tight text-center mt-4 leading-tight">How are you feeling<br/>right now?</h4>
              <div className="w-full flex justify-between items-end gap-2 px-2 mt-4">
                {[
                  { emoji: "😞", label: "Very Sad", color: "text-text-muted", bg: "bg-surface-elevated", border: "border-border/60" },
                  { emoji: "🙁", label: "Sad", color: "text-text-muted", bg: "bg-surface-elevated", border: "border-border/60" },
                  { emoji: "😐", label: "Neutral", color: "text-text-muted", bg: "bg-surface-elevated", border: "border-border/60" },
                  { emoji: "🙂", label: "Good", color: "text-accent", bg: "bg-accent/10", border: "border-accent/30" },
                  { emoji: "😌", label: "Very Good", color: "text-text-muted", bg: "bg-surface-elevated", border: "border-border/60" },
                ].map((state, i) => (
                  <div key={i} className="flex flex-col items-center gap-3">
                    <motion.div 
                      whileHover={{ scale: 1.1, y: -5 }}
                      className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center border shadow-sm transition-all ${state.bg} ${state.border} ${state.color} ${i === 3 ? 'scale-110 ring-4 ring-accent/10 shadow-md' : ''}`}
                    >
                      <span className={`text-2xl ${i === 3 ? 'opacity-100' : 'opacity-70'} grayscale-[0.2]`}>{state.emoji}</span>
                    </motion.div>
                    <span className={`text-[10px] md:text-[11px] font-semibold text-center ${i === 3 ? 'text-text-primary' : 'text-text-muted opacity-0 md:opacity-100'}`}>
                      {state.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          }
        />

        {/* Story 4: AI Support */}
        <FeatureBlock
          title="Talk through what you're feeling."
          description="A supportive reflection workspace. Context-aware guidance designed for emotional support, remembering your recent entries so you don't have to explain yourself."
          icon={<MessageSquareText />}
          align="right"
          mockup={
<div className="w-full h-full p-8 flex flex-col gap-4 font-sans bg-surface-subtle">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-accent animate-pulse"></div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-text-muted">Reflection Workspace</span>
              </div>
              
              {/* User Message */}
              <div className="self-end max-w-[85%] bg-text-primary text-page p-4 rounded-2xl rounded-tr-sm shadow-sm">
                <p className="text-sm font-medium leading-relaxed">I just feel really overwhelmed with everything on my plate right now. I don't know where to start.</p>
              </div>
              
              {/* AI Message */}
              <div className="self-start max-w-[85%] bg-surface border border-border/60 p-4 rounded-2xl rounded-tl-sm shadow-sm mt-2">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-accent" />
                  <span className="text-[11px] font-bold text-text-primary">MindAid</span>
                </div>
                <p className="text-sm font-medium text-text-secondary leading-relaxed mb-3">
                  It's completely understandable to feel overwhelmed when things pile up. Since you mentioned in your journal yesterday that breaking things into smaller steps helped, would you like to try that approach now?
                </p>
                <div className="bg-surface-subtle border border-border/40 p-2.5 rounded-xl flex items-center gap-2 mt-2 hover:border-accent/30 transition-colors cursor-pointer">
                  <BookOpen className="w-4 h-4 text-accent/70" />
                  <span className="text-xs font-semibold text-text-primary">Try the 5-4-3-2-1 Grounding Exercise</span>
                </div>
              </div>
            </div>
          }
        />

        {/* Story 5: Resources */}
        <FeatureBlock
          title="Find help when you need it."
          description="A curated catalog of mental health resources, emergency hotlines, and grounding exercises, always available and easy to access."
          icon={<BookMarked />}
          align="left"
          mockup={
            <div className="w-full h-full p-8 flex flex-col gap-6 font-sans justify-center">
              <div className="w-full bg-danger/5 border border-danger/20 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-danger/10 text-danger flex items-center justify-center">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-danger text-sm">Emergency Support</h5>
                    <p className="text-[11px] font-semibold text-danger/70">Available 24/7</p>
                  </div>
                </div>
                <p className="text-xs text-text-secondary font-medium leading-relaxed mb-4">
                  Connect with a crisis counselor immediately for confidential support.
                </p>
                <div className="w-full py-2.5 rounded-xl bg-danger text-white text-center text-xs font-bold shadow-md">
                  Call Now
                </div>
              </div>
              
              <div className="w-full bg-surface border border-border/60 rounded-2xl p-4 flex items-center gap-4 shadow-sm opacity-60">
                <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-border flex items-center justify-center text-text-muted shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="font-bold text-text-primary text-xs">Grounding Techniques</h5>
                  <p className="text-[10px] text-text-muted mt-0.5">5-4-3-2-1 Method</p>
                </div>
              </div>
            </div>
          }
        />
      </section>

      {/* CTA Footer */}
      <footer className="relative py-32 px-6 text-center mt-24 border-t border-border/40 bg-surface/30 overflow-hidden">
        {/* Subtle glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/5 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="relative max-w-2xl mx-auto space-y-8 z-10">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-text-primary">Start with one small check-in.</h2>
          <p className="text-text-secondary text-lg font-medium">Your data is private. Your space is yours.</p>
          <div className="pt-4">
            <Link to="/register">
              <Button size="lg" className="rounded-full px-10 py-6 text-base font-semibold shadow-xl hover:scale-105 transition-transform">
                Create your private account
              </Button>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureBlock = ({
  title,
  description,
  icon,
  align,
  mockup,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  align: "left" | "right";
  mockup: React.ReactNode;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-150px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`flex flex-col md:flex-row gap-16 items-center ${align === 'right' ? 'md:flex-row-reverse' : ''}`}
    >
      <div className="flex-1 space-y-8 text-center md:text-left z-10">
        <div className="w-14 h-14 rounded-2xl bg-surface-elevated shadow-sm border border-border/60 text-accent flex items-center justify-center mx-auto md:mx-0">
          {icon}
        </div>
        <div className="space-y-4">
          <h3 className="text-3xl md:text-4xl font-bold text-text-primary tracking-tight leading-tight">{title}</h3>
          <p className="text-lg text-text-secondary leading-relaxed font-medium">{description}</p>
        </div>
      </div>
      
      <div className="flex-1 w-full max-w-[500px] relative perspective-1000">
        <motion.div 
          className="aspect-[4/3] rounded-[2rem] bg-surface/50 backdrop-blur-xl border border-border/60 shadow-2xl overflow-hidden relative"
          style={{ transformStyle: "preserve-3d" }}
          whileHover={{ rotateY: align === 'left' ? -5 : 5, rotateX: 5 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
        >
          {/* Subtle reflection gradient */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
          
          {/* Mockup Content passed as prop */}
          <div className="absolute inset-0">
            {mockup}
          </div>
        </motion.div>
        
        {/* Background decorative glow behind mockup */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-accent/10 blur-[80px] -z-10 rounded-full" />
      </div>
    </motion.div>
  );
};

export default LandingPage;
