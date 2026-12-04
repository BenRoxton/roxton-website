import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    practice: z.enum(['crc', 'pm']),
    template: z.enum(['standard', 'case-study']).default('standard'),
    headline: z.string().optional(),          // case studies: longer page title
    role: z.string(),                          // shown above the card title
    summary: z.string(),                       // one line under the card title
    status: z.string().optional(),             // e.g. "On site to June 2028"
    intro: z.string(),                         // lede beside the page title
    image: z.string(),                         // card image
    imageAlt: z.string(),
    imagePosition: z.string().default('center'),
    heroImage: z.string().optional(),          // defaults to the card image
    heroAlt: z.string().optional(),
    heroPosition: z.string().default('center 40%'),
    facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    stages: z.array(z.object({
      name: z.string(),
      state: z.enum(['done', 'current', 'next']),
      note: z.string().optional(),
    })).default([]),
    lead: z.string().optional(),
    leadRole: z.string().optional(),
    gallery: z.array(z.object({ src: z.string(), alt: z.string(), position: z.string().optional() })).default([]),
    quote: z.string().optional(),
    quoteBy: z.string().optional(),
    featured: z.boolean().default(false),      // show on the homepage
    order: z.number().default(100),            // lower comes first
    draft: z.boolean().default(false),
  }),
});

const people = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    founder: z.boolean().default(false),
    short: z.string(),                         // one line used on the homepage
    bio: z.string(),
    photo: z.string(),
    photoPosition: z.string().default('center 20%'),
    linkedin: z.string().optional(),
    email: z.string().optional(),
    order: z.number().default(100),
  }),
});

const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    topic: z.string(),
    practice: z.enum(['crc', 'pm']).default('crc'),
    date: z.coerce.date().optional(),
    author: z.string().optional(),
    authorRole: z.string().optional(),
    readingTime: z.string().optional(),
    summary: z.string(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    imagePosition: z.string().optional(),
    showHeaderImage: z.boolean().default(true),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, people, insights };
