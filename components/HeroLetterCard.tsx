export default function HeroLetterCard({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden rounded-lg bg-stone-100 text-stone-800 shadow-[0_18px_40px_rgba(0,0,0,0.35)] ${className}`}
    >
      <div className="p-4">
        <p className="font-serif text-[13px] font-semibold text-stone-900">Letter of instruction</p>
        <p className="mt-2 font-serif text-[11px] leading-snug text-stone-700">
          This letter is for my wife. It explains how to recover the Bitcoin I hold. It does not contain the seed words.
        </p>
        <p className="mt-3 text-[10px] font-medium uppercase tracking-wide text-stone-500">Write by hand</p>
        <div className="mt-2 space-y-2.5">
          <div className="border-b border-dotted border-stone-400" />
          <div className="border-b border-dotted border-stone-400" />
          <div className="border-b border-dotted border-stone-400" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-stone-100 to-transparent" />
    </div>
  );
}