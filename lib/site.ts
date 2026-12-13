/** Single asset name. Change this if the product later covers more than Bitcoin. */
export const ASSET_NAME = "Bitcoin";

export const SITE_URL = "https://mybitcoinletter.com";

export const SITE_NAME = "My Bitcoin Letter";

/** Closing line for the heir's letter — official site anti-scam notice. */
export const LETTER_OFFICIAL_SITE_LINE =
  "This letter was made with mybitcoinletter.com. That site never asks for seed words, PINs or passphrases, and nobody from it will ever contact you.";

/** Public GitHub repository for source review. */
export const SOURCE_CODE_URL = "https://github.com/dazeaston/my-bitcoin-letter";

/** Sample letter in the hero instead of the photograph. The other layout stays in the code. */
export const HERO_VISUAL: "photo" | "sample" = "photo";

/** Shown after the FCA financial-promotion check was confirmed. */
export const SHOW_AUTHOR_SECTION = true;

// Portfolio link is hidden until a URL is set
export const AUTHOR_PORTFOLIO_URL = "";

export const AUTHOR = {
  links: [
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/darren-easton-38001328/",
      ariaLabel: "Darren Easton on LinkedIn (opens in a new tab)",
      logo: { src: "/icons/linkedin.png", width: 635, height: 540 },
    },
    {
      id: "x",
      label: "@dazeaston",
      href: "https://x.com/dazeaston",
      ariaLabel: "Darren Easton on X (opens in a new tab)",
      logo: { src: "/icons/x.png", width: 2400, height: 2453 },
    },
  ],
} as const;

/** When someone says they do not self-custody, ask if they also hold some Bitcoin themselves. */
export const ASK_MIXED_HOLDINGS = true;
