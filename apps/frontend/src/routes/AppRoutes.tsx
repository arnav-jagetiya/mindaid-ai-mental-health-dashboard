import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import { RootLayout } from "@/layouts/RootLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";

import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { PublicRoute } from "@/routes/PublicRoute";

const LoginPage = React.lazy(() => import("@/features/auth/pages/LoginPage"));
const RegisterPage = React.lazy(() => import("@/features/auth/pages/RegisterPage"));
const ForgotPasswordPage = React.lazy(() => import("@/features/auth/pages/ForgotPasswordPage"));
const ResetPasswordPage = React.lazy(() => import("@/features/auth/pages/ResetPasswordPage"));
const VerifyEmailPage = React.lazy(() => import("@/features/auth/pages/VerifyEmailPage"));

const LandingPage = React.lazy(() => import("@/features/landing/pages/LandingPage"));
const DashboardPage = React.lazy(() => import("@/features/dashboard/pages/DashboardPage"));
const JournalListPage = React.lazy(() => import("@/features/journal/pages/JournalListPage"));
const MoodTrackerPage = React.lazy(() => import("@/features/mood/pages/MoodTrackerPage"));
const ResourcesCatalogPage = React.lazy(() => import("@/features/resources/pages/ResourcesCatalogPage"));
const AIInsightsPage = React.lazy(() => import("@/features/insights/pages/AIInsightsPage"));
const UserProfilePage = React.lazy(() => import("@/features/profile/pages/UserProfilePage"));

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        {/* Public Authentication Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
          </Route>
        </Route>

        {/* Protected Dashboard Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/journal" element={<JournalListPage />} />
            <Route path="/mood" element={<MoodTrackerPage />} />
            <Route path="/resources" element={<ResourcesCatalogPage />} />
            <Route path="/insights" element={<AIInsightsPage />} />
            <Route path="/profile" element={<UserProfilePage />} />
          </Route>
        </Route>

        {/* Fallbacks */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

