import React from "react";
import { Link } from "react-router-dom";
import { MailCheck, ArrowLeft } from "lucide-react";
import { AuthCardHeader } from "@/features/auth/components/AuthCardHeader";
import { Badge } from "@/components/ui/Badge";

const VerifyEmailPage: React.FC = () => {
  return (
    <div className="w-full text-center">
      <AuthCardHeader
        title="Email Verification"
        subtitle="Verify your email address"
      />

      <div className="space-y-6 pt-6">
        <div className="p-6 rounded-2xl bg-warning/5 border border-warning/20 text-warning text-sm flex flex-col items-center gap-3 shadow-inner">
          <div className="p-3 rounded-full bg-warning/20 text-warning shadow-sm">
            <MailCheck className="w-6 h-6" />
          </div>
          <Badge variant="warning">Backend Milestone Pending</Badge>
          <p className="text-sm leading-relaxed text-warning/80 mt-1 font-medium max-w-xs">
            Email verification confirmation links are pending backend email service integration.
          </p>
        </div>

        <div className="pt-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
