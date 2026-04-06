import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { HouseholdProvider } from "@/hooks/useHousehold";
import { Toaster } from "@/components/ui/sonner";
import { Navigation } from "@/components/navigation";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SmartNest - Shared Living Management",
  description: "Roommate Finance & Shared Living Management Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-background text-foreground antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} forcedTheme="dark">
          <HouseholdProvider>
            <div className="flex flex-col md:flex-row min-h-screen">
              <Navigation />
              <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
                {children}
              </main>
            </div>
            <Toaster richColors position="top-right" />
          </HouseholdProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
