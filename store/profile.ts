"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { UserChart } from "@/lib/types";

interface ProfileState {
  /** Supabase anonymous user id, or a local random id when Supabase is absent. */
  userId: string | null;
  chart: UserChart | null;
  /** True once persisted state has been read back from localStorage. */
  hydrated: boolean;
  setProfile: (chart: UserChart, userId: string) => void;
  clearProfile: () => void;
  setHydrated: () => void;
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      userId: null,
      chart: null,
      hydrated: false,
      setProfile: (chart, userId) => set({ chart, userId }),
      clearProfile: () => set({ chart: null, userId: null }),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "aurum-profile",
      partialize: (s) => ({ userId: s.userId, chart: s.chart }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
