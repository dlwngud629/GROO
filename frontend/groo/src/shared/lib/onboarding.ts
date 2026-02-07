const CHILD_ONBOARDING_PENDING_KEY = "groo-child-onboarding-pending";

const getStorage = (): Storage | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return window.sessionStorage;
};

export const markChildOnboardingPending = (): void => {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(CHILD_ONBOARDING_PENDING_KEY, "1");
  // 과거 로컬 영구 플래그가 남아있으면 즉시 정리
  window.localStorage.removeItem(CHILD_ONBOARDING_PENDING_KEY);
};

export const isChildOnboardingPending = (): boolean => {
  const storage = getStorage();
  if (!storage) return false;
  return storage.getItem(CHILD_ONBOARDING_PENDING_KEY) === "1";
};

export const clearChildOnboardingPending = (): void => {
  const storage = getStorage();
  if (!storage) return;
  storage.removeItem(CHILD_ONBOARDING_PENDING_KEY);
  window.localStorage.removeItem(CHILD_ONBOARDING_PENDING_KEY);
};
