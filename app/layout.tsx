import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SafeRoom — Agent evidence & review",
    template: "%s · SafeRoom",
  },
  description:
    "See what your coding agents actually did. Review recorded evidence, policy findings, attempts, and decisions in one place.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="sr-only focus:not-sr-only" href="#main-content">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
