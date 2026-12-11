/* Legal pages (/legal/[slug]): the five policies from the India spec.
   The copy below is a clear, plain-language draft grounded in what the site
   actually promises (free collection, 2-hour reschedule window, encrypted
   results). Have it reviewed by counsel before launch. */

export interface LegalSection {
  h: string;
  body: readonly string[];
}
export interface LegalDoc {
  slug: string;
  title: string;
  dek: string;
  updated: string;
  sections: readonly LegalSection[];
}

export const LEGAL_DOCS: readonly LegalDoc[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    dek: "How we collect, use, and protect your information.",
    updated: "July 2026",
    sections: [
      {
        h: "What we collect",
        body: [
          "We collect the information you give us when you book a test: your name, contact details, address for home collection, and the details of the people you book for under My Family and Friends.",
          "When your sample is processed, we hold your test results so we can deliver your report, show trends over time, and let your reviewing physician do their job.",
        ],
      },
      {
        h: "How we use it",
        body: [
          "Your information is used to schedule collections, process samples, deliver reports to your account and on WhatsApp, and to power features you choose to use, like sharing a report with your preferred doctor.",
          "We do not sell your personal or health information. Ever.",
        ],
      },
      {
        h: "How we protect it",
        body: [
          "All results are encrypted in transit and at rest, and reviewed only by the authorizing physician. Access inside Mr Yoda is limited to the people who need it to deliver your service, in line with India's Digital Personal Data Protection (DPDP) Act.",
        ],
      },
      {
        h: "Your choices",
        body: [
          "You can download your reports, correct your details, and ask us to delete your account and data by writing to talktome@mryoda.com. We respond to every request within 30 days.",
        ],
      },
    ],
  },
  {
    slug: "terms-and-conditions",
    title: "Terms and Conditions",
    dek: "The terms of using Mr. Yoda.",
    updated: "July 2026",
    sections: [
      {
        h: "The service",
        body: [
          "Mr Yoda lets you book diagnostic tests and packages, collected at home or at a partner lab, processed on NABL-accredited infrastructure, with reports delivered to your account and on WhatsApp.",
          "Reports and AI explanations support your understanding — they are not a medical diagnosis. Always discuss results and treatment with a doctor.",
        ],
      },
      {
        h: "Bookings and prescriptions",
        body: [
          "Some tests are regulated and require a valid doctor's prescription. Where required, you must upload one before we can process the test; our team verifies uploads, usually within an hour.",
          "You confirm the details you give us at booking are accurate, including the identity of the person being tested.",
        ],
      },
      {
        h: "Membership",
        body: [
          "Mr Yoda Club membership is valid for one year from purchase and covers the member and their family: free home sample collection on every booking, a 10% discount on all tests capped at ₹1,000 per order, and 5% rewards on the net paid amount credited as wallet balance.",
        ],
      },
      {
        h: "Liability",
        body: [
          "We are responsible for delivering the services you book with reasonable skill and care. To the extent permitted by law, we are not liable for indirect losses arising from the use of the platform.",
        ],
      },
    ],
  },
  {
    slug: "refund-policy",
    title: "Refund Policy",
    dek: "When and how refunds work.",
    updated: "July 2026",
    sections: [
      {
        h: "Before collection",
        body: [
          "Cancel any time before your sample is collected for a full refund to your original payment method, usually within 5 to 7 working days. Wallet-paid amounts return to your wallet immediately.",
        ],
      },
      {
        h: "After collection",
        body: [
          "Once a sample is collected, the test is in process and can no longer be refunded. If a sample cannot be processed for a reason on our side — a collection or lab error — we redo the test free of charge or refund you in full, your choice.",
        ],
      },
      {
        h: "Missed visits",
        body: [
          "If our phlebotomist misses a confirmed slot, we reschedule at your convenience or refund in full. If you are unavailable at a confirmed slot, reschedule from your Orders page — the booking amount stays yours.",
        ],
      },
    ],
  },
  {
    slug: "cancellation-policy",
    title: "Cancellation Policy",
    dek: "How to cancel a booking.",
    updated: "July 2026",
    sections: [
      {
        h: "Cancelling a booking",
        body: [
          "Cancel from your Orders page any time before sample collection, free of charge. Refunds follow the Refund Policy.",
        ],
      },
      {
        h: "Rescheduling",
        body: [
          "Reschedule up to 2 hours before your slot, free of charge, from your Orders page. Morning, afternoon, or evening slots are available 7 days a week.",
        ],
      },
      {
        h: "Membership cancellation",
        body: [
          "Mr Yoda Club membership can be cancelled within 7 days of purchase for a full refund, provided no member benefit has been used. After that, membership runs to the end of its one-year validity.",
        ],
      },
    ],
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    dek: "What cookies we use, and why.",
    updated: "July 2026",
    sections: [
      {
        h: "What we store",
        body: [
          "Mr Yoda uses a small set of cookies and local storage keys to make the site work: your selected city, your cart, your sign-in session, and your preferences like the name you give the My Health assistant.",
        ],
      },
      {
        h: "Analytics",
        body: [
          "We use privacy-respecting analytics to understand which pages help people and which don't. These measurements are aggregated and never tied to your health data.",
        ],
      },
      {
        h: "Your control",
        body: [
          "You can clear cookies and site data at any time from your browser settings. The site keeps working — you'll just need to pick your city and sign in again.",
        ],
      },
    ],
  },
];

export const legalDoc = (slug: string) => LEGAL_DOCS.find((d) => d.slug === slug);
