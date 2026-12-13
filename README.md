# My Bitcoin Letter

Live site: [https://mybitcoinletter.com](https://mybitcoinletter.com)

A guided, browser-based Bitcoin inheritance planner that helps someone with self-custodied Bitcoin leave a clear sealed letter so a trusted person can find and recover the coins after their death.

It asks structured questions (multiple choice), builds a printable letter with blank lines for handwritten personal details, and includes a short checklist and next steps. Sensitive facts such as names, locations, seed words and PINs are meant to be written by hand on paper — not typed into the site.

## Who it is for

People who hold Bitcoin in self-custody (for example on a hardware wallet) and want simple, plain-English instructions for their family or executor. It is aimed at individuals and families, not at firms or custodians.

## Privacy design

- **No free-text inputs for personal data.** The planner uses fixed choices. Names, backup places and similar details appear as blank lines to complete offline.
- **Nothing user-specific leaves the browser.** Letter content is assembled locally. Exports (for example Word) are generated on your device.
- **Content Security Policy.** Responses send a strict CSP plus related hardening headers (`Referrer-Policy`, `X-Content-Type-Options`, `Permissions-Policy`) so the page can only talk to itself and anonymous analytics.
- **Anonymous analytics only.** Optional Vercel Analytics and named click/step events may be recorded to improve the tool. Those events must not include typed text or personal values — only enum-style labels such as a step number or recommendation id.

## Run locally

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm test        # vitest
npm run lint    # eslint
```

## Report problems

Use [GitHub Issues](https://github.com/dazeaston/my-bitcoin-letter/issues) for bugs, wording fixes and feature ideas.

**Never post seed words, PINs, wallet details, or other secrets in an issue.** See [SECURITY.md](./SECURITY.md).

## Disclaimer

This project is **educational only**. It is not legal, tax or financial advice. It does not recommend buying, selling or holding Bitcoin or any other cryptoasset. Inheritance and probate rules differ by country and region — take advice from a qualified professional where you live before you rely on any plan.

## Rights

© 2026 Darren Easton. All rights reserved.
The source is published so anyone can review how the tool works.
