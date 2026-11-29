import { homePage } from "@/content/pages/home";
import type { PublicReview } from "@/content/reviews";
import { ReviewCarousel } from "@/components/motion/review-carousel";
import { Container } from "@/components/ui/container";
import { Pill } from "@/components/ui/pill";
import { RichLine } from "@/components/ui/rich-line";

/** Hand-picked reviews from Sanity. Renders nothing until at least one real review exists. */
export function ReviewRail({
  reviews,
  items,
  link,
}: {
  reviews?: typeof homePage.reviews;
  items: PublicReview[];
  link?: { href: string; label: string } | null;
}) {
  if (!items.length) return null;
  const copy = reviews ?? homePage.reviews;
  return (
    <section className="bg-canvas py-[var(--space-section-y)]" aria-labelledby="omdomen-rubrik">
      <Container>
        <Pill>{copy.eyebrow}</Pill>
        <h2 id="omdomen-rubrik" className="text-section mt-5 max-w-[16em]">
          <RichLine parts={copy.title} />
        </h2>
        {copy.note ? <p className="mt-4 max-w-xl text-body text-ink-muted">{copy.note}</p> : null}
        <ReviewCarousel items={items} />
        {link ? (
          <p className="mt-8">
            <a
              href={link.href}
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] px-5 font-medium text-ink shadow-[inset_0_0_0_1px_var(--color-border-strong)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-border-strong),var(--shadow-brand-glow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label}
              <span aria-hidden>↗</span>
            </a>
          </p>
        ) : null}
      </Container>
    </section>
  );
}
