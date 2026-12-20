import { existsSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

// Project data stays server-side. Only an explicit list of published fields is serialized.
const text = z.string().trim().catch("");
const list = z.array(text).catch([]).transform((items) => items.filter(Boolean));
const projectImage = text.transform((path) => {
  if (!/^\/images\/projects\/(?:[\w-]+\/)*[\w.-]+\.(?:jpe?g|png|webp|avif|svg)$/i.test(path)) return "";
  const file = path.slice("/images/projects/".length);
  return existsSync(join(process.cwd(), "public", "images", "projects", file)) ? path : "";
});
const httpsUrl = text.transform((value) => {
  if (!/^https:\/\/[^\s\\/]/i.test(value) || !URL.canParse(value)) return "";
  const url = new URL(value);
  return url.username || url.password || !url.hostname.includes(".") ? "" : url.href;
});
const screenshot = z.preprocess(
  (image) => typeof image === "string" ? { src: image } : image,
  z.object({ src: projectImage, alt: text }).catch({ src: "", alt: "" }),
);
const projectSchema = z.object({
  id: z.string().trim().min(1),
  slug: z.string().trim().min(1),
  title: z.string().trim().min(1),
  subtitle: text,
  shortDescription: text,
  description: text,
  category: text.transform((value) => value.split(",").map((name) => name.trim()).filter(Boolean)),
  year: z.union([z.number(), z.string()]).catch(""),
  technologies: list,
  features: list,
  problem: text,
  solution: text,
  role: text,
  coverImage: projectImage,
  coverAlt: text,
  mobileImage: projectImage,
  mobileAlt: text,
  screenshots: z.array(screenshot).catch([]).transform((images) => images.filter(({ src }) => src)),
  imageNote: text,
  githubUrl: httpsUrl.refine((url) => /^https:\/\/(?:www\.)?github\.com\/[^/]+\/[^/]+/i.test(url)).catch(""),
  liveUrl: httpsUrl,
  featured: z.boolean().catch(false),
  status: text,
  accentColor: text.transform((value) =>
    /^#?[a-f\d]{6}$/i.test(value) ? "#" + value.replace("#", "") : "#D32F45"
  ),
  order: z.number().catch(Number.MAX_SAFE_INTEGER),
  architecture: text,
  database: z.array(z.object({ tables: list, relationship: text })).catch([]),
  ruleSummary: text,
  rules: z.array(z.object({ name: text, explanation: text })).catch([]),
});

export function prepareProjects(entries) {
  return entries
    .filter((entry) => entry?.published === true)
    .map((entry) => projectSchema.safeParse(entry).data)
    .filter(Boolean)
    .sort((a, b) => a.order - b.order);
}
