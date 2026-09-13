import { useMutation } from "@tanstack/react-query";
import { loginApi, registerApi } from "@/features/auth/api/authApi";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/error";

export function useLoginMutation() {
  const { login } = useAuth();

  return useMutation({
    mutationFn: loginApi,
    onSuccess: async (data) => {
      await login(data.tokens, data.user);
      toast.success(`Welcome back, ${data.user.full_name}!`);
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}

export function useRegisterMutation() {
  const { login } = useAuth();

  return useMutation({
    mutationFn: registerApi,
    onSuccess: async (data) => {
      await login(data.tokens, data.user);
      toast.success("Account created successfully!");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}
