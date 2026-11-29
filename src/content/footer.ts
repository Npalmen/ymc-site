import type { NavLink } from "@/content/navigation";

export type FooterColumn = { title: string; links: NavLink[] };
export type FooterColumnDoc = {
  title?: string | null;
  links?: ({ label?: string | null; href?: string | null } | null)[] | null;
} | null;

const allowedHref = /^(\/|https:\/\/|mailto:|tel:)/;

/**
 * Footer link columns from Sanity. An empty or missing list keeps the code columns as a fallback.
 * Links without text or with an unsafe address are skipped, hidden pages are filtered out, and a
 * column left without links is not shown.
 */
export function footerColumnsFrom(
  docs: readonly FooterColumnDoc[] | null | undefined,
  fallback: readonly FooterColumn[],
  isPublic: (href: string) => boolean,
): FooterColumn[] {
  const source: FooterColumn[] = docs?.length
    ? docs.map((column) => ({
        title: column?.title?.trim() ?? "",
        links: (column?.links ?? []).map((link) => ({ label: link?.label?.trim() ?? "", href: link?.href?.trim() ?? "" })),
      }))
    : fallback.map((column) => ({ title: column.title, links: [...column.links] }));
  return source
    .map((column) => ({
      title: column.title,
      links: column.links.filter((link) => link.label && allowedHref.test(link.href) && isPublic(link.href)),
    }))
    .filter((column) => column.links.length > 0);
}

export const COPYRIGHT_FALLBACK = "© {year} {company}";

/** Copyright line: {year} becomes the current year and {company} the company name, so the year never goes stale. */
export function copyrightLine(template: string | null | undefined, year: number, company: string) {
  const source = template?.trim() || COPYRIGHT_FALLBACK;
  return source.replaceAll("{year}", String(year)).replaceAll("{company}", company);
}
