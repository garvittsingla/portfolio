export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://garvitsingla.in")
).replace(/\/+$/, "");

export const SITE_META = {
  name: "Garvit Singla",
  shortName: "garvit singla",
  title: "Garvit Singla — Software Engineer & Systems Builder",
  description:
    "Personal portfolio of Garvit Singla (@garvittsingla). Systems programmer obsessed with low-level systems, C/C++, Rust, network protocols, and graphics.",
  siteName: "Garvit Singla",
  domainLabel: "garvitsingla.in",
  xHandle: "@garvitsinglaa",
  githubHandle: "garvittsingla",
  githubUrl: "https://github.com/garvittsingla",
  xUrl: "https://x.com/garvitsinglaa",
  linkedinUrl: "https://linkedin.com/in/garvittsingla",
  email: "garvitsingla4751@gmail.com",
} as const;
