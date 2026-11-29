import { isPublicHref } from "@/content/visibility";
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExtraSections } from "@/components/sections/extra-sections";
import { SoulSplit } from "@/components/sections/soul-split";
import { HomeCoverHero, type HeroPathsStyle } from "@/components/sections/home/home-cover-hero";
import { ReviewRail } from "@/components/sections/review-rail";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Pill } from "@/components/ui/pill";
import { PlaceholderFrame } from "@/components/ui/placeholder-frame";
import { RichLine } from "@/components/ui/rich-line";
import { pageMetadata } from "@/lib/seo";
import { loadHome, loadSite } from "@/sanity/load";

export async function generateMetadata(): Promise<Metadata> {
  const current = await loadSite();
  return pageMetadata({
    title: "Sånglektioner i Uppsala — Yellow Music United",
    description: current.description,
    path: "/",
    absoluteTitle: true,
  });
}

/** "card" won the side-by-side review in the spacing-pass review; "fade" is kept as a one-word switch. */
const heroPathsStyle: HeroPathsStyle = "card";

export default async function HomePage() {
  const [home, current] = await Promise.all([loadHome(), loadSite()]);
  const { hero, paths, founder, close } = home;
  return (
    <PageShell>
      <HomeCoverHero
        hero={hero}
        paths={paths.filter((path) => isPublicHref(path.href, current.communityEnabled, current.distributionEnabled))}
        communityLink={current.communityEnabled ? home.communityLink : null}
        pathsStyle={heroPathsStyle}
      />

      <SoulSplit soul={home.soul} />
      <ReviewRail reviews={home.reviews} items={home.reviewItems} link={home.reviewLink} />

      <section className="bg-canvas py-[var(--space-section-y)]">
        <Container>
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-center lg:gap-12">
            <div>
              <Pill>{founder.eyebrow}</Pill>
              <h2 className="text-section mt-5 max-w-[14em]">
                <RichLine parts={founder.title} />
              </h2>
              <p className="mt-4 max-w-xl text-body text-ink-muted">{founder.body}</p>
              <div className="mt-6">
                <Button href={founder.cta.href} variant="secondary">
                  {founder.cta.label}
                </Button>
              </div>
            </div>
            <div className="mt-8 lg:mt-0">
              <PlaceholderFrame image={founder.image} label={founder.imageLabel} ratio="3/4" />
            </div>
          </div>
        </Container>
      </section>

      <ExtraSections sections={home.extraSections} />

      <section id="boka-slut" className="relative overflow-hidden bg-accent-soft py-[var(--space-section-y)]">
        <Container>
          <h2 className="text-section max-w-[12em]">
            <RichLine parts={close.title} />
          </h2>
          <p className="mt-4 max-w-lg text-body text-ink-muted">{close.body}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href="/boka" size="lg">
              Boka nu
            </Button>
            <Button href="/kontakt" variant="secondary" size="lg">
              Kontakt
            </Button>
          </div>
        </Container>
      </section>
    </PageShell>
  );
}
