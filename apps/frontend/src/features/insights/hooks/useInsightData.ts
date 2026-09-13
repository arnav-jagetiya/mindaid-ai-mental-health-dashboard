import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchLatestInsight, generateFreshInsight } from "@/features/insights/api/insightApi";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/error";

export function useLatestInsight() {
  return useQuery({
    queryKey: ["insights", "latest"],
    queryFn: fetchLatestInsight,
  });
}

export function useGenerateInsightMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateFreshInsight,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      toast.success("Fresh AI insight generated successfully!");
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error));
    },
  });
}
