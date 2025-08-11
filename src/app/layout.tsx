import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { koKR } from "@clerk/localizations";
import AuthButtons from "@/components/AuthButtons";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "아이따셔",
  description: "Weather app with authentication",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      localization={koKR}
      appearance={{
        baseTheme: dark,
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
      <html lang="ko" className="dark">
        <body
          className={`${poppins.variable} antialiased`}
          suppressHydrationWarning={true}
        >
          <header className="border-b border-border">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
              <h1 className="text-xl font-bold">아이따셔</h1>
              <AuthButtons />
            </div>
          </header>
          <main>{children}</main>
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
