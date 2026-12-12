"use client";

import { useEffect, useState } from "react";
import TrackedLink from "@/components/TrackedLink";
import { primaryLinkClass } from "@/lib/ui";

export default function StickyCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), { threshold: 0 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  if (!visible) return null;

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-[#0c0c0c]/95 p-3 lg:hidden">
      <TrackedLink location="sticky" className={`${primaryLinkClass} w-full`}>
        Create your letter
      </TrackedLink>
    </div>
  );
}
