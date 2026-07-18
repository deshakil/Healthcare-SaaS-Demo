import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { AppointmentsProvider } from "@/components/providers/appointments-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { MotionProvider } from "@/components/providers/motion-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { WalkthroughProvider } from "@/components/providers/walkthrough-provider";
import { WalkthroughOverlay } from "@/components/walkthrough/walkthrough-overlay";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Meridian — Book Online Consultations with Trusted Doctors",
    template: "%s · Meridian",
  },
  description:
    "Secure one-to-one video consultations powered by AI transcription. Book an online consultation with a trusted doctor in minutes.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6fafb" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1417" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-dvh font-sans",
          fontSans.variable,
          fontMono.variable,
        )}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-elevated focus:outline-none"
        >
          Skip to main content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <AppointmentsProvider>
              <WalkthroughProvider>
                <MotionProvider>
                  {children}
                  <WalkthroughOverlay />
                  <Toaster />
                </MotionProvider>
              </WalkthroughProvider>
            </AppointmentsProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
