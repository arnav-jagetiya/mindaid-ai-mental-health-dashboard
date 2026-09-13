import React from "react";
import { Outlet } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { AppProviders } from "@/components/providers/AppProviders";
import { ErrorFallback } from "@/components/feedback/ErrorFallback";

export const RootLayout: React.FC = () => {
  return (
    <AppProviders>
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <Outlet />
      </ErrorBoundary>
    </AppProviders>
  );
};
