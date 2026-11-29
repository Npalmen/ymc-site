import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { ExtraSections } from "@/components/sections/extra-sections";
import { PageHero } from "@/components/sections/page-hero";
import { Pedagogy } from "@/components/sections/pedagogy";
import { PlanningBlock } from "@/components/sections/planning-block";
import { PricingCards } from "@/components/sections/pricing-cards";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PlaceholderFrame } from "@/components/ui/placeholder-frame";
import { Pill } from "@/components/ui/pill";
import { RichLine } from "@/components/ui/rich-line";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata, serviceJson } from "@/lib/seo";
import { loadPackages, loadSinging, loadSteps } from "@/sanity/load";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await loadSinging();
  return pageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: "/tjanster/sanglektioner",
  });
}

export default async function SingingPage() {
  const [{ page, pedagogy, also, alsoEnabled, alsoTitle, alsoIntro, alsoLink, image, extraSections }, steps, packages] = await Promise.all([
    loadSinging(),
    loadSteps(),
    loadPackages(),
  ]);
  return (
    <PageShell>
      <JsonLd
        data={serviceJson({
          name: page.metaTitle,
          description: page.metaDescription,
          path: "/tjanster/sanglektioner",
        })}
      />
      <PageHero
        eyebrow={page.eyebrow}
        title={page.title}
        lede={page.lede}
        path="/tjanster/sanglektioner"
        trail={[{ href: "/tjanster", label: "Tjänster" }]}
      >
        <Button href="#lektionspaket" size="lg">
          Mina lektionspaket
        </Button>
        <Button href="#steg-for-steg" variant="secondary" size="lg">
          Steg för steg
        </Button>
      </PageHero>
      <Container className="pb-4">
        <PlaceholderFrame image={image} label={page.imageLabel} ratio="16/9" caption="Fyrislund · Uppsala" />
      </Container>
      <Pedagogy data={pedagogy} />
      <section id="steg-for-steg" className="section-anchor bg-canvas py-[var(--space-section-y)]">
        <Container>
          <Pill>{steps.eyebrow}</Pill>
          <h2 className="text-section mt-3 max-w-[14em]">
            <RichLine parts={steps.title} />
          </h2>
          <p className="mt-4 max-w-xl text-body text-ink-muted">{steps.lede}</p>
          <ol className="mt-8 max-w-xl">
            {steps.steps.map((step) => (
              <li key={step.n} className="border-t border-border py-7">
                <p className="font-sans text-2xl font-semibold text-accent">{step.n}</p>
                <h3 className="mt-2 font-display text-3xl"><RichLine parts={step.title} /></h3>
                <p className="mt-2 text-body text-ink-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <section id="lektionspaket" className="section-anchor bg-surface py-[var(--space-section-y)]">
        <Container>
          <p className="text-meta">{packages.page.eyebrow}</p>
          <h2 className="text-section mt-3 max-w-[14em]">
            <RichLine parts={packages.page.title} />
          </h2>
          <p className="mt-4 max-w-xl text-body text-ink-muted">{packages.page.lede}</p>
          <div className="mt-8">
            <PricingCards packages={packages.packages} notice={packages.page.priceNotice} />
          </div>
        </Container>
      </section>
      {alsoEnabled ? (
        <section id="pedagogik" className="section-anchor bg-canvas py-[var(--space-section-y)]">
          <Container>
            <h2 className="font-display text-3xl sm:text-4xl"><RichLine parts={alsoTitle} /></h2>
            {alsoIntro ? <p className="mt-3 max-w-xl text-body text-ink-muted">{alsoIntro}</p> : null}
            {also.length ? (
              <ul className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5">
                {also.map((item) => (
                  <li key={item.key} className="rounded-[var(--radius-card)] border border-border bg-surface px-5 py-6 sm:px-7">
                    {item.title ? <h3 className="font-sans text-2xl font-semibold leading-tight"><RichLine parts={item.title} /></h3> : null}
                    {item.body ? <p className={item.title ? "mt-2 text-body-sm text-ink-muted" : "text-body-sm text-ink-muted"}>{item.body}</p> : null}
                  </li>
                ))}
              </ul>
            ) : null}
            {alsoLink.label ? (
              <p className={also.length ? "mt-8" : "mt-6"}>
                <Link href={alsoLink.href} className="inline-flex min-h-11 items-center font-medium">
                  {alsoLink.label} <span aria-hidden className="ml-1">→</span>
                </Link>
              </p>
            ) : null}
          </Container>
        </section>
      ) : null}
      <ExtraSections sections={extraSections} />
      <PlanningBlock defaultTopic="prova-pa" />
    </PageShell>
  );
}
