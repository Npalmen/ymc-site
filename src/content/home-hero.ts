import type { CmsImage } from "@/sanity/image";

/** Version marker written by scripts/migrate-hero-background.ts. */
export const HERO_LAYOUT_VERSION = 2;

export type HeroImageFields = {
  image?: CmsImage | null;
  backgroundImage?: CmsImage | null;
  imageFramed?: boolean | null;
  layoutVersion?: number | null;
};

export type HeroImages = {
  /** Full-bleed photo behind the hero. */
  background: CmsImage | null;
  /** Optional picture in front, e.g. a cut-out PNG. Not rendered when empty. */
  foreground: CmsImage | null;
  /** true draws the old rounded frame; false (default) floats a cut-out with no frame. */
  foregroundFramed: boolean;
};

const has = (image: CmsImage | null | undefined): image is CmsImage => Boolean(image?.asset?._ref);

/**
 * Before the migration has run, the existing hero photo (hero.image) is shown as the background and the
 * front picture stays hidden, so the new layout looks right without touching the content first.
 * After the migration (or once a background is uploaded) hero.image is only the optional front picture.
 */
export function heroImages(hero: HeroImageFields | null | undefined): HeroImages {
  const framed = hero?.imageFramed === true;
  if (has(hero?.backgroundImage)) {
    return { background: hero.backgroundImage, foreground: has(hero.image) ? hero.image : null, foregroundFramed: framed };
  }
  if (hero?.layoutVersion !== HERO_LAYOUT_VERSION && has(hero?.image)) {
    return { background: hero.image, foreground: null, foregroundFramed: framed };
  }
  return { background: null, foreground: has(hero?.image) ? hero.image : null, foregroundFramed: framed };
}

export type HeroMigrationDoc = { _id: string; _type: string; _rev?: string; hero?: (HeroImageFields & Record<string, unknown>) | null };

/** Idempotent: moves the current hero photo to the background field once, and leaves the front picture empty. */
export function heroBackgroundPatch(doc: HeroMigrationDoc): { set: Record<string, unknown>; unset: string[] } {
  const hero = doc.hero;
  if (!hero || hero.layoutVersion === HERO_LAYOUT_VERSION) return { set: {}, unset: [] };
  const set: Record<string, unknown> = { "hero.layoutVersion": HERO_LAYOUT_VERSION };
  const unset: string[] = [];
  if (!has(hero.backgroundImage) && has(hero.image)) {
    set["hero.backgroundImage"] = hero.image;
    unset.push("hero.image");
  }
  return { set, unset };
}
