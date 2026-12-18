// sourceHash of a PT post (contracts/content-schemas.md "sourceHash definition", research R14).
import { createHash } from "node:crypto";

export function sourceHash({
  title,
  summary,
  body,
}: {
  title: string;
  summary: string;
  body: string;
}): string {
  const text = `${title}\n\n${summary}\n\n${body}`.replace(/\r\n?/g, "\n").trimEnd();
  return createHash("sha256").update(text, "utf8").digest("hex");
}
