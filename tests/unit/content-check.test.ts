import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkContent } from "../../src/lib/content/check.ts";

const cv = (extraHighlight = false) => ({
  summary: "Resumo",
  experience: [
    {
      organization: "Org",
      role: "Role",
      start: "2020-02",
      end: "2026-02",
      highlights: [
        { title: "A", period: "2025", text: "Texto" },
        ...(extraHighlight ? [{ text: "Extra" }] : []),
      ],
    },
  ],
  education: [{ institution: "UFCG", degree: "BSc", kind: "degree", year: "2019" }],
  skills: [{ group: "Langs", items: ["Python"] }],
  languages: [{ language: "Português", proficiency: "Nativo" }],
});

function validFiles(): Record<string, unknown> {
  return {
    "messages/pt.json": { nav: { home: "Início", hello: "Olá {name}" } },
    "messages/en.json": { nav: { home: "Home", hello: "Hi {name}" } },
    "content/profile.json": {
      name: "Nome",
      links: [{ kind: "email", url: "mailto:contato@italohmb.dev", label: "contato@italohmb.dev" }],
    },
    "content/profile/pt.json": { role: "R", location: "L", intro: "I", placeholder: false },
    "content/profile/en.json": { role: "R", location: "L", intro: "I", placeholder: false },
    "content/about/pt.json": { paragraphs: ["P"], placeholder: false },
    "content/about/en.json": { paragraphs: ["P"], placeholder: false },
    "content/cv/pt.json": cv(),
    "content/cv/en.json": cv(),
  };
}

const roots: string[] = [];
function setup(files: Record<string, unknown>, raw: Record<string, string> = {}): string {
  const root = mkdtempSync(join(tmpdir(), "island-content-"));
  roots.push(root);
  for (const [rel, value] of Object.entries(files)) {
    if (value === undefined) continue;
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), JSON.stringify(value));
  }
  for (const [rel, text] of Object.entries(raw)) writeFileSync(join(root, rel), text);
  return root;
}
afterEach(() => roots.splice(0).forEach((r) => rmSync(r, { recursive: true, force: true })));

describe("checkContent", () => {
  it("passes for valid content", () => {
    expect(checkContent(setup(validFiles()))).toEqual([]);
  });

  it("fails when an EN counterpart is missing", () => {
    const files = validFiles();
    delete files["content/about/en.json"];
    expect(checkContent(setup(files))).toContain(
      "missing EN counterpart for content/about/pt.json",
    );
  });

  it("names file and JSON path on schema errors", () => {
    const files = validFiles();
    const broken = cv();
    broken.experience[0]!.highlights[0]!.text = "";
    files["content/cv/en.json"] = broken;
    const errors = checkContent(setup(files));
    expect(
      errors.some((e) => e.startsWith("content/cv/en.json: experience[0].highlights[0].text")),
    ).toBe(true);
  });

  it("rejects start after end", () => {
    const files = validFiles();
    const broken = cv();
    broken.experience[0]!.start = "2027-01";
    files["content/cv/pt.json"] = broken;
    expect(checkContent(setup(files)).some((e) => e.includes("experience[0].end"))).toBe(true);
  });

  it("reports missing and extra message keys and placeholder mismatch", () => {
    const files = validFiles();
    files["messages/en.json"] = { nav: { hello: "Hi {person}", extra: "x" } };
    const errors = checkContent(setup(files));
    expect(errors).toContain("messages/en.json: missing key nav.home");
    expect(errors).toContain("messages/en.json: extra key nav.extra (not in PT)");
    expect(errors).toContain("messages/en.json: placeholders of nav.hello differ from PT");
  });

  it("reports CV structural differences between locales", () => {
    const files = validFiles();
    files["content/cv/pt.json"] = cv(true);
    expect(checkContent(setup(files))).toContain(
      "content/cv/en.json: experience[0].highlights has 1 items, PT has 2",
    );
  });

  it("rejects a phone field, phone numbers and other email addresses", () => {
    const files = validFiles();
    files["content/profile.json"] = { ...(files["content/profile.json"] as object), phone: "x" };
    files["content/profile/pt.json"] = {
      role: "R",
      location: "L",
      intro: "Ligue +55 (83) 99999-0000 ou fulano@example.com",
      placeholder: false,
    };
    const errors = checkContent(setup(files));
    expect(errors.some((e) => e.startsWith("content/profile.json") && e.includes("phone"))).toBe(
      true,
    );
    expect(errors.some((e) => e.includes("phone numbers must not be published"))).toBe(true);
    expect(errors.some((e) => e.includes('"fulano@example.com" must not be published'))).toBe(true);
  });

  it("flags placeholder content only in release mode", () => {
    const files = validFiles();
    files["content/about/pt.json"] = { paragraphs: ["P"], placeholder: true };
    const root = setup(files);
    expect(checkContent(root)).toEqual([]);
    expect(checkContent(root, { release: true })).toEqual([
      "placeholder content must be replaced before release: content/about/pt.json",
    ]);
  });

  it("reports invalid JSON", () => {
    const files = validFiles();
    delete files["content/about/en.json"];
    const root = setup(files, { "content/about/en.json": "{ not json" });
    expect(
      checkContent(root).some((e) => e.startsWith("content/about/en.json: invalid JSON")),
    ).toBe(true);
  });
});
