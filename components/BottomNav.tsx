"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Grid3x3, Moon, User, Wind } from "lucide-react";

// Match (/compatibility) is intentionally absent to keep the bar at five
// items — it stays reachable from the home page's Quick match card.
const ITEMS = [
  { href: "/", label: "Today", Icon: Moon },
  { href: "/calculators", label: "Oracle", Icon: Grid3x3 },
  { href: "/fengshui", label: "Feng Shui", Icon: Wind },
  { href: "/discover", label: "Discover", Icon: Compass },
  { href: "/profile", label: "Chart", Icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/onboarding") return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-base/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-md items-stretch justify-between px-4 sm:max-w-lg">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex min-h-[44px] min-w-[44px] flex-1 flex-col items-center gap-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3"
            >
              <Icon
                size={20}
                strokeWidth={1.5}
                className={active ? "text-gold" : "text-ink-2"}
              />
              <span className={`text-[10px] tracking-wide ${active ? "text-gold" : "text-ink-2"}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
