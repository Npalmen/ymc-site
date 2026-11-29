import assert from "node:assert/strict";
import test from "node:test";
import { publicReviews, reviewLink } from "../src/content/reviews";
import { sanityClient } from "../src/sanity/client";
import { loadHome } from "../src/sanity/load";

const real = (id: string, extra: Record<string, unknown> = {}) => ({ id, quote: `Citat ${id}`, name: `Namn ${id}`, placeholder: false, ...extra });

test("placeholders, hidden and empty reviews never render", () => {
  const docs = [
    real("a"),
    { id: "p", quote: "Platshållare", name: "Namn saknas", placeholder: true },
    { id: "legacy", quote: "Gammalt", name: "Utan flagga" },
    real("hidden", { show: false }),
    real("empty", { quote: "  " }),
  ];
  assert.deepEqual(publicReviews(docs).map((r) => r.id), ["a"]);
  assert.deepEqual(publicReviews([{ id: "p", quote: "x", name: "y", placeholder: true }]), []);
  assert.deepEqual(publicReviews(null), []);
});

test("hand-picked reviews show exactly those, in Biim's order", () => {
  const docs = [real("a"), real("b"), real("c"), real("hidden", { show: false })];
  assert.deepEqual(publicReviews(docs, ["c", "a", "missing", "hidden"]).map((r) => r.id), ["c", "a"]);
  assert.deepEqual(publicReviews(docs, []).map((r) => r.id), ["a", "b", "c"]);
});

test("rating, role and source are passed through and sanitised", () => {
  const [review] = publicReviews([real("a", { rating: 5, role: "Elev", source: "Google" })]);
  assert.deepEqual(review, { id: "a", quote: "Citat a", name: "Namn a", role: "Elev", source: "Google", rating: 5 });
  assert.equal(publicReviews([real("b", { rating: 9 })])[0].rating, null);
});

test("the Trustpilot link only appears when an https address is set", () => {
  assert.equal(reviewLink("", "Text", "Standard"), null);
  assert.equal(reviewLink("javascript:alert(1)", "Text", "Standard"), null);
  assert.deepEqual(reviewLink("https://www.trustpilot.com/review/x", "", "Standard"), { href: "https://www.trustpilot.com/review/x", label: "Standard" });
});

test("homepage loader: no real reviews hides the section; link and picks come from Sanity", async () => {
  assert.ok(sanityClient);
  const original = sanityClient.fetch;
  let reviewDocs: unknown[] = [];
  let home: unknown = {};
  let settings: Record<string, unknown> = { _id: "siteSettings" };
  sanityClient.fetch = (async (query: string) => {
    if (query.includes('_type == "review"')) return reviewDocs;
    if (query.includes('_id == "siteSettings"')) return settings;
    if (query.includes('_id == "homePage"')) return home;
    return null;
  }) as typeof sanityClient.fetch;
  try {
    reviewDocs = [{ id: "p", quote: "Platshållare", name: "Namn saknas", placeholder: true }];
    let loaded = await loadHome();
    assert.deepEqual(loaded.reviewItems, []);
    assert.equal(loaded.reviewLink, null);

    reviewDocs = [real("a"), real("b")];
    home = { reviews: { linkLabel: "Fler omdömen", featured: ["b"] } };
    loaded = await loadHome();
    assert.deepEqual(loaded.reviewItems.map((r) => r.id), ["b"]);
    assert.equal(loaded.reviewLink, null, "no Trustpilot link in Webbplatsinställningar means no link, even with the code fallback URL");

    settings = { _id: "siteSettings", trustpilot: "https://se.trustpilot.com/review/example.se" };
    loaded = await loadHome();
    assert.deepEqual(loaded.reviewLink, { href: "https://se.trustpilot.com/review/example.se", label: "Fler omdömen" });

    home = { reviews: { linkLabel: "Fler omdömen", linkEnabled: false } };
    loaded = await loadHome();
    assert.equal(loaded.reviewLink, null);
  } finally {
    sanityClient.fetch = original;
  }
});
