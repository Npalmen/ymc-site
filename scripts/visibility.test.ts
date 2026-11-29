import assert from "node:assert/strict";
import test from "node:test";
import { alsoCards, optionalText, safeHref } from "../src/content/feedback-2";
import { singingAlso } from "../src/content/pages/singing";
import { schemaTypes } from "../src/sanity/schemaTypes";
import { sanityClient } from "../src/sanity/client";
import { copyrightLine, footerColumnsFrom } from "../src/content/footer";
import { footerColumns as codeFooterColumns } from "../src/content/navigation";
import { phoneHref, loadNavigation, loadPackages, loadSinging, loadSite } from "../src/sanity/load";

type Fixtures = { byId: Record<string, unknown>; services?: unknown[] | null };

async function withSanity<T>(fixtures: Fixtures, run: () => Promise<T>) {
  assert.ok(sanityClient);
  const original = sanityClient.fetch;
  const byId = { siteSettings: { _id: "siteSettings" }, ...fixtures.byId };
  sanityClient.fetch = (async (query: string) => {
    if (query.includes('_type == "service"')) return fixtures.services ?? null;
    for (const [id, value] of Object.entries(byId)) if (query.includes(`_id == "${id}"`)) return value;
    return null;
  }) as typeof sanityClient.fetch;
  try {
    return await run();
  } finally {
    sanityClient.fetch = original;
  }
}

test("Också inom sången: cards come from Sanity, can be added, removed and emptied", () => {
  assert.equal(alsoCards(null, singingAlso).length, singingAlso.length);
  assert.deepEqual(alsoCards([], singingAlso), []);
  const cards = alsoCards(
    [
      { _key: "a", title: "Nytt kort", body: "Egen text" },
      { _key: "b", title: "  ", body: "" },
      { _key: "c", title: "Bara rubrik" },
      { _key: "d", title: "Fem", body: "Femte kortet" },
      { _key: "e", title: "Sex", body: "Sjätte kortet" },
    ],
    singingAlso,
  );
  assert.deepEqual(cards.map((card) => card.key), ["a", "c", "d", "e"]);
  assert.equal(cards[1].body, "");
});

test("optional texts and links: off hides, empty falls back, invalid links fall back", () => {
  assert.equal(optionalText(false, "Egen", "Standard"), "");
  assert.equal(optionalText(true, "Egen", "Standard"), "Egen");
  assert.equal(optionalText(undefined, " ", "Standard"), "Standard");
  assert.equal(safeHref("/boka", "/x"), "/boka");
  assert.equal(safeHref("https://example.com", "/x"), "https://example.com");
  assert.equal(safeHref("javascript:alert(1)", "/x"), "/x");
  assert.equal(safeHref("", "/x"), "/x");
});

test("singing page loader: toggle, heading, intro, cards and link are all editable", async () => {
  const hidden = await withSanity({ byId: { singingPage: { alsoEnabled: false } } }, loadSinging);
  assert.equal(hidden.alsoEnabled, false);

  const untouched = await withSanity({ byId: { singingPage: {} } }, loadSinging);
  assert.equal(untouched.alsoEnabled, true);
  assert.equal(untouched.alsoTitle, "Också inom sången");
  assert.equal(untouched.also.length, singingAlso.length);
  assert.deepEqual(untouched.alsoLink, { label: "Vidare till utbildning", href: "/tjanster/utbildning" });

  const edited = await withSanity(
    {
      byId: {
        singingPage: {
          alsoTitle: "Helt *annan* rubrik",
          alsoIntro: "Ny ingress",
          also: [{ _key: "k1", title: "Ett enda kort", body: "Text" }],
          alsoLinkLabel: "Till kontakt",
          alsoLinkHref: "/kontakt",
        },
      },
    },
    loadSinging,
  );
  assert.equal(edited.alsoTitle, "Helt *annan* rubrik");
  assert.equal(edited.alsoIntro, "Ny ingress");
  assert.deepEqual(edited.also, [{ key: "k1", title: "Ett enda kort", body: "Text" }]);
  assert.deepEqual(edited.alsoLink, { label: "Till kontakt", href: "/kontakt" });

  const noLink = await withSanity({ byId: { singingPage: { alsoLinkEnabled: false, also: [] } } }, loadSinging);
  assert.equal(noLink.alsoLink.label, "");
  assert.deepEqual(noLink.also, []);
});

test("footer and booking help toggles hide their text even when the field is empty", async () => {
  const shown = await withSanity({ byId: {} }, loadSite);
  assert.ok(shown.footer.about);
  assert.ok(shown.footer.studio);
  assert.ok(shown.bookingForm.helpText);
  const hidden = await withSanity(
    { byId: { siteSettings: { _id: "siteSettings", footerAboutEnabled: false, footerStudioEnabled: false, bookingFormHelpEnabled: false, footerAbout: "Text" } } },
    loadSite,
  );
  assert.equal(hidden.footer.about, "");
  assert.equal(hidden.footer.studio, "");
  assert.equal(hidden.bookingForm.helpText, "");
});

test("an emptied price notice stays hidden instead of bringing back the placeholder", async () => {
  const cleared = await withSanity({ byId: { packagesPage: { title: "Paket" } } }, loadPackages);
  assert.equal(cleared.page.priceNotice, "");
  const kept = await withSanity({ byId: { packagesPage: { priceNotice: "Biims notis" } } }, loadPackages);
  assert.equal(kept.page.priceNotice, "Biims notis");
});

test("Visa i menyn: hidden services disappear, and hiding all of them never restores the defaults", async () => {
  const services = [
    { title: "Sånglektioner", slug: "sanglektioner", href: "/tjanster/sanglektioner", group: "sanglektioner", showInMenu: true },
    { title: "Steg för steg", slug: "steg", href: "/tjanster/sanglektioner/steg-for-steg", group: "sanglektioner", parentSlug: "sanglektioner", showInMenu: false },
    { title: "Utbildning", slug: "utbildning", href: "/tjanster/utbildning", group: "utbildning", showInMenu: false },
  ];
  const nav = await withSanity({ byId: {}, services }, loadNavigation);
  assert.deepEqual(nav.serviceGroups.map((group) => group.label), ["Sånglektioner"]);
  assert.deepEqual(nav.serviceGroups[0].children, []);
  assert.ok(!nav.footerColumns[0].links.some((link) => link.label === "Utbildning"));

  const allHidden = await withSanity({ byId: {}, services: services.map((item) => ({ ...item, showInMenu: false })) }, loadNavigation);
  assert.deepEqual(allHidden.serviceGroups, []);
});

test("every visibility toggle in the schema is a boolean that defaults to visible, except opt-in pages", () => {
  const optIn = new Set(["siteSettings.communityEnabled", "siteSettings.distributionEnabled"]);
  const toggles: string[] = [];
  for (const schema of schemaTypes) {
    if (!("fields" in schema)) continue;
    for (const field of schema.fields as { name: string; type: string; initialValue?: unknown }[]) {
      if (!/Enabled$|^showInMenu$/.test(field.name)) continue;
      const id = `${schema.name}.${field.name}`;
      toggles.push(id);
      assert.equal(field.type, "boolean", id);
      assert.equal(field.initialValue, optIn.has(id) ? false : true, id);
    }
  }
  for (const id of ["singingPage.alsoEnabled", "singingPage.alsoLinkEnabled", "siteSettings.footerAboutEnabled", "siteSettings.footerStudioEnabled", "siteSettings.footerAddressEnabled", "siteSettings.footerPhoneEnabled", "siteSettings.footerEmailEnabled", "siteSettings.footerTrustpilotEnabled", "siteSettings.bookingFormHelpEnabled", "service.showInMenu"]) {
    assert.ok(toggles.includes(id), id);
  }
});

test("header menus: Sånglektioner has no sub links, Utbildning keeps its own", async () => {
  const { menuChildren, serviceGroups } = await import("../src/content/navigation");
  const singing = serviceGroups.find((group) => group.href === "/tjanster/sanglektioner")!;
  const education = serviceGroups.find((group) => group.href === "/tjanster/utbildning")!;
  assert.ok(singing.children.length > 0, "footer still has the sub pages");
  assert.deepEqual(menuChildren(singing), []);
  assert.deepEqual(menuChildren({ ...singing, href: "/tjanster/sanglektioner/" }), []);
  assert.deepEqual(menuChildren(education), education.children);
});

test("footer parts: address, phone, e-mail and Trustpilot each have a toggle", async () => {
  const shown = await withSanity({ byId: {} }, loadSite);
  assert.ok(shown.footer.address);
  assert.equal(shown.footer.showPhone && shown.footer.showEmail && shown.footer.showTrustpilot, true);
  assert.equal(shown.social.trustpilotConfigured, false);
  const hidden = await withSanity(
    { byId: { siteSettings: { _id: "siteSettings", footerAddressEnabled: false, footerPhoneEnabled: false, footerEmailEnabled: false, footerTrustpilotEnabled: false, trustpilot: "https://se.trustpilot.com/review/example.se" } } },
    loadSite,
  );
  assert.equal(hidden.footer.address, "");
  assert.equal(hidden.footer.showPhone || hidden.footer.showEmail || hidden.footer.showTrustpilot, false);
  assert.equal(hidden.social.trustpilot, "https://se.trustpilot.com/review/example.se");
  assert.equal(hidden.social.trustpilotConfigured, true);
});

test("footer columns: Sanity columns win, empty list falls back, hidden pages and bad links are filtered", async () => {
  const everything = () => true;
  assert.deepEqual(footerColumnsFrom(null, codeFooterColumns, everything), codeFooterColumns);
  assert.deepEqual(footerColumnsFrom([], codeFooterColumns, everything), codeFooterColumns);
  const columns = footerColumnsFrom(
    [
      { title: " Hitta hit ", links: [{ label: "Kontakt", href: "/kontakt" }, { label: "", href: "/faq" }, { label: "Skum", href: "javascript:alert(1)" }, { label: "Community", href: "/community" }] },
      { title: "Tom", links: [] },
      { title: "", links: [{ label: "Ring", href: "tel:+46730805269" }] },
    ],
    codeFooterColumns,
    (href) => href !== "/community",
  );
  assert.deepEqual(columns, [
    { title: "Hitta hit", links: [{ label: "Kontakt", href: "/kontakt" }] },
    { title: "", links: [{ label: "Ring", href: "tel:+46730805269" }] },
  ]);

  const fromCms = await withSanity(
    { byId: { siteSettings: { _id: "siteSettings", footerColumns: [{ title: "Egen", links: [{ label: "Distribution", href: "/tjanster/distribution" }, { label: "Om oss", href: "/om-oss" }] }] } } },
    loadNavigation,
  );
  assert.deepEqual(fromCms.footerColumns, [{ title: "Egen", links: [{ label: "Om oss", href: "/om-oss" }] }], "distribution is off, so its link is filtered");

  const fallback = await withSanity({ byId: {} }, loadNavigation);
  assert.ok(fallback.footerColumns.length >= 1);
  assert.ok(fallback.footerColumns.every((column) => column.links.length > 0));
});

test("footer bottom bar and left column render exactly what is entered", async () => {
  assert.equal(copyrightLine(null, 2026, "Yellow Music United AB"), "© 2026 Yellow Music United AB");
  assert.equal(copyrightLine("Copyright {year} – {company}. Alla rättigheter förbehållna.", 2027, "YMU AB"), "Copyright 2027 – YMU AB. Alla rättigheter förbehållna.");
  assert.equal(copyrightLine("© Biim", 2027, "YMU AB"), "© Biim");

  const fallback = await withSanity({ byId: {} }, loadSite);
  assert.equal(fallback.footer.trustpilotLabel, "Trustpilot");
  assert.equal(copyrightLine(fallback.footer.copyright, 2026, fallback.legalName), "© 2026 Yellow Music United AB");

  const custom = await withSanity(
    {
      byId: {
        siteSettings: {
          _id: "siteSettings",
          footerAbout: "Ny om-text.",
          footerAddress: "Rad 1\nRad 2",
          footerStudio: "Studio: Någon annanstans",
          footerCopyright: "© {year} Biim",
          footerTrustpilotLabel: "Omdömen",
          phone: "070-000 00 00",
          email: "hej@example.se",
        },
      },
    },
    loadSite,
  );
  assert.equal(custom.footer.about, "Ny om-text.");
  assert.equal(custom.footer.address, "Rad 1\nRad 2");
  assert.equal(custom.footer.studio, "Studio: Någon annanstans");
  assert.equal(copyrightLine(custom.footer.copyright, 2026, custom.legalName), "© 2026 Biim");
  assert.equal(custom.footer.trustpilotLabel, "Omdömen");
  assert.equal(custom.contact.phone, "070-000 00 00");
  assert.equal(custom.contact.email, "hej@example.se");
});

test("phone links: written formats become valid tel: links", () => {
  assert.equal(phoneHref("+46 (0) 730 80 52 69"), "tel:+46730805269");
  assert.equal(phoneHref("+46 730 80 52 69"), "tel:+46730805269");
  assert.equal(phoneHref("073-080 52 69"), "tel:+46730805269");
  assert.equal(phoneHref("0046 730 80 52 69"), "tel:+46730805269");
});
