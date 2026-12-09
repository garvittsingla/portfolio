import type { Metadata } from "next";
import { ShelfClient } from "@/components/ShelfClient";
import { SITE_META } from "@/lib/site-config";

const SHELF_TITLE = "Reading Shelf";
const SHELF_DESCRIPTION =
  "Books currently on Garvit Singla's desk — Operating Systems (OSTEP), CS:APP, Designing Data-Intensive Applications, Database Internals, and Rust.";

export const metadata: Metadata = {
  title: SHELF_TITLE,
  description: SHELF_DESCRIPTION,
  alternates: {
    canonical: "/shelf",
  },
  openGraph: {
    title: `${SHELF_TITLE} — ${SITE_META.name}`,
    description: SHELF_DESCRIPTION,
    url: "/shelf",
    siteName: SITE_META.siteName,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SHELF_TITLE} — ${SITE_META.name}`,
    description: SHELF_DESCRIPTION,
    site: SITE_META.xHandle,
    creator: SITE_META.xHandle,
  },
};

export default function ShelfPage() {
  return <ShelfClient />;
}
