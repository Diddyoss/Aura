import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import ProfileGate from "@/components/ProfileGate";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aurum",
  description: "Personal numerology, zodiac and tarot — obsidian & gold.",
  manifest: "/manifest.webmanifest",
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "Aurum", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${inter.variable} font-body bg-base text-ink`}>
        <ProfileGate>
          <div className="mx-auto min-h-dvh w-full max-w-md px-5 pb-28 pt-6 sm:max-w-lg">
            {children}
          </div>
          <BottomNav />
        </ProfileGate>
      </body>
    </html>
  );
}
