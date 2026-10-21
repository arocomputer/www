/** Aro articles are native MDX entries; frontmatter drives routes, metadata, and the index. */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const writings = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "./src/content/writings" }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    category: z.string().min(1),
    published: z.coerce.date(),
    /** Set when an existing article receives a substantive revision. */
    updated: z.coerce.date().optional(),
  }),
});

export const collections = { writings };
