import Link from "next/link";
import { LETTER_DISCLAIMER } from "@/lib/letterContent";
import { SOURCE_CODE_URL } from "@/lib/site";
import { textLinkClass } from "@/lib/ui";

async function CopyrightNotice() {
  "use cache";
  const year = new Date().getFullYear();
  return <p className="mt-4 text-xs text-zinc-500">© {year} Darren Easton. All rights reserved.</p>;
}

export default function SiteFooter() {
  return (
    <footer id="site-footer" className="no-print mt-auto border-t border-zinc-800">
      <div className="mx-auto w-full max-w-5xl px-6 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-10">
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
        <CopyrightNotice />
      </div>
    </footer>
  );
}
