export type ExchangeLink = {
  id: string;
  name: string;
  bereavementUrl: string | null;
  verifiedOn: string | null;
  /** Shown instead of the generic help-centre fallback when there is no official URL. */
  fallbackNote?: string;
};

// Gemini and Bitstamp had no published deceased-account page on 2026-11-22.
export const EXCHANGES: readonly ExchangeLink[] = [
  {
    id: "coinbase",
    name: "Coinbase",
    bereavementUrl:
      "https://help.coinbase.com/en/coinbase/managing-my-account/other/how-do-i-gain-access-to-a-deceased-family-members-coinbase-account",
    verifiedOn: "2026-11-22",
  },
  {
    id: "kraken",
    name: "Kraken",
    bereavementUrl: "https://support.kraken.com/articles/deceased-client-account-claims",
    verifiedOn: "2026-11-22",
  },
  {
    id: "binance",
    name: "Binance",
    bereavementUrl: "https://www.binance.com/en/support/faq/detail/0721ea7321be4efabf19bcc3178f14c9",
    verifiedOn: "2026-11-22",
  },
  {
    id: "crypto-com",
    name: "Crypto.com",
    bereavementUrl: null,
    verifiedOn: null,
    fallbackNote:
      "Crypto.com doesn't publish a dedicated page. Contact them through the in-app chat or the help centre.",
  },
  { id: "gemini", name: "Gemini", bereavementUrl: null, verifiedOn: null },
  { id: "bitstamp", name: "Bitstamp", bereavementUrl: null, verifiedOn: null },
  {
    id: "revolut",
    name: "Revolut",
    bereavementUrl:
      "https://help.revolut.com/help/more/legal-topics/what-happens-to-a-revolut-account-if-the-account-holder-passes-away/",
    verifiedOn: "2026-11-22",
  },
  {
    id: "etoro",
    name: "eToro",
    bereavementUrl:
      "https://help.etoro.com/s/article/what-happens-to-an-etoro-account-after-an-investor-passes-away?language=en_GB",
    verifiedOn: "2026-11-22",
  },
];

/** Ids whose official link was last checked more than 12 months ago. */
export function findStaleExchangeLinks(links: readonly ExchangeLink[], today = new Date()): string[] {
  const cutoff = new Date(today);
  cutoff.setMonth(cutoff.getMonth() - 12);
  return links
    .filter((link) => {
      if (!link.verifiedOn) return false;
      return new Date(link.verifiedOn) < cutoff;
    })
    .map((link) => link.id);
}
