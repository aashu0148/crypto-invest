import type { Metadata } from "next";
import { Toaster, ServerWakeUp } from "@/shared/components";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pluggd - Thematic Crypto Funds",
  description:
    "Invest in curated thematic crypto funds with AI-powered insights. Web3, DeFi, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 antialiased">
        <Providers>
          {children}
          <Toaster />
          <ServerWakeUp />
        </Providers>
      </body>
    </html>
  );
}
