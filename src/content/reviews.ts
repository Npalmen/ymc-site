export const reviewSources = ["Trustpilot", "Google", "Facebook", "Instagram", "Annat"] as const;

export type ReviewDoc = {
  id: string;
  quote?: string | null;
  name?: string | null;
  role?: string | null;
  source?: string | null;
  rating?: number | null;
  placeholder?: boolean | null;
  show?: boolean | null;
};

export type PublicReview = { id: string; quote: string; name: string; role: string; source: string; rating: number | null };

/** A review is shown only when it is a real one (placeholder unticked), switched on, and has a quote and a name. */
function isPublic(doc: ReviewDoc) {
  return doc.placeholder === false && doc.show !== false && Boolean(doc.quote?.trim()) && Boolean(doc.name?.trim());
}

/**
 * Reviews for the homepage. When Biim has hand-picked reviews on the homepage, exactly those are shown
 * in that order; otherwise every real review is shown in the order given by the documents' Ordning field.
 * Placeholders never render, so an empty result hides the whole section.
 */
export function publicReviews(docs: readonly ReviewDoc[] | null | undefined, featuredIds?: readonly (string | null | undefined)[] | null): PublicReview[] {
  const all = (docs ?? []).filter(isPublic);
  const picked = (featuredIds ?? []).filter((id): id is string => Boolean(id));
  const ordered = picked.length
    ? picked.map((id) => all.find((doc) => doc.id === id || doc.id === `drafts.${id}`)).filter((doc): doc is ReviewDoc => Boolean(doc))
    : all;
  return ordered.map((doc) => ({
    id: doc.id,
    quote: doc.quote!.trim(),
    name: doc.name!.trim(),
    role: doc.role?.trim() ?? "",
    source: doc.source?.trim() ?? "",
    rating: typeof doc.rating === "number" && doc.rating >= 1 && doc.rating <= 5 ? Math.round(doc.rating) : null,
  }));
}

export function reviewLink(url: string | null | undefined, label: string | null | undefined, fallbackLabel: string) {
  const href = url?.trim() ?? "";
  if (!/^https:\/\//.test(href)) return null;
  return { href, label: label?.trim() || fallbackLabel };
}
