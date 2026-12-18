import type { ProfileShared } from "../../lib/content/schemas.ts";

export function ContactLinks({ links, label }: { links: ProfileShared["links"]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {links.map((link) => (
        <li key={link.url}>
          <a href={link.url} rel={link.kind === "email" ? undefined : "me"}>
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
