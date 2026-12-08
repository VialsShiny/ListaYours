import type { legalFr } from "@/content/voice-legal.fr";

/**
 * English legal pages, a full translation of `voice-legal.fr.ts`. The owner fills in
 * `contactEmail` before the site is shared; the French text stays the reference for the hosts.
 */
const contactEmail = "[CONTACT E-MAIL ADDRESS TO FILL IN]";

export const legalEn = {
  contactEmail,
  reviewNote:
    "This text is a starting point: it must be reviewed by a qualified person before it is considered compliant.",
  links: {
    mentions: "Legal notice",
    privacy: "Privacy",
    prefix: "By signing up, you accept the",
  },
  mentions: {
    eyebrow: "Legal",
    title: "Legal notice",
    sections: [
      {
        title: "Publisher",
        paragraphs: [
          "ListaYours is published on a non-professional basis by its owner, a private individual, who is also the author of the published list.",
          "In accordance with article 6 of the French law of 21 June 2004 on confidence in the digital economy, their identity and address have been given to the hosts below and are not published here.",
          `Publication director: the site owner. Contact: ${contactEmail}`,
        ],
      },
      {
        title: "Hosting",
        paragraphs: [
          "Site (interface): Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States.",
          "API: Northflank Ltd, 20-22 Wenlock Road, London N1 7GU, United Kingdom.",
          "Database: Neon Inc., 548 Market St PMB 90984, San Francisco, CA 94104, United States.",
        ],
      },
      {
        title: "Intellectual property",
        paragraphs: [
          "The texts, layout and code of ListaYours belong to their author. The names, images and brands of the products mentioned belong to their holders and only serve to describe the wishes on the list.",
        ],
      },
      {
        title: "Liability and links",
        paragraphs: [
          "Purchase links lead to third-party shops: ListaYours sells nothing, receives no payment and is not responsible for their content, prices or availability.",
        ],
      },
      {
        title: "Contact",
        paragraphs: [`For any question or report: ${contactEmail}`],
      },
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy",
    sections: [
      {
        title: "Who is responsible",
        paragraphs: [
          `The data controller is the site's publisher (see the legal notice). Contact: ${contactEmail}`,
        ],
      },
      {
        title: "Data collected",
        paragraphs: [
          "E-mail address, display name, password hash (never the password itself), profile photo if you add one, and the gifts you reserve.",
          "The list owner never sees which gifts are reserved, nor by whom.",
          "A strictly necessary session cookie keeps you signed in; no advertising cookie or audience measurement tool is used.",
        ],
      },
      {
        title: "Why this data",
        paragraphs: [
          "To create and protect your account, let you reserve a gift without duplicates, show your name and photo in your space, and secure the service. Legal basis: performing the service you ask for and the legitimate interest of protecting it.",
        ],
      },
      {
        title: "Retention",
        paragraphs: [
          "Your data is kept as long as your account exists. When you delete it, it is hidden and then permanently erased after 30 days.",
        ],
      },
      {
        title: "Recipients",
        paragraphs: [
          "The data is processed by the hosts listed in the legal notice (Vercel, Northflank, Neon), which may process it outside the European Union under standard contractual clauses. Nothing is sold or passed to third parties for commercial purposes.",
        ],
      },
      {
        title: "Your rights",
        paragraphs: [
          "You can access your data, correct it, erase it, object to its processing, ask for it to be restricted or ported, by writing to the contact address. You can also lodge a complaint with the CNIL (cnil.fr).",
        ],
      },
    ],
  },
} satisfies typeof legalFr;
