import assert from "node:assert/strict";
import test from "node:test";
import { HERO_LAYOUT_VERSION, heroBackgroundPatch, heroImages } from "../src/content/home-hero";
import { sanityClient } from "../src/sanity/client";
import { loadHome } from "../src/sanity/load";

const photo = { _type: "image", alt: "Biim i solrosfält", asset: { _ref: "image-abc-3024x4032-jpg", _type: "reference" } };
const cutout = { _type: "image", alt: "Sångerska", asset: { _ref: "image-def-1200x1600-png", _type: "reference" } };

test("before the migration the existing hero photo becomes the background and the front picture stays hidden", () => {
  assert.deepEqual(heroImages({ image: photo }), { background: photo, foreground: null, foregroundFramed: false });
});

test("after the migration hero.image is only the optional front picture", () => {
  assert.deepEqual(heroImages({ backgroundImage: photo, layoutVersion: HERO_LAYOUT_VERSION }).foreground, null);
  assert.deepEqual(heroImages({ backgroundImage: photo, image: cutout }), { background: photo, foreground: cutout, foregroundFramed: false });
  assert.equal(heroImages({ backgroundImage: photo, image: cutout, imageFramed: true }).foregroundFramed, true);
  // Removing the background later never turns the cut-out into a background.
  assert.deepEqual(heroImages({ image: cutout, layoutVersion: HERO_LAYOUT_VERSION }), { background: null, foreground: cutout, foregroundFramed: false });
  assert.deepEqual(heroImages(null), { background: null, foreground: null, foregroundFramed: false });
});

test("the hero migration moves the photo once and is idempotent", () => {
  const doc = { _id: "homePage", _type: "homePage", _rev: "r1", hero: { eyebrow: "Musikbolag i Uppsala", image: photo } };
  const patch = heroBackgroundPatch(doc);
  assert.deepEqual(patch, { set: { "hero.layoutVersion": HERO_LAYOUT_VERSION, "hero.backgroundImage": photo }, unset: ["hero.image"] });
  const migrated = { ...doc, hero: { eyebrow: doc.hero.eyebrow, backgroundImage: photo, layoutVersion: HERO_LAYOUT_VERSION } };
  assert.deepEqual(heroBackgroundPatch(migrated), { set: {}, unset: [] });
  assert.deepEqual(heroImages(migrated.hero), heroImages(doc.hero));
  // An editor who already uploaded a background keeps both images.
  assert.deepEqual(heroBackgroundPatch({ _id: "homePage", _type: "homePage", hero: { backgroundImage: photo, image: cutout } }), { set: { "hero.layoutVersion": HERO_LAYOUT_VERSION }, unset: [] });
  assert.deepEqual(heroBackgroundPatch({ _id: "homePage", _type: "homePage" }), { set: {}, unset: [] });
});

test("the homepage loader exposes background and front picture", async () => {
  assert.ok(sanityClient);
  const original = sanityClient.fetch;
  sanityClient.fetch = (async (query: string) => {
    if (query.includes('_id == "siteSettings"')) return { _id: "siteSettings" };
    if (query.includes('_id == "homePage"')) return { hero: { image: cutout, backgroundImage: photo, layoutVersion: HERO_LAYOUT_VERSION } };
    return null;
  }) as typeof sanityClient.fetch;
  try {
    const home = await loadHome();
    assert.equal(home.hero.images.background?.asset?._ref, photo.asset._ref);
    assert.equal(home.hero.images.foreground?.asset?._ref, cutout.asset._ref);
  } finally {
    sanityClient.fetch = original;
  }
});
