import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SafeRoom — Agent evidence & review",
    template: "%s · SafeRoom",
  },
  description:
    "SafeRoom is an interactive agent evidence and review product demonstration built around recorded scenarios.",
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
