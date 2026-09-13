import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useProfile, useUpdateProfileMutation, useUpdatePreferencesMutation } from "@/features/profile/hooks/useProfileData";
import { profileUpdateSchema, ProfileUpdateSchemaType } from "@/features/profile/schemas/profileSchema";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormLabel } from "@/components/forms/FormLabel";
import { FormMessage } from "@/components/forms/FormMessage";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/hooks/useAuth";
import { User as UserIcon, LogOut, Shield, Sparkles, ExternalLink, Moon, Sun, Monitor, AlertCircle } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export const ProfileForm: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const { data: profileData, isLoading } = useProfile();
  const { mutate: updateProfile, isPending: isUpdatingProfile } = useUpdateProfileMutation();
  const { mutate: updatePreferences, isPending: isUpdatingPref } = useUpdatePreferencesMutation();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileUpdateSchemaType>({
    resolver: zodResolver(profileUpdateSchema),
  });

  useEffect(() => {
    if (profileData) {
      reset({
        first_name: profileData.first_name || "",
        last_name: profileData.last_name || "",
        bio: profileData.bio || "",
        timezone: profileData.timezone || "UTC",
      });
    }
  }, [profileData, reset]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 rounded-[2rem]" />
        <Skeleton className="h-40 rounded-[2rem]" />
      </div>
    );
  }

  const onSubmit = (data: ProfileUpdateSchemaType) => {
    updateProfile(data);
  };

  const handleToggleConsent = () => {
    if (profileData) {
      updatePreferences({
        ai_analysis_enabled: !profileData.ai_analysis_enabled,
      });
    }
  };

  const { setTheme } = useTheme();

  const handleSetTheme = (theme: "LIGHT" | "DARK" | "SYSTEM") => {
    if (profileData && profileData.preferred_theme !== theme) {
      updatePreferences({ preferred_theme: theme });
      setTheme(theme);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
  };

  const displayName = profileData?.display_name || profile?.display_name || user?.full_name || "User";

  const initials = displayName
    ? displayName.split(" ").filter(Boolean).map((n) => n[0]).join("").substring(0, 2).toUpperCase()
    : "?";

  return (
    <div className="space-y-10 max-w-4xl mx-auto pb-12">
      {/* 1. Profile Information */}
      <section className="bg-surface border border-border/40 rounded-[2rem] p-8 md:p-10 shadow-sm">
        <h2 className="text-xl font-bold flex items-center gap-3 text-text-primary mb-8 tracking-tight">
          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
            <UserIcon className="w-5 h-5" />
          </div>
          Profile Information
        </h2>
        
        <div className="flex items-center gap-6 mb-10">
          <div className="w-20 h-20 rounded-full bg-surface-subtle text-accent flex items-center justify-center text-2xl font-bold border-4 border-accent/20 shadow-inner">
            {initials}
          </div>
          <div>
            <h3 className="font-bold text-text-primary text-xl mb-1">{displayName}</h3>
            <p className="text-text-secondary text-sm font-medium">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <FormLabel className="text-[11px] uppercase tracking-widest font-bold text-text-muted mb-2 block" required>First Name</FormLabel>
              <Input className="rounded-xl border-border/60 bg-surface-subtle" error={!!errors.first_name} {...register("first_name")} />
              <FormMessage error={errors.first_name?.message} />
            </div>
            <div>
              <FormLabel className="text-[11px] uppercase tracking-widest font-bold text-text-muted mb-2 block">Last Name</FormLabel>
              <Input className="rounded-xl border-border/60 bg-surface-subtle" error={!!errors.last_name} {...register("last_name")} />
              <FormMessage error={errors.last_name?.message} />
            </div>
          </div>

          <div>
            <FormLabel className="text-[11px] uppercase tracking-widest font-bold text-text-muted mb-2 block">Personal Bio</FormLabel>
            <textarea
              className="w-full px-4 py-3 rounded-2xl text-sm transition-all outline-none border border-border/60 bg-surface-subtle text-text-primary focus:border-accent/40 focus:ring-1 focus:ring-accent/40 min-h-[100px] resize-none"
              placeholder="Share a little bit about yourself..."
              {...register("bio")}
            />
            <FormMessage error={errors.bio?.message} />
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="submit" isLoading={isUpdatingProfile} disabled={!isDirty} className="rounded-full px-8 bg-text-primary text-page hover:bg-text-secondary hover:scale-105 transition-all">
              Save Changes
            </Button>
          </div>
        </form>
      </section>

      {/* 2. Appearance Preview */}
      <section className="bg-surface border border-border/40 rounded-[2rem] p-8 md:p-10 shadow-sm">
        <h2 className="text-xl font-bold flex items-center gap-3 text-text-primary mb-8 tracking-tight">
          <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center text-info">
            <Monitor className="w-5 h-5" />
          </div>
          Appearance
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { mode: "LIGHT", icon: Sun, label: "Light", preview: "bg-[#F8F9FC] border-[#E2E8F0]" },
            { mode: "DARK", icon: Moon, label: "Dark", preview: "bg-[#0B1120] border-[#1E293B]" },
            { mode: "SYSTEM", icon: Monitor, label: "System", preview: "bg-gradient-to-br from-[#F8F9FC] to-[#0B1120] border-border/40" },
          ].map(({ mode, icon: Icon, label, preview }) => (
            <button
              key={mode}
              type="button"
              onClick={() => handleSetTheme(mode as "LIGHT" | "DARK" | "SYSTEM")}
              className={`group flex flex-col items-center justify-center gap-4 p-6 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden ${profileData?.preferred_theme === mode ? "border-accent bg-accent/5 ring-4 ring-accent/10" : "border-border/60 hover:border-accent/40 bg-surface"}`}
            >
              <div className={`absolute inset-0 opacity-20 transition-transform duration-500 group-hover:scale-110 ${preview}`} />
              <div className="relative z-10 w-12 h-12 rounded-full bg-surface shadow-sm border border-border/60 flex items-center justify-center text-text-primary group-hover:text-accent transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <span className="relative z-10 text-sm font-bold tracking-wide text-text-primary">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. AI & Personalization */}
      <section className="bg-surface border border-border/40 rounded-[2rem] p-8 md:p-10 shadow-sm">
        <h2 className="text-xl font-bold flex items-center gap-3 text-text-primary mb-6 tracking-tight">
          <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center text-warning">
            <Sparkles className="w-5 h-5" />
          </div>
          AI Context
        </h2>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 p-6 rounded-3xl bg-surface-subtle border border-border/40">
          <div className="flex-1">
            <h4 className="text-base font-bold text-text-primary mb-2">
              Context-Aware Assistant
            </h4>
            <p className="text-sm text-text-secondary leading-relaxed font-medium">
              Allow the AI companion to read your recent Journal and Mood Tracker entries. This enables highly personalized insights and empathetic reflection.
            </p>
          </div>
          <div className="shrink-0">
            <label className="relative inline-flex items-center cursor-pointer group">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={!!profileData?.ai_analysis_enabled}
                onChange={handleToggleConsent}
                disabled={isUpdatingPref}
              />
              <div className="w-14 h-8 bg-border/60 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-border after:border after:rounded-full after:h-6 after:w-6 after:transition-all after:shadow-sm peer-checked:bg-accent transition-colors group-hover:opacity-90"></div>
            </label>
          </div>
        </div>
      </section>

      {/* 4. Privacy & Safety */}
      <section className="space-y-4">
        <div className="flex gap-4 items-start p-6 bg-surface border border-border/40 rounded-3xl shadow-sm">
          <AlertCircle className="w-6 h-6 text-text-muted shrink-0" />
          <div>
            <h4 className="font-bold text-text-primary text-sm tracking-wide uppercase mb-1">Your Data is Yours</h4>
            <p className="text-sm text-text-secondary font-medium leading-relaxed">
              Your Journal entries and Mood Tracker information belong to you. We only use dashboard information for features you explicitly enable.
            </p>
          </div>
        </div>
        
        <div className="flex gap-4 items-start p-6 bg-danger/5 border border-danger/20 rounded-3xl shadow-sm">
          <Shield className="w-6 h-6 text-danger shrink-0" />
          <div>
            <h4 className="font-bold text-danger text-sm tracking-wide uppercase mb-1">Not a Medical Replacement</h4>
            <p className="text-sm text-danger/80 font-medium leading-relaxed mb-3">
              This application provides AI-guided mental health first-aid and tracking, but is NOT a replacement for professional medical care or therapy.
            </p>
            <a href="/resources" className="inline-flex items-center gap-1.5 text-xs font-bold text-danger hover:text-danger-hover transition-colors">
              View Emergency Resources
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* 5. Account */}
      <section className="pt-8 flex justify-center">
        <Button 
          variant="outline" 
          onClick={handleLogout}
          isLoading={isLoggingOut}
          className="rounded-full px-8 border-danger/30 text-danger hover:bg-danger hover:text-white transition-all shadow-sm"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out of Account
        </Button>
      </section>
    </div>
  );
};
