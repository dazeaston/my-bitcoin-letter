"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import TrackedLink from "@/components/TrackedLink";

export default function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      id="site-header"
      className={`no-print sticky top-0 z-40 h-16 border-b transition-colors ${
        scrolled ? "border-zinc-800 bg-[#0c0c0c]/95" : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-6 sm:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 whitespace-nowrap text-[clamp(0.875rem,2.6vw,1rem)] font-semibold text-white"
        >
          {/* Native img keeps the SVG crisp at 24px without next/image SVG limits. */}
          <img src="/icon.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
          My Bitcoin Letter
        </Link>
        <nav className="flex shrink-0 items-center gap-4 md:gap-6" aria-label="Site">
          <Link
            href="/approaches"
            className="hidden text-sm text-zinc-300 hover:text-[#f7931a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7931a] md:inline"
          >
            How it works
          </Link>
          <Link
            href="/faq"
            className="hidden text-sm text-zinc-300 hover:text-[#f7931a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7931a] md:inline"
          >
            FAQ
          </Link>
          {pathname === "/planner" ? null : (
            <TrackedLink
              location="header"
              className="inline-flex h-9 shrink-0 items-center rounded-full bg-[#f7931a] px-3.5 text-sm font-semibold text-zinc-950 hover:bg-[#ffb04a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931a]"
            >
              Create your letter
            </TrackedLink>
          )}
        </nav>
      </div>
    </header>
  );
}
