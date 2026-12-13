import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "A free, private Bitcoin inheritance planner. Answer a few questions and print a clear letter your family can follow to recover your Bitcoin. No sign-up, nothing sensitive typed.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "My Bitcoin Letter – Free Bitcoin inheritance letter for your family",
    template: `%s · ${SITE_NAME}`,
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "My Bitcoin Letter – Free Bitcoin inheritance letter for your family",
    description,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "My Bitcoin Letter – Free Bitcoin inheritance letter for your family",
    description,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={{ colorScheme: "dark" }}
    >
      <body
        className="flex min-h-full flex-col bg-[#0c0c0c] text-zinc-100"
        style={{ backgroundColor: "#0c0c0c", color: "#f4f4f5" }}
      >
        <SiteHeader />
        {children}
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
