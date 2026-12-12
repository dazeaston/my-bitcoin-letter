import { SHORT_DISCLAIMER } from "@/lib/letterContent";

export const EXCHANGE_PAGE = {
  title: "If your Bitcoin is on an exchange",
  description:
    "What usually happens to Bitcoin held on an exchange when someone dies, and a list you print and fill in by hand.",
  intro: [
    "Bitcoin held on an exchange or app is usually handled much like a bank account when someone dies.",
    "The exchange holds it for you, so your family does not need any seed words.",
    "The biggest risk is that nobody knows the account exists.",
  ],
  usuallyTitle: "What usually happens",
  usually: [
    "The executor tells the exchange about the death.",
    "The exchange asks for documents. These usually include a death certificate, identification for the executor, and a court paper showing they can deal with the estate.",
    "Where there is a will, that court paper is usually a grant of probate in England and Wales, confirmation in Scotland, and letters testamentary in the United States.",
    "Where there is no will, it is usually called letters of administration in England and Wales and in the United States. Scotland still uses confirmation. The court appoints an executor-dative before that confirmation is issued.",
    "After its checks, the exchange either releases the funds to the estate or lets them be transferred, following its own process.",
    "Timescales and requirements vary by exchange and by country.",
  ],
  usuallyNote: "This is a general outline. Always follow the exchange's own process.",
  nowTitle: "What you should do now",
  now: [
    "Make a list of every exchange or app where you hold Bitcoin or other crypto.",
    "Tell your executor that the list exists and where it is kept.",
    "Keep it with your will papers or with your solicitor, not online.",
    "Do not write down passwords, 2FA codes or recovery codes. Your executor will not need them, because the exchange deals with the estate directly.",
    "Update the list when you open or close an account. A yearly check is a good habit.",
    "Consider mentioning in your will that crypto assets form part of your estate.",
  ],
  downloadTitle: "Exchange accounts list",
  downloadBody: "A one-page list you print and fill in by hand. Nothing is typed into this website.",
  linksIntro: "Each exchange has its own process. These links go to the exchange's official guidance.",
  linksFallback: "Search the exchange's help centre for 'deceased account' or 'bereavement'.",
  alsoTitle: "Do you also hold any Bitcoin yourself?",
  alsoBody:
    "If you also keep some Bitcoin on a hardware wallet or with a seed phrase, your family will need clear recovery instructions for that too.",
  alsoCta: "Create your recovery letter",
  disclaimer: SHORT_DISCLAIMER,
};

export const EXCHANGE_FAQ = [
  {
    question: "Does my family need my password?",
    answer: "No. The exchange deals with the executor directly. Do not write down passwords, 2FA codes or recovery codes.",
  },
  {
    question: "What if my family doesn't know which exchanges I use?",
    answer:
      "They may never find the Bitcoin. That is what the printed list is for. It tells them which accounts exist, without any passwords.",
  },
  {
    question: "Is Bitcoin on an exchange part of my estate?",
    answer:
      "Usually yes. HMRC treats cryptoassets as part of the estate, much like a bank account. That includes Bitcoin held with an exchange. In the United States, the IRS includes cryptocurrency in the estate for federal estate tax. Whether any tax is due, and who inherits it, depends on where you live. Check with a solicitor or lawyer.",
  },
  {
    question: "What about apps like Revolut or PayPal?",
    answer:
      "The same idea usually applies. Revolut and PayPal each have their own process when a customer dies. The executor deals with the provider directly, and does not need the password. Check that provider's own guidance, because the documents they ask for can differ.",
  },
] as const;
