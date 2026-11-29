import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Pill } from "@/components/ui/pill";
import { RichLine } from "@/components/ui/rich-line";
import { cn } from "@/lib/cn";
import type { HeroImages } from "@/content/home-hero";
import type { LoadedHome } from "@/sanity/load";
import { cmsImageUrl, type CmsImage } from "@/sanity/image";

/** How the 01/02 paths meet the hero: a floating card over the photo, or the photo fading into the page colour. */
export type HeroPathsStyle = "card" | "fade";

type Path = LoadedHome["paths"][number];

function focus(image: CmsImage) {
  const spot = image.hotspot;
  return spot ? `${Math.round(spot.x * 100)}% ${Math.round(spot.y * 100)}%` : "50% 35%";
}

function PathList({ paths, inCard }: { paths: readonly Path[]; inCard: boolean }) {
  return (
    <ul className={cn(inCard ? "divide-y divide-border" : "border-t border-border")}>
      {paths.map((path, index) => (
        <li key={path.href} className={inCard ? undefined : "border-b border-border"}>
          <Link
            href={path.href}
            className={cn(
              "group flex min-h-[5.25rem] items-center gap-4 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-focus)]",
              inCard && "sm:py-5",
            )}
          >
            <span className="w-8 font-sans text-xl font-semibold text-accent">{String(index + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-sans text-[1.7rem] font-semibold leading-tight">{path.title}</span>
              <span className="text-meta mt-0.5 block">{path.note}</span>
            </span>
            <span aria-hidden className="text-xl transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Foreground({ images, label }: { images: HeroImages; label: string }) {
  const image = images.foreground;
  if (!image) return null;
  const src = cmsImageUrl(image, 1200, images.foregroundFramed ? "crop" : "max");
  if (!src) return null;
  const alt = image.alt?.trim() || label;
  if (images.foregroundFramed) {
    return (
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[22rem] overflow-hidden rounded-[var(--radius-card)] shadow-[0_30px_60px_-30px_rgb(20_12_6/70%)] lg:mx-0 lg:ml-auto">
        <Image src={src} alt={alt} fill priority sizes="(max-width: 1024px) 80vw, 30vw" className="object-cover" />
      </div>
    );
  }
  // Cut-out: no frame, no mat, just the picture standing on the bottom edge of the hero.
  return (
    <div className="hero-cutout relative mx-auto h-[min(46svh,22rem)] w-full max-w-[24rem] lg:mx-0 lg:ml-auto lg:h-[min(70svh,36rem)] lg:max-w-none">
      <Image src={src} alt={alt} fill priority sizes="(max-width: 1024px) 90vw, 40vw" className="object-contain object-bottom drop-shadow-[0_24px_40px_rgb(20_12_6/45%)]" />
    </div>
  );
}

export function HomeCoverHero({
  hero,
  paths,
  communityLink,
  pathsStyle = "card",
}: {
  hero: LoadedHome["hero"];
  paths: readonly Path[];
  communityLink: { label: string; href: string } | null;
  pathsStyle?: HeroPathsStyle;
}) {
  const { background, foreground } = hero.images;
  const bgSrc = background ? cmsImageUrl(background, 2400) : null;
  const card = pathsStyle === "card";
  return (
    <>
      <section
        className={cn("home-cover relative isolate overflow-hidden bg-studio text-ink-inverse", card ? "home-cover-card" : "home-cover-fade")}
        aria-labelledby="hem-rubrik"
      >
        {bgSrc && background ? (
          <Image
            src={bgSrc}
            alt={background.alt?.trim() || hero.imageLabel}
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover"
            style={{ objectPosition: focus(background) }}
          />
        ) : (
          <div className="home-cover-fallback absolute inset-0 -z-20" aria-hidden />
        )}
        <div className="home-cover-shade absolute inset-0 -z-10" aria-hidden />
        <Container className="home-cover-inner relative flex flex-col justify-end lg:justify-center">
          <div className={cn("lg:grid lg:items-end lg:gap-12", foreground ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(16rem,0.8fr)]" : "lg:grid-cols-[minmax(0,1fr)]")}>
            {foreground ? (
              <div className="order-last mb-8 lg:order-none lg:col-start-2 lg:row-start-1 lg:mb-0 lg:self-end">
                <Foreground images={hero.images} label={hero.imageLabel} />
              </div>
            ) : null}
            <div className="lg:col-start-1 lg:row-start-1">
              <Pill tone="dark">{hero.eyebrow}</Pill>
              <h1 id="hem-rubrik" className="text-hero home-hero-title mt-5 max-w-[9.5em] text-ink-inverse [text-shadow:0_2px_24px_rgb(20_12_6/35%)]">
                <RichLine parts={hero.title} tone="brand" />
              </h1>
              <p className="text-body-lg mt-5 max-w-[34rem] whitespace-pre-line text-ink-inverse/90">{hero.lede}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href={hero.primary.href} size="lg">
                  {hero.primary.label}
                </Button>
                <Button href={hero.secondary.href} variant="inverse" size="lg" className="backdrop-blur-sm">
                  {hero.secondary.label}
                </Button>
              </div>
              {hero.meta.length ? (
                <ul className="mt-8 flex flex-col gap-1 text-body-sm text-ink-inverse/80 sm:flex-row sm:flex-wrap sm:gap-x-6">
                  {hero.meta.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-brand" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </Container>
      </section>

      <section className={card ? "relative z-10 pb-[var(--space-section-flow)]" : "pb-[var(--space-section-flow)]"} aria-labelledby="vagar-rubrik">
        <Container>
          <h2 id="vagar-rubrik" className="sr-only">
            Vägar in
          </h2>
          {card ? (
            <div className="home-paths-card -mt-16 rounded-[var(--radius-card)] border border-border/70 bg-canvas px-5 py-1 sm:-mt-20 sm:px-8 sm:py-2">
              <PathList paths={paths} inCard />
            </div>
          ) : (
            <PathList paths={paths} inCard={false} />
          )}
          {communityLink ? (
            <p className="mt-4">
              <Link href={communityLink.href} className="inline-flex min-h-11 items-center font-medium">
                {communityLink.label} →
              </Link>
            </p>
          ) : null}
        </Container>
      </section>
    </>
  );
}
