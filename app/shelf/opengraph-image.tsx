import { createOgImageResponse, OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE } from "@/lib/og-card";
import { SITE_META } from "@/lib/site-config";

export const alt = `Reading Shelf — ${SITE_META.name}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function ShelfOpenGraphImage() {
  return createOgImageResponse({
    breadcrumb: `${SITE_META.domainLabel}/shelf`,
    statusPill: "personal library · on my desk",
    headingPrefix: "currently",
    headingHighlight: "reading",
    subtitle: "books on systems, craft & engineering",
    description:
      "Operating Systems (OSTEP), CS:APP, Designing Data-Intensive Applications, Database Internals, and Rust.",
    tags: [
      { label: "OSTEP", color: "yellow" },
      { label: "CS:APP", color: "sky" },
      { label: "DDIA", color: "orange" },
      { label: "Database Internals", color: "mint" },
    ],
    variant: "shelf",
  });
}
