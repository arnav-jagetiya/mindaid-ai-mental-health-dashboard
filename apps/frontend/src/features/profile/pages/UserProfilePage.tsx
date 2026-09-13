import React from "react";
import { ProfileForm } from "@/features/profile/components/ProfileForm";

const UserProfilePage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-10">
      <div className="text-center md:text-left mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Profile & Settings
        </h1>
        <p className="text-base font-medium text-text-secondary mt-2">
          Manage your personal details, AI context, and workspace appearance.
        </p>
      </div>

      <ProfileForm />
    </div>
  );
};

export default UserProfilePage;
