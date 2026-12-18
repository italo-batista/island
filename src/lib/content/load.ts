// Typed content loaders. Content is parsed with its schema at build time, so invalid content
// fails the build (FR-020) even if `content:check` were skipped.
import type { Locale } from "../../i18n/locales.ts";
import aboutEn from "../../../content/about/en.json";
import aboutPt from "../../../content/about/pt.json";
import cvEn from "../../../content/cv/en.json";
import cvPt from "../../../content/cv/pt.json";
import profileShared from "../../../content/profile.json";
import profileEn from "../../../content/profile/en.json";
import profilePt from "../../../content/profile/pt.json";
import {
  AboutSchema,
  CvSchema,
  ProfileLocaleSchema,
  ProfileSharedSchema,
  type About,
  type Cv,
  type ProfileLocale,
  type ProfileShared,
} from "./schemas.ts";
import type { z } from "zod";

function parse<T>(schema: z.ZodType<T>, data: unknown, file: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues
      .map((i) => `${i.path.map(String).join(".") || "(root)"}: ${i.message}`)
      .join("; ");
    throw new Error(`${file}: ${details}`);
  }
  return result.data;
}

const raw = {
  about: { pt: aboutPt, en: aboutEn },
  cv: { pt: cvPt, en: cvEn },
  profile: { pt: profilePt, en: profileEn },
} as const;

export function getProfileShared(): ProfileShared {
  return parse(ProfileSharedSchema, profileShared, "content/profile.json");
}

export function getProfile(locale: Locale): ProfileLocale {
  return parse(ProfileLocaleSchema, raw.profile[locale], `content/profile/${locale}.json`);
}

export function getAbout(locale: Locale): About {
  return parse(AboutSchema, raw.about[locale], `content/about/${locale}.json`);
}

export function getCv(locale: Locale): Cv {
  return parse(CvSchema, raw.cv[locale], `content/cv/${locale}.json`);
}
