import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Roboto } from "next/font/google";
import "./globals.css";
import { CompareProvider } from "@/components/compare-context";
import { AppShell } from "@/components/app-shell";

const roboto = Roboto({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "SchoolLens India — Actual School Costs & Verified Parent Reviews",
  description:
    "Compare actual annual school expenses, verified anonymous parent reviews, teacher attention, and transport insights in Andheri West, Mumbai.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${roboto.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-background text-foreground font-sans">
        <CompareProvider>
          <AppShell>{children}</AppShell>
        </CompareProvider>
      </body>
    </html>
  );
}
