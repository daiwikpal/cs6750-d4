import "./globals.css";
import { SessionProvider } from "@/components/Session";
import { ViewportGate } from "@/components/ViewportGate";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Lecture Checks" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <ViewportGate>{children}</ViewportGate>
        </SessionProvider>
      </body>
    </html>
  );
}
