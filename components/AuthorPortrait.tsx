"use client";

import { useState } from "react";

const circleClass = "rounded-full border-2 border-[#f7931a]/30 object-cover";
const sizeClass = "size-14 shrink-0 sm:size-[72px]";

export default function AuthorPortrait() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        aria-hidden="true"
        className={`grid place-items-center bg-[#2a2116] text-sm font-semibold text-[#f7931a] ${sizeClass} ${circleClass}`}
      >
        DE
      </span>
    );
  }

  return (
    <picture className={`block ${sizeClass}`}>
      <source
        type="image/webp"
        srcSet="/author/darren-easton-96.webp 96w, /author/darren-easton-192.webp 192w"
        sizes="(max-width: 639px) 56px, 72px"
      />
      <img
        src="/author/darren-easton-96.jpg"
        srcSet="/author/darren-easton-96.jpg 96w, /author/darren-easton-192.jpg 192w"
        sizes="(max-width: 639px) 56px, 72px"
        width={72}
        height={72}
        alt="Darren Easton"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`size-full ${circleClass}`}
      />
    </picture>
  );
}
