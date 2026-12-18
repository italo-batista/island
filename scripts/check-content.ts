// npm run content:check [-- --release]  (contracts/content-schemas.md)
import { checkContent } from "../src/lib/content/check.ts";

const release = process.argv.includes("--release");
const errors = checkContent(process.cwd(), { release });
if (errors.length > 0) {
  console.error(`Content check failed (${errors.length} problem(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`Content check passed${release ? " (release mode)" : ""}.`);
