export const primaryButtonClass =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-[#f7931a] px-6 text-base font-medium text-zinc-950 hover:bg-[#ffb04a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931a] disabled:cursor-not-allowed disabled:opacity-40";

export const primaryLinkClass =
  "inline-flex min-h-14 items-center justify-center rounded-full bg-[#f7931a] px-8 text-lg font-semibold text-zinc-950 hover:bg-[#ffb04a]";

export const secondaryButtonClass =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-zinc-600 bg-zinc-900 px-4 py-2 text-sm text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931a] disabled:cursor-not-allowed disabled:opacity-40";

export const textLinkClass =
  "text-[#f7931a] underline underline-offset-4 hover:text-[#ffd19a]";

export function choiceClass(selected: boolean) {
  return `flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm text-zinc-100 ${
    selected
      ? "border-[#f7931a] bg-[#2a2116]"
      : "border-zinc-700 bg-zinc-900 hover:border-zinc-500"
  } focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#f7931a]`;
}

export const radioClass =
  "peer col-start-1 row-start-1 size-4 cursor-pointer appearance-none rounded-full border border-zinc-500 bg-zinc-950 checked:border-[#f7931a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931a]";

export const radioDotClass =
  "pointer-events-none col-start-1 row-start-1 size-2 rounded-full bg-[#f7931a] opacity-0 peer-checked:opacity-100";
