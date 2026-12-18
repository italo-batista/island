// Single definition of every content schema (contracts/content-schemas.md).
// Imported by the app loaders and by scripts/check-content.ts, so it must only use
// relative imports and erasable TypeScript syntax.
import { z } from "zod";

const text = z.string().trim().min(1, "must not be empty");
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "must be YYYY-MM");

export type Messages = { [key: string]: string | Messages };
export const MessagesSchema: z.ZodType<Messages> = z.lazy(() =>
  z.record(z.string(), z.union([text, MessagesSchema])),
);

// Strict objects: unknown keys (e.g. a "phone" field) are rejected (FR-022).
export const ProfileSharedSchema = z.strictObject({
  name: text,
  links: z
    .array(
      z.strictObject({
        kind: z.enum(["email", "linkedin", "github", "website"]),
        url: z.url(),
        label: text,
      }),
    )
    .min(1),
});

export const ProfileLocaleSchema = z.strictObject({
  role: text,
  location: text,
  intro: text,
  placeholder: z.boolean(),
});

export const AboutSchema = z.strictObject({
  paragraphs: z.array(text).min(1),
  placeholder: z.boolean(),
});

const HighlightSchema = z.strictObject({
  title: text.optional(),
  period: text.optional(),
  text,
});

const ExperienceSchema = z
  .strictObject({
    organization: text,
    role: text,
    start: yearMonth,
    end: yearMonth.nullable(),
    location: text.optional(),
    volunteer: z.boolean().default(false),
    highlights: z.array(HighlightSchema).min(1),
  })
  .refine((e) => e.end === null || e.start <= e.end, {
    message: "start must not be after end",
    path: ["end"],
  });

export const CvSchema = z.strictObject({
  summary: text,
  experience: z.array(ExperienceSchema).min(1),
  education: z
    .array(
      z.strictObject({
        institution: text,
        degree: text,
        kind: z.enum(["degree", "certification"]),
        year: text,
        details: text.optional(),
      }),
    )
    .min(1),
  skills: z.array(z.strictObject({ group: text, items: z.array(text).min(1) })).min(1),
  languages: z.array(z.strictObject({ language: text, proficiency: text })).min(1),
});

export type ProfileShared = z.infer<typeof ProfileSharedSchema>;
export type ProfileLocale = z.infer<typeof ProfileLocaleSchema>;
export type About = z.infer<typeof AboutSchema>;
export type Cv = z.infer<typeof CvSchema>;
