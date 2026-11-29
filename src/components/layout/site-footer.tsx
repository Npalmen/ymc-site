import { isPublicHref } from "@/content/visibility";
import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { copyrightLine } from "@/content/footer";
import { footerColumns as fallbackColumns, type NavLink } from "@/content/navigation";
import { site as fallbackSite, type SiteConfig } from "@/content/site";

export function SiteFooter({
  site = fallbackSite,
  columns = fallbackColumns,
}: {
  site?: SiteConfig;
  columns?: { title: string; links: NavLink[] }[];
}) {
  return (
    <footer className="studio-gradient text-ink-inverse">
      <div className="mx-auto w-full max-w-[var(--container-wide)] px-5 py-14 pb-[max(3.5rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:py-16">
        <Link href="/" className="mx-auto mb-10 flex w-fit max-w-full rounded-xl px-6 py-4" aria-label="Yellow Music United, startsida">
          <Wordmark src={site.footerLogo} className="brand-wordmark brand-wordmark-footer" />
        </Link>
        <div className="flex flex-col gap-10 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            {site.footer.about ? <p className="mt-4 max-w-sm text-body-sm text-ink-inverse/70">{site.footer.about}</p> : null}
            {site.footer.address ? <p className="mt-6 whitespace-pre-line text-body-sm text-ink-inverse/80">{site.footer.address}</p> : null}
            {site.footer.studio ? <p className="mt-3 text-[0.8125rem] leading-relaxed text-ink-inverse/75">
              {site.footer.studio}
            </p> : null}
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7">
            {columns.map((column, columnIndex) => (
              <div key={`${column.title}-${columnIndex}`}>
                {column.title ? <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-ink-inverse/70">
                  {column.title}
                </p> : null}
                <ul className="mt-2">
                  {column.links.filter((link) => isPublicHref(link.href, site.communityEnabled, site.distributionEnabled)).map((link, linkIndex) => (
                    <li key={`${link.href}-${linkIndex}`}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 items-center text-body-sm text-ink-inverse/80 hover:text-brand sm:min-h-9"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-body-sm text-ink-inverse/75 sm:flex-row sm:items-center sm:justify-between">
          <p>{copyrightLine(site.footer.copyright, new Date().getFullYear(), site.legalName)}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {site.footer.showPhone && site.contact.phone ? (
              <a className="inline-flex min-h-11 items-center hover:text-brand" href={site.contact.phoneHref}>
                {site.contact.phone}
              </a>
            ) : null}
            {site.footer.showEmail && site.contact.email ? (
              <a
                className="inline-flex min-h-11 items-center hover:text-brand"
                href={`mailto:${site.contact.email}`}
              >
                {site.contact.email}
              </a>
            ) : null}
            {site.footer.showTrustpilot && site.social.trustpilot ? (
              <a
                className="inline-flex min-h-11 items-center hover:text-brand"
                href={site.social.trustpilot}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site.footer.trustpilotLabel || "Trustpilot"}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
