import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { registerSchema, RegisterSchemaType } from "@/features/auth/schemas/authSchema";
import { useRegisterMutation } from "@/features/auth/hooks/useAuthMutations";
import { AuthCardHeader } from "@/features/auth/components/AuthCardHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormLabel } from "@/components/forms/FormLabel";
import { FormMessage } from "@/components/forms/FormMessage";

export const RegisterForm: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: registerUser, isPending } = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterSchemaType) => {
    registerUser(data);
  };

  return (
    <div className="w-full">
      <AuthCardHeader
        title="Create Account"
        subtitle="Start your private wellbeing journey"
      />

      <div className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <FormLabel required htmlFor="firstName">First Name</FormLabel>
              <Input
                id="firstName"
                placeholder="Enter your first name"
                disabled={isPending}
                error={!!errors.first_name}
                className="bg-surface border-border/60 focus:bg-page"
                {...register("first_name")}
              />
              <FormMessage error={errors.first_name?.message} />
            </div>
            <div className="space-y-1.5">
              <FormLabel required htmlFor="lastName">Last Name</FormLabel>
              <Input
                id="lastName"
                placeholder="Enter your last name"
                disabled={isPending}
                error={!!errors.last_name}
                className="bg-surface border-border/60 focus:bg-page"
                {...register("last_name")}
              />
              <FormMessage error={errors.last_name?.message} />
            </div>
          </div>

          <div className="space-y-1.5">
            <FormLabel required htmlFor="email">Email Address</FormLabel>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              disabled={isPending}
              autoComplete="email"
              error={!!errors.email}
              className="bg-surface border-border/60 focus:bg-page"
              {...register("email")}
            />
            <FormMessage error={errors.email?.message} />
          </div>

          <div className="space-y-1.5">
            <FormLabel required htmlFor="password">Password</FormLabel>
            <div className="relative flex items-center">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                disabled={isPending}
                autoComplete="new-password"
                error={!!errors.password}
                className="pr-10 bg-surface border-border/60 focus:bg-page"
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-text-muted hover:text-text-primary transition-colors p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <FormMessage error={errors.password?.message} />
            <p className="text-[11px] text-text-muted mt-1.5">
              Must be at least 8 characters with 1 number.
            </p>
          </div>

          <Button type="submit" className="w-full mt-2 bg-text-primary hover:bg-text-secondary text-page font-bold rounded-xl py-6 shadow-xl shadow-text-primary/10 transition-transform hover:scale-[1.02]" isLoading={isPending}>
            Create Account
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-text-secondary font-medium">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-accent hover:text-text-primary transition-colors">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};



