import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Specify.ai — Requirement Gathering Assistant",
  description: "AI-powered requirements gathering for Project Managers and clients",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Providers session={session}>{children}</Providers>
      </body>
    </html>
  );
}
