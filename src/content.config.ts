import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const image = z.object({ src: z.string(), srcset: z.string().default(""), sizes: z.string().default(""), alt: z.string().default("") });

/** posts: one Markdown file per entry in src/content/posts/ (the file name is the URL: /post/<file>). */
const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string(),
    /** Lower numbers come first in lists. */
    order: z.number(),
    dataText: z.string().default(""),
    dataText2: z.string().default(""),
    image: z.array(image).default([]),
    excerpt: z.string().default(""),
    /** The image each list shows (lists use their own crops). */
    cards: z.record(z.string(), image.partial()).default({}),
    /** Texts the lists show for this entry (e.g. a short date), by list position. */
    cardText: z.record(z.string(), z.string()).default({}),
    /** Entries listed on this entry's page: file names (empty = the next ones in order). */
    related: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

/** projects: one Markdown file per entry in src/content/projects/ (the file name is the URL: /project/<file>). */
const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    /** Lower numbers come first in lists. */
    order: z.number(),
    image: z.array(image).default([]),
    p: z.string().default(""),
    p2: z.string().default(""),
    image2: z.array(image).default([]),
    image3: z.array(image).default([]),
    excerpt: z.string().default(""),
    /** The image each list shows (lists use their own crops). */
    cards: z.record(z.string(), image.partial()).default({}),
    /** Texts the lists show for this entry (e.g. a short date), by list position. */
    cardText: z.record(z.string(), z.string()).default({}),
    /** Entries listed on this entry's page: file names (empty = the next ones in order). */
    related: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, projects };
