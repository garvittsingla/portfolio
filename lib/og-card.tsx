import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_IMAGE_CONTENT_TYPE = "image/png";

type HighlightColor = "yellow" | "sky" | "orange" | "mint";

export interface OgCardTag {
  label: string;
  color?: HighlightColor;
}

export interface OgCardOptions {
  breadcrumb: string;
  statusPill: string;
  /** Normal text before the highlighted accent word(s), e.g. "hey i am " */
  headingPrefix?: string;
  /** Highlighted headline text (blue ink + amber marker stroke) */
  headingHighlight: string;
  /** Optional subtitle below the ink underline */
  subtitle: string;
  /** 1-2 sentence concise summary */
  description: string;
  /** Up to 4 highlight pills */
  tags: OgCardTag[];
  /** Visual variant for the right-side polaroid/sticker */
  variant?: "portfolio" | "shelf" | "blog";
  /** Optional footer left text */
  footerLeft?: string;
  /** Optional footer right text */
  footerRight?: string;
}

const HIGHLIGHT_FILLS: Record<HighlightColor, { bg: string; border: string; tilt: string }> = {
  yellow: { bg: "rgba(253, 224, 71, 0.55)", border: "rgba(217, 119, 6, 0.28)", tilt: "-0.8deg" },
  sky: { bg: "rgba(186, 230, 253, 0.72)", border: "rgba(2, 132, 199, 0.25)", tilt: "0.7deg" },
  orange: { bg: "rgba(254, 215, 170, 0.75)", border: "rgba(234, 88, 12, 0.25)", tilt: "-0.6deg" },
  mint: { bg: "rgba(167, 243, 208, 0.72)", border: "rgba(5, 150, 105, 0.25)", tilt: "0.8deg" },
};

const TAG_COLOR_ORDER: HighlightColor[] = ["yellow", "sky", "orange", "mint"];

const gloriaFontPromise = readFile(join(process.cwd(), "assets/og/GloriaHallelujah.ttf"));
const monoRegularPromise = readFile(join(process.cwd(), "assets/og/JetBrainsMono-Regular.ttf"));
const monoSemiBoldPromise = readFile(join(process.cwd(), "assets/og/JetBrainsMono-SemiBold.ttf"));
const sansBoldPromise = readFile(join(process.cwd(), "assets/og/PlusJakartaSans-Bold.ttf"));

const avatarSrcPromise = readFile(join(process.cwd(), "assets/og/avatar.jpg"), "base64").then(
  (b64) => `data:image/jpeg;base64,${b64}`
);
const brainDoodlePromise = readFile(join(process.cwd(), "public/doodle-brain.png"), "base64").then(
  (b64) => `data:image/png;base64,${b64}`
);
const bookDoodlePromise = readFile(join(process.cwd(), "public/doodle-book.png"), "base64").then(
  (b64) => `data:image/png;base64,${b64}`
);
const chessDoodlePromise = readFile(join(process.cwd(), "public/doodle-chess.png"), "base64").then(
  (b64) => `data:image/png;base64,${b64}`
);

/** Generates a 1200x630 PNG social card matching the portfolio's dot-grid notebook aesthetic. */
export async function createOgImageResponse(options: OgCardOptions): Promise<ImageResponse> {
  const [
    gloriaFont,
    monoRegular,
    monoSemiBold,
    sansBold,
    avatarSrc,
    brainDoodleSrc,
    bookDoodleSrc,
    chessDoodleSrc,
  ] = await Promise.all([
    gloriaFontPromise,
    monoRegularPromise,
    monoSemiBoldPromise,
    sansBoldPromise,
    avatarSrcPromise,
    brainDoodlePromise,
    bookDoodlePromise,
    chessDoodlePromise,
  ]);

  const variant = options.variant ?? "portfolio";
  const isLongHeadline =
    (options.headingPrefix?.length ?? 0) + options.headingHighlight.length > 26;

  // Pick subtle corner doodle matching the route theme
  const cornerDoodle =
    variant === "shelf"
      ? { src: chessDoodleSrc, width: 96, height: 150, bottom: 26, right: 26 }
      : variant === "blog"
        ? { src: bookDoodleSrc, width: 130, height: 96, bottom: 28, right: 28 }
        : { src: brainDoodleSrc, width: 126, height: 100, bottom: 26, right: 28 };

  const polaroidImage = variant === "shelf" ? bookDoodleSrc : avatarSrc;
  const polaroidCaption = variant === "shelf" ? "on my desk" : "garvit";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          position: "relative",
          backgroundColor: "#fdfbf7",
          padding: "36px",
          fontFamily: "JetBrains Mono",
          color: "#18181b",
        }}
      >
        {/* Subtle blue notebook dot-grid background */}
        <svg
          width="1200"
          height="630"
          viewBox="0 0 1200 630"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
          }}
        >
          <defs>
            <pattern id="dotGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="12" r="1.25" fill="rgba(108, 143, 224, 0.42)" />
            </pattern>
          </defs>
          <rect width="1200" height="630" fill="url(#dotGrid)" />
        </svg>

        {/* Faint ambient corner washes */}
        <div
          style={{
            position: "absolute",
            top: "-60px",
            right: "-40px",
            width: "340px",
            height: "340px",
            borderRadius: "9999px",
            background: "radial-gradient(circle, rgba(251,191,36,0.14) 0%, rgba(251,191,36,0) 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-70px",
            left: "-40px",
            width: "360px",
            height: "360px",
            borderRadius: "9999px",
            background: "radial-gradient(circle, rgba(59,130,246,0.11) 0%, rgba(59,130,246,0) 70%)",
            display: "flex",
          }}
        />

        {/* Main tactile notebook card */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
            backgroundColor: "rgba(250, 246, 234, 0.96)",
            border: "2px solid #e5decb",
            borderRadius: "28px",
            boxShadow: "0 22px 54px rgba(9, 9, 11, 0.08), 0 4px 12px rgba(9, 9, 11, 0.04)",
            padding: "30px 42px 26px 42px",
          }}
        >
          {/* Decorative washi tape on top-right corner */}
          <div
            style={{
              position: "absolute",
              top: "-10px",
              right: "88px",
              width: "110px",
              height: "24px",
              backgroundColor: "rgba(253, 224, 71, 0.52)",
              borderTop: "1px solid rgba(217, 119, 6, 0.25)",
              borderBottom: "1px solid rgba(217, 119, 6, 0.25)",
              transform: "rotate(-2.5deg)",
              display: "flex",
            }}
          />

          {/* Top window/notebook bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: "18px",
              borderBottom: "1.5px dashed #e2d8c0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "9999px",
                    backgroundColor: "#fb7185",
                    display: "flex",
                  }}
                />
                <div
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "9999px",
                    backgroundColor: "#fbbf24",
                    display: "flex",
                  }}
                />
                <div
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "9999px",
                    backgroundColor: "#34d399",
                    display: "flex",
                  }}
                />
              </div>
              <span
                style={{
                  marginLeft: "10px",
                  fontSize: "17px",
                  fontWeight: 600,
                  color: "#52525b",
                  letterSpacing: "-0.01em",
                }}
              >
                {options.breadcrumb}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 14px",
                borderRadius: "9999px",
                backgroundColor: "rgba(255, 255, 255, 0.78)",
                border: "1px solid #dfd6c1",
                fontSize: "14px",
                fontWeight: 600,
                color: "#52525b",
              }}
            >
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "9999px",
                  backgroundColor: "#2563eb",
                  display: "flex",
                }}
              />
              <span>{options.statusPill}</span>
            </div>
          </div>

          {/* Center Hero Content */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "36px",
              flex: 1,
              paddingTop: "14px",
              paddingBottom: "10px",
            }}
          >
            {/* Left Copy Column */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                maxWidth: "720px",
              }}
            >
              {/* Headline */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                }}
              >
                {isLongHeadline ? (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      fontFamily: "Plus Jakarta Sans",
                      fontWeight: 700,
                      fontSize: "46px",
                      lineHeight: 1.15,
                      letterSpacing: "-0.025em",
                      color: "#09090b",
                    }}
                  >
                    <span>{options.headingHighlight}</span>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "baseline",
                      flexWrap: "wrap",
                      fontFamily: "Gloria Hallelujah",
                      fontSize: "54px",
                      lineHeight: 1.15,
                      transform: "rotate(-0.8deg)",
                    }}
                  >
                    {options.headingPrefix ? (
                      <span style={{ color: "#27272a", marginRight: "14px" }}>
                        {options.headingPrefix}
                      </span>
                    ) : null}
                    <div
                      style={{
                        display: "flex",
                        position: "relative",
                        paddingLeft: "8px",
                        paddingRight: "8px",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          left: "-2px",
                          right: "-2px",
                          top: "14px",
                          bottom: "4px",
                          backgroundColor: "rgba(253, 224, 71, 0.58)",
                          borderRadius: "6px",
                          transform: "rotate(-1deg)",
                          display: "flex",
                        }}
                      />
                      <span style={{ position: "relative", color: "#2563eb" }}>
                        {options.headingHighlight}
                      </span>
                    </div>
                  </div>
                )}

                {/* Hand-drawn SVG ink underline flourish */}
                <svg
                  width={isLongHeadline ? "380" : "530"}
                  height="14"
                  viewBox="0 0 240 10"
                  fill="none"
                  style={{ marginTop: isLongHeadline ? "8px" : "10px" }}
                >
                  <path
                    d="M2 7C50 2 120 3 238 6C170 9 60 8 12 9"
                    stroke="#27272a"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Handwritten Role / Subtitle */}
              <div
                style={{
                  display: "flex",
                  marginTop: "10px",
                  fontFamily: "Gloria Hallelujah",
                  fontSize: "24px",
                  color: "#52525b",
                  transform: "rotate(0.4deg)",
                }}
              >
                <span>{options.subtitle}</span>
              </div>

              {/* Technical Monospace Bio / Description */}
              <div
                style={{
                  display: "flex",
                  marginTop: "14px",
                  fontSize: "20px",
                  lineHeight: 1.5,
                  color: "#3f3f46",
                  maxWidth: "690px",
                }}
              >
                <span>{options.description}</span>
              </div>

              {/* Highlight Marker Pills */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "22px",
                }}
              >
                {options.tags.slice(0, 4).map((tag, index) => {
                  const colorKey = tag.color ?? TAG_COLOR_ORDER[index % TAG_COLOR_ORDER.length];
                  const styleSpec = HIGHLIGHT_FILLS[colorKey];
                  return (
                    <div
                      key={tag.label}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "6px 14px",
                        borderRadius: "8px",
                        backgroundColor: styleSpec.bg,
                        border: `1px solid ${styleSpec.border}`,
                        fontSize: "16px",
                        fontWeight: 600,
                        color: "#18181b",
                        transform: `rotate(${styleSpec.tilt})`,
                      }}
                    >
                      <span>{tag.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Polaroid Frame Column */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                width: "290px",
                flexShrink: 0,
              }}
            >
              {/* Faint halftone sketch sticker tucked behind polaroid */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cornerDoodle.src}
                width={cornerDoodle.width}
                height={cornerDoodle.height}
                alt=""
                style={{
                  position: "absolute",
                  bottom: "-26px",
                  right: "-16px",
                  opacity: 0.16,
                  transform: "rotate(8deg)",
                }}
              />

              {/* Polaroid card */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "#ffffff",
                  padding: "14px 14px 12px 14px",
                  borderRadius: "8px",
                  border: "1px solid rgba(0, 0, 0, 0.12)",
                  boxShadow: "0 14px 32px rgba(0, 0, 0, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06)",
                  transform: "rotate(2.2deg)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: "224px",
                    height: "224px",
                    overflow: "hidden",
                    borderRadius: "4px",
                    backgroundColor: "#f4f4f5",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={polaroidImage}
                    width={224}
                    height={224}
                    alt=""
                    style={{
                      width: "224px",
                      height: "224px",
                      objectFit: variant === "shelf" ? "contain" : "cover",
                      padding: variant === "shelf" ? "16px" : "0px",
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: "10px",
                    paddingLeft: "4px",
                    paddingRight: "4px",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "Gloria Hallelujah",
                      fontSize: "20px",
                      color: "#27272a",
                    }}
                  >
                    {polaroidCaption}
                  </span>
                  <span
                    style={{
                      fontFamily: "Gloria Hallelujah",
                      fontSize: "14px",
                      color: "#71717a",
                      transform: "rotate(-4deg)",
                    }}
                  >
                    sketch
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Footer Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "14px",
              borderTop: "1.5px dashed #e2d8c0",
              fontSize: "15px",
              color: "#52525b",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
              <span>{options.footerLeft ?? "github.com/garvittsingla"}</span>
              <span style={{ color: "#a1a1aa" }}>·</span>
              <span>{options.footerRight ?? "x.com/garvitsinglaa"}</span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: 600,
                color: "#2563eb",
              }}
            >
              <span>garvitsingla.in</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 8h10m0 0L9.5 4.5M13 8l-3.5 3.5"
                  stroke="#2563eb"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        {
          name: "Gloria Hallelujah",
          data: gloriaFont,
          style: "normal",
          weight: 400,
        },
        {
          name: "JetBrains Mono",
          data: monoRegular,
          style: "normal",
          weight: 400,
        },
        {
          name: "JetBrains Mono",
          data: monoSemiBold,
          style: "normal",
          weight: 600,
        },
        {
          name: "Plus Jakarta Sans",
          data: sansBold,
          style: "normal",
          weight: 700,
        },
      ],
    }
  );
}
