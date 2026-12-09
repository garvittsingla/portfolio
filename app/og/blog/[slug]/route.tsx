import fs from "node:fs/promises";
import path from "node:path";
import { createOgImageResponse, OG_IMAGE_SIZE } from "@/lib/og-card";
import { SITE_META } from "@/lib/site-config";

const CONTENT_DIR = path.join(process.cwd(), "zola", "content");

interface PostMeta {
  title: string;
  description: string;
  tags: string[];
  date?: string;
}

async function parseZolaPost(slug: string): Promise<PostMeta | null> {
  if (slug === "index") {
    return {
      title: "writings & notes",
      description:
        "Distilled explanations on systems programming, network protocols, C/C++, game theory, and engineering.",
      tags: ["Systems", "Networking", "C / C++", "DevOps"],
    };
  }

  // Prevent path traversal
  if (!/^[a-zA-Z0-9_-]+$/.test(slug)) {
    return null;
  }

  try {
    const raw = await fs.readFile(path.join(CONTENT_DIR, `${slug}.md`), "utf-8");
    const match = raw.match(/^\+\+\+([\s\S]*?)\+\+\+/);
    if (!match) return null;

    const toml = match[1];
    const titleMatch = toml.match(/title\s*=\s*"([^"]+)"/);
    const descMatch = toml.match(/description\s*=\s*"([^"]+)"/);
    const dateMatch = toml.match(/date\s*=\s*([0-9-]+)/);
    const tagsMatch = toml.match(/tags\s*=\s*\[(.*?)\]/);

    const tags = tagsMatch
      ? tagsMatch[1]
          .split(",")
          .map((t) => t.trim().replace(/^["']|["']$/g, ""))
          .filter(Boolean)
      : ["Engineering", "Systems"];

    return {
      title: titleMatch ? titleMatch[1] : slug,
      description: descMatch
        ? descMatch[1]
        : "Engineering article by Garvit Singla.",
      tags,
      date: dateMatch ? dateMatch[1] : undefined,
    };
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  const params: Array<{ slug: string }> = [{ slug: "index" }];
  try {
    const files = await fs.readdir(CONTENT_DIR);
    for (const file of files) {
      if (file.endsWith(".md") && !file.startsWith("_")) {
        params.push({ slug: file.replace(/\.md$/, "") });
      }
    }
  } catch {
    // ignore if content directory is unavailable
  }
  return params;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const post = await parseZolaPost(slug);

  const isIndex = slug === "index" || !post;
  const title = post?.title ?? "writings & notes";
  const description =
    post?.description ??
    "Distilled explanations on systems programming, network protocols, C/C++, and engineering.";
  const tags = (post?.tags.length ? post.tags : ["Systems", "Networking"]).map(
    (label) => ({ label })
  );

  const response = await createOgImageResponse({
    breadcrumb: isIndex
      ? `${SITE_META.domainLabel}/blog`
      : `${SITE_META.domainLabel}/blog/${slug}`,
    statusPill: post?.date ? `article · ${post.date}` : "engineering blog",
    headingPrefix: isIndex ? "garvit's" : undefined,
    headingHighlight: title,
    subtitle: isIndex ? "distilled engineering notes" : `by ${SITE_META.shortName}`,
    description:
      description.length > 155
        ? `${description.slice(0, 152).trimEnd()}...`
        : description,
    tags,
    variant: "blog",
  });

  response.headers.set(
    "Cache-Control",
    "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800"
  );
  response.headers.set("X-OG-Size", `${OG_IMAGE_SIZE.width}x${OG_IMAGE_SIZE.height}`);

  return response;
}
