/**
 * Moves the homepage hero photo into the new full-bleed background field (hero.backgroundImage)
 * and leaves hero.image empty for an optional cut-out picture. Safe to run more than once.
 *
 *   npx tsx scripts/migrate-hero-background.ts            # preview only, writes nothing
 *   SANITY_API_TOKEN=... npx tsx scripts/migrate-hero-background.ts --apply
 */
import { createClient } from "next-sanity";
import { mkdirSync, writeFileSync } from "node:fs";
import { SANITY_DATASET, SANITY_PROJECT_ID } from "../src/sanity/env";
import { heroBackgroundPatch, type HeroMigrationDoc } from "../src/content/home-hero";

async function main() {
  const apply = process.argv.includes("--apply");
  const token = process.env.SANITY_API_TOKEN?.trim();
  if (apply && !token) throw new Error("SANITY_API_TOKEN krävs för --apply.");
  const client = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || SANITY_DATASET,
    apiVersion: "2026-02-01",
    useCdn: false,
    perspective: "raw",
    token,
  });
  // Published and draft versions of the homepage.
  const docs = await client.fetch<HeroMigrationDoc[]>('*[_id in ["homePage", "drafts.homePage"]]{ _id, _type, _rev, hero }');
  const patches = docs.map((doc) => ({ doc, ...heroBackgroundPatch(doc) })).filter((p) => Object.keys(p.set).length || p.unset.length);
  console.log(`Förhandsgranskning: ${patches.length} dokument att ändra.`);
  for (const { doc, set, unset } of patches) console.log(`- ${doc._id}: sätter ${Object.keys(set).join(", ")}${unset.length ? `; tömmer ${unset.join(", ")}` : ""}`);
  if (!apply || !patches.length) return;
  mkdirSync(".audit-temp", { recursive: true });
  writeFileSync(`.audit-temp/sanity-before-hero-background-${Date.now()}.json`, JSON.stringify(docs, null, 2));
  let transaction = client.transaction();
  for (const { doc, set, unset } of patches) {
    transaction = transaction.patch(doc._id, (p) => (doc._rev ? p.ifRevisionId(doc._rev) : p).set(set).unset(unset));
  }
  await transaction.commit();
  console.log(`Migrerade ${patches.length} dokument.`);
}

main().catch(() => {
  console.error("Migreringen misslyckades. Kontrollera anslutning, tokenbehörighet och dokumentrevisioner. Ingen token loggas.");
  process.exitCode = 1;
});
