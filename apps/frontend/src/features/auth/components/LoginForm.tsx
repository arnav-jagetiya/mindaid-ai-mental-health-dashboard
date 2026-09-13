import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { loginSchema, LoginSchemaType } from "@/features/auth/schemas/authSchema";
import { useLoginMutation } from "@/features/auth/hooks/useAuthMutations";
import { AuthCardHeader } from "@/features/auth/components/AuthCardHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormLabel } from "@/components/forms/FormLabel";
import { FormMessage } from "@/components/forms/FormMessage";

export const LoginForm: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [attemptedEmail, setAttemptedEmail] = useState("");
  const { mutate: login, isPending } = useLoginMutation();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: attemptedEmail,
    },
  });

  const onSubmit = (data: LoginSchemaType) => {
    setAttemptedEmail(data.email);
    login(data, {
      onError: () => {
        setValue("email", data.email);
      },
    });
  };

  return (
    <div className="w-full">
      <AuthCardHeader
        title="Sign In"
        subtitle="Welcome back to MindAid"
      />

      <div className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-1.5">
            <FormLabel required htmlFor="email">Email Address</FormLabel>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoFocus
              disabled={isPending}
              autoComplete="email"
              error={!!errors.email}
              aria-invalid={!!errors.email}
              className="bg-surface border-border/60 focus:bg-page"
              {...register("email")}
            />
            <FormMessage error={errors.email?.message} />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <FormLabel required htmlFor="password">Password</FormLabel>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors mb-0.5"
              >
                Forgot password?
              </Link>
            </div>
            
            <div className="relative flex items-center">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                disabled={isPending}
                autoComplete="current-password"
                error={!!errors.password}
                aria-invalid={!!errors.password}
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
          </div>

          <Button type="submit" className="w-full mt-2 bg-text-primary hover:bg-text-secondary text-page font-bold rounded-xl py-6 shadow-xl shadow-text-primary/10 transition-transform hover:scale-[1.02]" isLoading={isPending}>
            Sign In
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-text-secondary font-medium">
          Don't have an account?{" "}
          <Link to="/register" className="font-bold text-accent hover:text-text-primary transition-colors">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
};
