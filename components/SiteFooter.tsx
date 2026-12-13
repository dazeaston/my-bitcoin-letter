import Link from "next/link";
import { LETTER_DISCLAIMER } from "@/lib/letterContent";
import { SOURCE_CODE_URL } from "@/lib/site";
import { textLinkClass } from "@/lib/ui";

export default function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t border-zinc-800">
      <div className="mx-auto w-full max-w-5xl px-6 py-8 sm:px-10">
        <p className="text-sm leading-6 text-zinc-400">{LETTER_DISCLAIMER}</p>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/disclaimer" className={textLinkClass}>
            Full disclaimer
          </Link>
          <Link href="/faq" className={textLinkClass}>
            Common questions
          </Link>
          <Link href="/privacy" className={textLinkClass}>
            Privacy
          </Link>
          <a
            href={SOURCE_CODE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={textLinkClass}
          >
            Source code
          </a>
        </p>
      </div>
    </footer>
  );
}
