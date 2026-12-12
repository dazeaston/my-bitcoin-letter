import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Create a plain-English sealed letter so your family can recover your self-custodied Bitcoin. Educational guidance only. No personal data collected.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Bitcoin Inheritance Planner – Simple Letter for Self-Custody",
    template: `%s · ${SITE_NAME}`,
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Bitcoin Inheritance Planner – Simple Letter for Self-Custody",
    description,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bitcoin Inheritance Planner – Simple Letter for Self-Custody",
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
