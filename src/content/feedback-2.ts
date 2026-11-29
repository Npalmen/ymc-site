export const legacyReviewIntro = "Rutorna är platshållare. Yellow Music publicerar inte påhittade recensioner eller betyg. Verifierade omdömen ligger på Trustpilot tills riktiga texter får en plats här.";

export function reviewIntro(value?: string | null) {
  return !value || value.trim() === legacyReviewIntro ? "" : value;
}

export const singingAlsoSection = {
  enabled: true,
  title: "Också inom sången",
  intro: "De här spåren finns i pedagogiken. De har inga egna sidor ännu, och bokas via samma samtal.",
  link: { enabled: true, label: "Vidare till utbildning", href: "/tjanster/utbildning" },
};

type AlsoCard = { _key?: string; title?: string | null; body?: string | null };
export type SingingAlsoCard = { key: string; title: string; body: string };

/**
 * Cards for "Också inom sången". A missing list (never edited) uses the code fallback;
 * an edited list is used as is, so removing cards in Sanity removes them on the site.
 * Cards left completely empty are skipped instead of rendering an empty box.
 */
export function alsoCards(value: AlsoCard[] | null | undefined, fallback: readonly { title: string; body: string }[]): SingingAlsoCard[] {
  const source: AlsoCard[] = value ?? fallback.map((item, index) => ({ ...item, _key: `fallback-${index}` }));
  return source
    .map((item, index) => ({ key: item._key || `card-${index}`, title: item.title?.trim() ?? "", body: item.body?.trim() ?? "" }))
    .filter((item) => item.title || item.body);
}

/** Optional text that the editor can switch off. Off always hides; on uses the text, or the fallback when the field is empty. */
export function optionalText(enabled: boolean | null | undefined, value: string | null | undefined, fallback: string) {
  if (enabled === false) return "";
  return value && value.trim() ? value : fallback;
}

export function safeHref(value: string | null | undefined, fallback: string) {
  return value && /^(\/|https:\/\/)/.test(value.trim()) ? value.trim() : fallback;
}
