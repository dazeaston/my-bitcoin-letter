"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { track } from "@/lib/track";

export default function TrackedLink({
  location,
  className,
  children,
}: {
  location: "hero" | "header" | "preview" | "sticky" | "footer";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href="/planner" className={className} onClick={() => track("landing_cta_click", { location })}>
      {children}
    </Link>
  );
}
