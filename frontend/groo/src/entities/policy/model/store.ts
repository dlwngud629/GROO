import { create } from "zustand";
import type { Policy } from "../../../shared/api/policy";

interface PolicyStore {
  allPolicies: Policy[];
  isLoaded: boolean;
  setPolicies: (policies: Policy[]) => void;
  clearPolicies: () => void;
}

export const usePolicyStore = create<PolicyStore>((set) => ({
  allPolicies: [],
  isLoaded: false,
  setPolicies: (policies) => set({ allPolicies: policies, isLoaded: true }),
  clearPolicies: () => set({ allPolicies: [], isLoaded: false }),
}));
