import { createOgImageResponse, OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE } from "@/lib/og-card";
import { SITE_META } from "@/lib/site-config";

export const alt = `${SITE_META.name} — Software Engineer & Systems Builder`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function OpenGraphImage() {
  return createOgImageResponse({
    breadcrumb: SITE_META.domainLabel,
    statusPill: "systems · c++ · rust · graphics",
    headingPrefix: "hey i am",
    headingHighlight: "garvit singla",
    subtitle: "software engineer & builder",
    description:
      "Exploring low-level systems, network protocols, memory management, and graphics from the metal up.",
    tags: [
      { label: "Low-level Systems", color: "yellow" },
      { label: "C / C++", color: "sky" },
      { label: "Rust", color: "orange" },
      { label: "Graphics", color: "mint" },
    ],
    variant: "portfolio",
  });
}
