import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const image = z.object({ src: z.string(), srcset: z.string().default(""), sizes: z.string().default(""), alt: z.string().default(""), width: z.string().optional(), height: z.string().optional(), style: z.string().optional() });

export const collections = {  };
