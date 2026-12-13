"use client";

import { useEffect, useState } from "react";
import TrackedLink from "@/components/TrackedLink";
import { primaryLinkClass } from "@/lib/ui";

export default function StickyCta() {
  const [pastHero, setPastHero] = useState(false);
  const [nearEnd, setNearEnd] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const finalCta = document.getElementById("final-cta");
    const footer = document.getElementById("site-footer");
    if (!hero) return;

    const heroObserver = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting), {
      threshold: 0,
    });
    heroObserver.observe(hero);

    const endTargets = [finalCta, footer].filter((el): el is HTMLElement => Boolean(el));
    const visibility = new Map<Element, boolean>();
    const endObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visibility.set(entry.target, entry.isIntersecting);
        setNearEnd([...visibility.values()].some(Boolean));
      },
      { threshold: 0 },
    );
    for (const target of endTargets) {
      visibility.set(target, false);
      endObserver.observe(target);
    }

    return () => {
      heroObserver.disconnect();
      endObserver.disconnect();
    };
  }, []);

  const visible = pastHero && !nearEnd;

  return (
    <div
      className={`no-print fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-[#0c0c0c]/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-opacity duration-200 lg:hidden motion-reduce:transition-none ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!visible}
    >
      <TrackedLink location="sticky" className={`${primaryLinkClass} w-full`} tabIndex={visible ? undefined : -1}>
        Create your letter
      </TrackedLink>
    </div>
  );
}
