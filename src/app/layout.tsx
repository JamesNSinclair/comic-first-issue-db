import type { Metadata } from "next";

import { AppShell } from "@/components/layout/AppShell";
import { LocalProfileProvider } from "@/lib/profile/LocalProfileProvider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Fandom Roundup",
    template: "%s | Fandom Roundup"
  },
  description: "Track comics, films, TV, anime, and released comic ratings in one fandom release hub.",
  openGraph: {
    title: "Fandom Roundup",
    description: "Track comics, films, TV, anime, and released comic ratings in one fandom release hub.",
    siteName: "Fandom Roundup",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Fandom Roundup",
    description: "Track comics, films, TV, anime, and released comic ratings in one fandom release hub."
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased">
        <LocalProfileProvider>
          <AppShell>{children}</AppShell>
        </LocalProfileProvider>
      </body>
    </html>
  );
}
