// Content validation used by `npm run content:check` and the build (contracts/content-schemas.md).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { z } from "zod";
import {
  AboutSchema,
  CvSchema,
  MessagesSchema,
  ProfileLocaleSchema,
  ProfileSharedSchema,
  type Cv,
} from "./schemas.ts";

const LOCALES = ["pt", "en"] as const;

type FileSpec = { path: (locale: string) => string; schema: z.ZodType; perLocale: true };
type SharedSpec = { path: string; schema: z.ZodType; perLocale: false };

export const CONTENT_FILES: (FileSpec | SharedSpec)[] = [
  { path: (l) => `messages/${l}.json`, schema: MessagesSchema, perLocale: true },
  { path: "content/profile.json", schema: ProfileSharedSchema, perLocale: false },
  { path: (l) => `content/profile/${l}.json`, schema: ProfileLocaleSchema, perLocale: true },
  { path: (l) => `content/about/${l}.json`, schema: AboutSchema, perLocale: true },
  { path: (l) => `content/cv/${l}.json`, schema: CvSchema, perLocale: true },
];

/** Only this address may be published (FR-022). */
export const ALLOWED_EMAILS = ["contato@italohmb.dev"];
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_RES = [
  /\+\d{1,3}\s*\(?\d{2,3}\)?\s*\d{4,5}[\s-]?\d{4}/,
  /\(\d{2}\)\s*9?\d{4}[\s-]?\d{4}/,
];

export type CheckOptions = { release?: boolean };

function formatPath(path: PropertyKey[]): string {
  return path
    .map((p, i) => (typeof p === "number" ? `[${p}]` : i === 0 ? String(p) : `.${String(p)}`))
    .join("");
}

function flattenKeys(obj: unknown, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      const key = prefix ? `${prefix}.${k}` : k;
      if (typeof v === "string") out.set(key, v);
      else for (const [kk, vv] of flattenKeys(v, key)) out.set(kk, vv);
    }
  }
  return out;
}

function placeholders(message: string): string {
  return [...message.matchAll(/\{(\w+)/g)]
    .map((m) => m[1])
    .sort()
    .join(",");
}

function compareCount(errors: string[], label: string, en: number, pt: number) {
  if (en !== pt) errors.push(`content/cv/en.json: ${label} has ${en} items, PT has ${pt}`);
}

function cvParity(errors: string[], pt: Cv, en: Cv) {
  compareCount(errors, "experience", en.experience.length, pt.experience.length);
  pt.experience.forEach((exp, i) => {
    const other = en.experience[i];
    if (other) {
      compareCount(
        errors,
        `experience[${i}].highlights`,
        other.highlights.length,
        exp.highlights.length,
      );
    }
  });
  compareCount(errors, "education", en.education.length, pt.education.length);
  compareCount(errors, "skills", en.skills.length, pt.skills.length);
  compareCount(errors, "languages", en.languages.length, pt.languages.length);
}

/** Returns a list of human-readable errors; empty means valid. */
export function checkContent(root: string, options: CheckOptions = {}): string[] {
  const errors: string[] = [];
  const parsed = new Map<string, unknown>();
  const placeholderFiles: string[] = [];

  const readJson = (rel: string): unknown => {
    try {
      return JSON.parse(readFileSync(join(root, rel), "utf8"));
    } catch (err) {
      errors.push(`${rel}: invalid JSON (${(err as Error).message})`);
      return undefined;
    }
  };

  const validate = (rel: string, schema: z.ZodType) => {
    const raw = readFileSync(join(root, rel), "utf8");
    for (const match of raw.matchAll(EMAIL_RE)) {
      if (!ALLOWED_EMAILS.includes(match[0].toLowerCase())) {
        errors.push(`${rel}: email address "${match[0]}" must not be published`);
      }
    }
    if (PHONE_RES.some((re) => re.test(raw))) {
      errors.push(`${rel}: looks like a phone number; phone numbers must not be published`);
    }
    const data = readJson(rel);
    if (data === undefined) return;
    const result = schema.safeParse(data);
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push(`${rel}: ${formatPath(issue.path) || "(root)"}: ${issue.message}`);
      }
      return;
    }
    parsed.set(rel, result.data);
    const value = result.data as { placeholder?: boolean };
    if (value && typeof value === "object" && value.placeholder === true)
      placeholderFiles.push(rel);
  };

  for (const spec of CONTENT_FILES) {
    if (!spec.perLocale) {
      if (!existsSync(join(root, spec.path))) errors.push(`missing file ${spec.path}`);
      else validate(spec.path, spec.schema);
      continue;
    }
    const ptPath = spec.path("pt");
    if (!existsSync(join(root, ptPath))) {
      errors.push(`missing file ${ptPath}`);
      continue;
    }
    validate(ptPath, spec.schema);
    for (const locale of LOCALES.filter((l) => l !== "pt")) {
      const otherPath = spec.path(locale);
      if (!existsSync(join(root, otherPath))) {
        errors.push(`missing ${locale.toUpperCase()} counterpart for ${ptPath}`);
      } else {
        validate(otherPath, spec.schema);
      }
    }
  }

  const ptMessages = parsed.get("messages/pt.json");
  const enMessages = parsed.get("messages/en.json");
  if (ptMessages && enMessages) {
    const pt = flattenKeys(ptMessages);
    const en = flattenKeys(enMessages);
    for (const [key, value] of pt) {
      const other = en.get(key);
      if (other === undefined) errors.push(`messages/en.json: missing key ${key}`);
      else if (placeholders(value) !== placeholders(other)) {
        errors.push(`messages/en.json: placeholders of ${key} differ from PT`);
      }
    }
    for (const key of en.keys()) {
      if (!pt.has(key)) errors.push(`messages/en.json: extra key ${key} (not in PT)`);
    }
  }

  const ptCv = parsed.get("content/cv/pt.json") as Cv | undefined;
  const enCv = parsed.get("content/cv/en.json") as Cv | undefined;
  if (ptCv && enCv) cvParity(errors, ptCv, enCv);

  if (options.release && placeholderFiles.length > 0) {
    errors.push(
      `placeholder content must be replaced before release: ${placeholderFiles.join(", ")}`,
    );
  }
  return errors;
}
