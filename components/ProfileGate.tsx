"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useProfile } from "@/store/profile";

/**
 * Redirects to /onboarding until a chart exists. Children render immediately
 * (with skeletons) — the redirect happens after hydration to avoid flicker.
 */
export default function ProfileGate({ children }: { children: React.ReactNode }) {
  const { chart, hydrated } = useProfile();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    if (!chart && pathname !== "/onboarding") router.replace("/onboarding");
    if (chart && pathname === "/onboarding") router.replace("/");
  }, [hydrated, chart, pathname, router]);

  return <>{children}</>;
}
