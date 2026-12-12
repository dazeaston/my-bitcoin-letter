export const NO_HARDWARE_WALLET = "I don't use one yet";

export type WalletOption = {
  label: string;
  url: string;
};

export const WALLET_OPTIONS: readonly WalletOption[] = [
  { label: "Trezor", url: "https://trezor.io" },
  { label: "BitBox02", url: "https://bitbox.swiss" },
  { label: "Ledger", url: "https://www.ledger.com" },
  { label: "Coldcard", url: "https://coldcard.com" },
  { label: "Other", url: "" },
  { label: NO_HARDWARE_WALLET, url: "" },
];

export function usesHardwareWallet(answer: string | undefined): boolean {
  if (!answer) return false;
  if (answer === NO_HARDWARE_WALLET || answer === "No / not sure") return false;
  return true;
}

/** Phrase that replaces a hard-coded Trezor / BitBox02 mention. Names only, no web address. */
export function walletDevicePhrase(label: string | undefined): string {
  if (!label || label === NO_HARDWARE_WALLET) {
    return "Trezor (Safe 3 or Safe 5) or a BitBox02";
  }
  if (label === "Other") {
    return "hardware wallet of the same make, bought from the manufacturer";
  }
  return label;
}

/** Host shown once in the checklist, such as trezor.io. */
export function walletHost(label: string | undefined): string {
  const match = WALLET_OPTIONS.find((option) => option.label === label);
  if (!match?.url) return "";
  return match.url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function walletFieldValue(label: string | undefined): string {
  if (!label || label === NO_HARDWARE_WALLET) return "";
  if (label === "Other") return "the same make of hardware wallet, bought from the manufacturer";
  return label;
}

const WITH_A = "Trezor (Safe 3 or Safe 5) or a BitBox02";
const WITHOUT_A = "Trezor (Safe 3 or Safe 5) or BitBox02";
const SUPPORT_PAIR = "(Trezor or BitBox)";
const SHAMIR_SENTENCE =
  "Shamir backup is a Trezor feature on the models that offer it. BitBox02 uses its own backup. Liana is a separate setup that can use these wallets.";

export function substituteWallet(markdown: string, label: string | undefined): string {
  const phrase = walletDevicePhrase(label);
  const support =
    !label || label === NO_HARDWARE_WALLET
      ? "(Trezor or BitBox, as examples)"
      : label === "Other"
        ? "(the manufacturer of that same wallet)"
        : `(${label})`;
  const shamir =
    label === "Trezor"
      ? SHAMIR_SENTENCE
      : "Shamir backup is a feature on some hardware wallets. Follow the manufacturer's official restore guide. Liana is a separate setup.";

  let next = markdown
    .split(WITH_A)
    .join(phrase)
    .split(WITHOUT_A)
    .join(phrase)
    .split(SUPPORT_PAIR)
    .join(support)
    .split(SHAMIR_SENTENCE)
    .join(shamir);

  if (!label || label === NO_HARDWARE_WALLET) {
    const needle = "directly from the manufacturer's website";
    next = next.replace(
      needle,
      `${needle} (Trezor and BitBox02 are examples, not requirements)`,
    );
  }
  return next;
}
