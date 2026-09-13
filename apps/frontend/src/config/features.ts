export const FEATURES = {
  AI_INSIGHTS: true,
  JOURNAL: true,
  MOOD_TRACKING: true,
  RESOURCES: true,
  ONBOARDING_FLOW: false,
} as const;

export type FeatureFlag = keyof typeof FEATURES;

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return FEATURES[flag] ?? false;
}
