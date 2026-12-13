"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { track } from "@/lib/track";

export default function TrackedLink({
  location,
  className,
  children,
  id,
  tabIndex,
}: {
  location: "hero" | "header" | "preview" | "sticky" | "footer";
  className?: string;
  children: ReactNode;
  id?: string;
  tabIndex?: number;
}) {
  return (
    <Link
      id={id}
      href="/planner"
      className={className}
      tabIndex={tabIndex}
      onClick={() => track("landing_cta_click", { location })}
    >
      {children}
    </Link>
  );
}
