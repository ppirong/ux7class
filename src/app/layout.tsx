import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/ui/themes";
import { koKR } from "@clerk/localizations";
import AuthButtons from "@/components/AuthButtons";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { Toaster } from "@/components/ui/sonner";
import { LoadingProvider } from "@/context/LoadingContext";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { LoadingButton } from "@/components/LoadingButton";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "UX7CLASS",
  description: "Weather app with authentication",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark">
      <body
        className={`${poppins.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        <ClerkProvider
          localization={koKR}
          signInFallbackRedirectUrl="/"
          signUpFallbackRedirectUrl="/"
          afterSignOutUrl="/"
          appearance={{
            theme: dark,
            options: {
              showOptionalFields: true,
            },
            elements: {
              userButtonBox: {
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "calc(var(--radius) - 2px)",
              },
              userButtonTrigger: {
                backgroundColor: "hsl(var(--card))",
                color: "hsl(var(--card-foreground))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "calc(var(--radius) - 2px)",
                "&:hover": {
                  backgroundColor: "hsl(var(--accent))",
                  color: "hsl(var(--accent-foreground))",
                },
              },
              userButtonPopoverCard: {
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                color: "hsl(var(--card-foreground))",
                borderRadius: "calc(var(--radius))",
                backdropFilter: "blur(20px)",
                boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.1), 0 4px 6px -2px rgb(0 0 0 / 0.05)",
              },
              userButtonPopoverMain: {
                backgroundColor: "hsl(var(--card))",
                color: "hsl(var(--card-foreground))",
              },
              userButtonPopoverFooter: {
                backgroundColor: "hsl(var(--card))",
                borderTop: "1px solid hsl(var(--border))",
                color: "hsl(var(--card-foreground))",
              },
              userButtonPopoverActionButton: {
                backgroundColor: "transparent",
                color: "hsl(var(--card-foreground))",
                "&:hover": {
                  backgroundColor: "hsl(var(--accent))",
                  color: "hsl(var(--accent-foreground))",
                },
              },
              userButtonPopoverActionButtonText: {
                color: "hsl(var(--card-foreground))",
              },
            },
          }}
        >
          <LoadingProvider>
            <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
              <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <LoadingButton
                  href="/"
                  variant="ghost"
                  className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent hover:opacity-80 transition-all duration-300 hover:scale-105 cursor-pointer p-0 h-auto hover:bg-transparent"
                  aria-label="홈으로 이동"
                  useGlobalLoading={true}
                  loadingText="홈으로 이동 중..."
                >
                  UX7CLASS
                </LoadingButton>
                <AuthButtons />
              </div>
            </header>
            <main>{children}</main>
            <LoadingOverlay />
            <GoogleAnalytics GA_TRACKING_ID="G-2NT086J097" />
            <Toaster 
              position="bottom-right"
              expand={true}
              richColors={true}
              closeButton={true}
            />
          </LoadingProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
