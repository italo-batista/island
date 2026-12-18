import type { Metadata } from "next";
import { DocumentShell } from "../components/site/DocumentShell.tsx";
import { NotFoundContent } from "../components/site/NotFoundContent.tsx";
import ptMessages from "../../messages/pt.json";

export const metadata: Metadata = {
  title: ptMessages.meta.notFound.title,
  description: ptMessages.meta.notFound.description,
  // Next.js already adds <meta name="robots" content="noindex"> to the 404 response.
};

/** Any URL outside the known routes, e.g. /fr/about or /pt/unknown (FR-007). */
export default function GlobalNotFound() {
  return (
    <DocumentShell locale="pt" isNotFound>
      <NotFoundContent />
    </DocumentShell>
  );
}
