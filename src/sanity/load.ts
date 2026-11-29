import { alsoCards, optionalText, reviewIntro, safeHref, singingAlsoSection } from "@/content/feedback-2";
import { heroImages, type HeroImages } from "@/content/home-hero";
import { footerColumnsFrom, type FooterColumnDoc } from "@/content/footer";
import { publicReviews, reviewLink, type PublicReview } from "@/content/reviews";
import { pedagogy } from "@/content/pages/pedagogy";
import { splitPrice, splitCoursePrice } from "@/content/pricing";
import { isPublicHref } from "@/content/visibility";
import { cache } from "react";
import { aboutPage } from "@/content/pages/about";
import { communityPage } from "@/content/pages/community";
import { bookingPage, contactPage, faqPage } from "@/content/pages/contact";
import { distributionPage } from "@/content/pages/distribution";
import { educationHub, productionCourse, songwritingCourse, type CoursePageContent } from "@/content/pages/education";
import { homePage } from "@/content/pages/home";
import { planningMeeting, planningTopics, type PlanningTopic } from "@/content/pages/shared";
import {
  lessonPackages,
  packagesPage,
  singingAlso,
  singingPage,
  stepsPage,
} from "@/content/pages/singing";
import {
  bookingNavigation,
  footerColumns,
  serviceGroups,
  topLinks,
  type NavLink,
  type ServiceGroup,
} from "@/content/navigation";
import { site, type SiteConfig } from "@/content/site";
import type { RichLine } from "@/content/rich-text";
import { sanityFetch } from "@/sanity/client";
import { isSanityConfigured } from "@/sanity/env";
import { cmsImageUrl, hasCmsImage, type CmsImage } from "@/sanity/image";
import { richField } from "@/sanity/rich";

export type ExtraSection = {
  heading: string;
  text: string;
  image: CmsImage | null;
};

export type LoadedNav = {
  serviceGroups: ServiceGroup[];
  topLinks: NavLink[];
  booking: NavLink;
  footerColumns: { title: string; links: NavLink[] }[];
};

const imageProjection = "alt, hotspot, crop, asset{_ref, _type}";

function text(value: string | null | undefined, fallback: string) {
  return value && value.trim() ? value : fallback;
}

function lines(value: string[] | null | undefined, fallback: readonly string[]) {
  if (!value) return [...fallback];
  return value;
}

function imageOf(value: CmsImage | null | undefined): CmsImage | null {
  return value?.asset?._ref ? value : null;
}

function extras(value: ExtraSection[] | null | undefined): ExtraSection[] {
  if (!value) return [];
  return value
    .filter((section) => section?.heading)
    .map((section) => ({
      heading: section.heading,
      text: section.text ?? "",
      image: imageOf(section.image),
    }));
}

/** tel: link from a written number. Drops the "(0)" trunk prefix and turns Swedish 07… numbers into +467…. */
export function phoneHref(phone: string) {
  const digits = phone.replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return `tel:${digits}`;
  if (digits.startsWith("00")) return `tel:+${digits.slice(2)}`;
  if (digits.startsWith("0")) return `tel:+46${digits.slice(1)}`;
  return `tel:+${digits}`;
}

export const cmsReady = cache(async () => {
  if (!isSanityConfigured()) return false;
  const doc = await sanityFetch<{ _id: string } | null>(`*[_id == "siteSettings"][0]{ _id }`);
  return Boolean(doc?._id);
});

export const loadSite = cache(async (): Promise<SiteConfig> => {
  if (!(await cmsReady())) return site;
  const doc = await sanityFetch<{
    name?: string;
    legalName?: string;
    shortName?: string;
    description?: string;
    email?: string;
    phone?: string;
    trustpilot?: string;
    postalStreet?: string;
    postalCode?: string;
    postalCity?: string;
    studioName?: string;
    studioStreet?: string;
    studioArea?: string;
    studioCity?: string;
    studioNote?: string;
    logo?: CmsImage | null;
    footerLogo?: CmsImage | null;
    communityEnabled?: boolean;
    distributionEnabled?: boolean;
    feedback2Version?: number;
    footerAbout?: string;
    footerAboutEnabled?: boolean;
    footerStudioEnabled?: boolean;
    footerAddressEnabled?: boolean;
    footerPhoneEnabled?: boolean;
    footerEmailEnabled?: boolean;
    footerTrustpilotEnabled?: boolean;
    footerCopyright?: string;
    footerTrustpilotLabel?: string;
    bookingFormHelpEnabled?: boolean;
    footerAddress?: string;
    footerStudio?: string;
    bookingFormHeading?: string;
    bookingFormSubmit?: string;
    bookingFormHelp?: string;
    lineArt?: CmsImage | null;
    lineArtOpacity?: number;
  } | null>(`*[_id == "siteSettings"][0]`);
  if (!doc) return site;
  const phone = text(doc.phone, site.contact.phone);
  return {
    ...site,
    footerLogo: hasCmsImage(doc.footerLogo) ? cmsImageUrl(doc.footerLogo, 1280, "max") : null,
    communityEnabled: doc.communityEnabled === true,
    distributionEnabled: doc.distributionEnabled === true,
    footer: {
      about: doc.footerAboutEnabled === false ? "" : doc.footerAbout ?? (doc.feedback2Version === 1 ? "" : doc.description ?? site.footer.about),
      address: doc.footerAddressEnabled === false ? "" : doc.footerAddress ?? (doc.feedback2Version === 1 ? "" : [
        text(doc.legalName, site.legalName),
        text(doc.postalStreet, site.addresses.registered.street),
        `${text(doc.postalCode, site.addresses.registered.postalCode)} ${text(doc.postalCity, site.addresses.registered.city)}`,
      ].join("\n")),
      studio: doc.footerStudioEnabled === false ? "" : doc.footerStudio ?? (doc.feedback2Version === 1 ? "" : site.footer.studio),
      copyright: text(doc.footerCopyright, site.footer.copyright),
      trustpilotLabel: text(doc.footerTrustpilotLabel, site.footer.trustpilotLabel),
      showPhone: doc.footerPhoneEnabled !== false,
      showEmail: doc.footerEmailEnabled !== false,
      showTrustpilot: doc.footerTrustpilotEnabled !== false,
    },
    bookingForm: {
      heading: text(doc.bookingFormHeading, site.bookingForm.heading),
      submitLabel: text(doc.bookingFormSubmit, site.bookingForm.submitLabel),
      helpText: doc.bookingFormHelpEnabled === false ? "" : doc.bookingFormHelp ?? (doc.feedback2Version === 1 ? "" : site.bookingForm.helpText),
    },
    lineArt: hasCmsImage(doc.lineArt) ? cmsImageUrl(doc.lineArt, 1920, "max") : null,
    lineArtOpacity: Number.isFinite(doc.lineArtOpacity) ? Math.min(0.2, Math.max(0, doc.lineArtOpacity!)) : 0.06,
    name: text(doc.name, site.name),
    legalName: text(doc.legalName, site.legalName),
    shortName: text(doc.shortName, site.shortName),
    description: text(doc.description, site.description),
    logo: hasCmsImage(doc.logo) ? cmsImageUrl(doc.logo, 1280, "max") : null,
    contact: {
      email: text(doc.email, site.contact.email),
      phone,
      phoneHref: phoneHref(phone),
    },
    addresses: {
      registered: {
        ...site.addresses.registered,
        street: text(doc.postalStreet, site.addresses.registered.street),
        postalCode: text(doc.postalCode, site.addresses.registered.postalCode),
        city: text(doc.postalCity, site.addresses.registered.city),
      },
      studio: {
        ...site.addresses.studio,
        label: text(doc.studioName, site.addresses.studio.label),
        street: text(doc.studioStreet, site.addresses.studio.street),
        area: text(doc.studioArea, site.addresses.studio.area),
        city: text(doc.studioCity, site.addresses.studio.city),
        note: text(doc.studioNote, site.addresses.studio.note),
      },
    },
    social: {
      trustpilot: text(doc.trustpilot, site.social.trustpilot),
      trustpilotConfigured: /^https:\/\//.test(doc.trustpilot?.trim() ?? ""),
    },
  };
});

type ServiceDoc = {
  title: string;
  slug?: string;
  href: string;
  description?: string;
  group: string;
  parentSlug?: string;
  order?: number;
  showInMenu?: boolean;
  kind?: string;
  lede?: string;
  paragraphs?: string[];
  points?: string[];
  image?: CmsImage | null;
  imageLabel?: string;
  ctaLabel?: string;
  ctaHref?: string;
  extraSections?: ExtraSection[];
};

const sectionAnchors: Record<string, string> = {
  "/tjanster/sanglektioner/steg-for-steg": "/tjanster/sanglektioner#steg-for-steg",
  "/tjanster/sanglektioner/lektionspaket": "/tjanster/sanglektioner#lektionspaket",
};

function menuHref(href: string) {
  return sectionAnchors[href] ?? href;
}

export const loadNavigation = cache(async (): Promise<LoadedNav> => {
  const settings = await loadSite();
  if (!(await cmsReady())) {
    return { serviceGroups: serviceGroups.filter((group) => isPublicHref(group.href, settings.communityEnabled, settings.distributionEnabled)), topLinks: topLinks.filter((link) => isPublicHref(link.href, settings.communityEnabled, settings.distributionEnabled)), booking: bookingNavigation, footerColumns: footerColumns.map((column) => ({ ...column, links: column.links.filter((link) => isPublicHref(link.href, settings.communityEnabled, settings.distributionEnabled)) })) };
  }
  const [services, menu] = await Promise.all([
    sanityFetch<ServiceDoc[] | null>(
      `*[_type == "service"] | order(order asc){
        title, "slug": slug.current, href, description, group, parentSlug, order, showInMenu
      }`,
    ),
    sanityFetch<{ bookingLabel?: string; menuLinks?: NavLink[]; footerColumns?: FooterColumnDoc[] } | null>(
      `*[_id == "siteSettings"][0]{ bookingLabel, menuLinks[]{ label, href }, footerColumns[]{ title, links[]{ label, href } } }`,
    ),
  ]);
  const links = (menu?.menuLinks ?? topLinks).filter((link) => link.label && isPublicHref(link.href, settings.communityEnabled, settings.distributionEnabled));
  const booking = {
    label: text(menu?.bookingLabel, bookingNavigation.label),
    href: bookingNavigation.href,
  };
  // "Visa i menyn" off hides the service everywhere the menu is used. The code menu is only a fallback
  // when Sanity has no services at all, so hiding every service never brings the defaults back.
  const hasServiceDocs = Boolean(services?.length);
  const publicServices = (services ?? []).filter((item) => item.showInMenu !== false && isPublicHref(item.href, settings.communityEnabled, settings.distributionEnabled));
  const roots = publicServices.filter((item) => !item.parentSlug);
  const groups: ServiceGroup[] =
    hasServiceDocs
      ? roots.map((root) => ({
          label: root.title,
          href: root.href,
          description: root.description ?? "",
          children: publicServices
            .filter((item) => item.parentSlug && item.parentSlug === root.slug)
            .map((item) => ({ label: item.title, href: menuHref(item.href), description: item.description })),
        }))
      : serviceGroups.filter((group) => isPublicHref(group.href, settings.communityEnabled, settings.distributionEnabled));
  const serviceLinks = groups.flatMap((group) => [
    { label: group.label, href: group.href },
    ...group.children.map((child) => ({ label: child.label, href: child.href })),
  ]);
  return {
    serviceGroups: groups,
    topLinks: links,
    booking,
    // Columns written in Sanity (Sidfot) win; the generated columns below are only the fallback.
    footerColumns: footerColumnsFrom(
      menu?.footerColumns,
      [
        { title: "Tjänster", links: serviceLinks },
        {
          title: settings.shortName,
          links: [...links, booking, { label: "Alla tjänster", href: "/tjanster" }],
        },
      ],
      (href) => isPublicHref(href, settings.communityEnabled, settings.distributionEnabled),
    ),
  };
});

export type LoadedHome = typeof homePage & {
  hero: (typeof homePage.hero) & { image: CmsImage | null; images: HeroImages };
  founder: (typeof homePage.founder) & { image: CmsImage | null };
  soul: (typeof homePage.soul) & { image: CmsImage | null };
  reviewItems: PublicReview[];
  reviewLink: { href: string; label: string } | null;
  extraSections: ExtraSection[];
};

export const loadHome = cache(async (): Promise<LoadedHome> => {
  const settings = await loadSite();
  const base: LoadedHome = {
    ...homePage,
    hero: { ...homePage.hero, image: null, images: heroImages(null) },
    founder: { ...homePage.founder, image: null },
    soul: { ...homePage.soul, image: null },
    reviewItems: [],
    reviewLink: null,
    extraSections: [],
  };
  if (!(await cmsReady())) return base;
  const doc = await sanityFetch<{
    hero?: {
      eyebrow?: string;
      title?: string;
      lede?: string;
      primaryLabel?: string;
      primaryHref?: string;
      secondaryLabel?: string;
      secondaryHref?: string;
      meta?: string[];
      imageLabel?: string;
      imageCaption?: string;
      image?: CmsImage;
      backgroundImage?: CmsImage;
      imageFramed?: boolean;
      layoutVersion?: number;
    };
    paths?: LoadedHome["paths"];
    communityLabel?: string;
    communityHref?: string;
    soul?: {
      eyebrow?: string;
      title?: string;
      lede?: string;
      points?: string[];
      imageLabel?: string;
      image?: CmsImage;
      darkLabel?: string;
      darkTitle?: string;
      darkBody?: string;
      darkCtaLabel?: string;
      darkCtaHref?: string;
    };
    reviews?: { eyebrow?: string; title?: string; note?: string; linkLabel?: string; linkEnabled?: boolean; featured?: string[] };
    founder?: {
      eyebrow?: string;
      title?: string;
      body?: string;
      imageLabel?: string;
      ctaLabel?: string;
      ctaHref?: string;
      image?: CmsImage;
    };
    close?: { title?: string; body?: string };
    extraSections?: ExtraSection[];
  } | null>(`*[_id == "homePage"][0]{
    hero{ eyebrow, title, lede, primaryLabel, primaryHref, secondaryLabel, secondaryHref, meta, imageLabel, imageCaption, imageFramed, layoutVersion, image{${imageProjection}}, backgroundImage{${imageProjection}} },
    paths[]{ n, title, note, href },
    communityLabel, communityHref,
    soul{ eyebrow, title, lede, points, imageLabel, image{${imageProjection}}, darkLabel, darkTitle, darkBody, darkCtaLabel, darkCtaHref },
    reviews{ eyebrow, title, note, linkLabel, linkEnabled, "featured": featured[]._ref },
    founder{ eyebrow, title, body, imageLabel, ctaLabel, ctaHref, image{${imageProjection}} },
    close{ title, body },
    extraSections[]{ heading, text, image{${imageProjection}} }
  }`);
  const reviews = await loadReviews(doc?.reviews?.featured ?? null);
  if (!doc) return { ...base, reviewItems: reviews };
  const hero = doc.hero;
  const soul = doc.soul;
  const founder = doc.founder;
  return {
    ...base,
    hero: {
      eyebrow: text(hero?.eyebrow, base.hero.eyebrow),
      title: richField(hero?.title, base.hero.title) as typeof base.hero.title,
      lede: text(hero?.lede, base.hero.lede),
      primary: {
        label: text(hero?.primaryLabel, base.hero.primary.label),
        href: text(hero?.primaryHref, base.hero.primary.href),
      },
      secondary: {
        label: text(hero?.secondaryLabel, base.hero.secondary.label),
        href: text(hero?.secondaryHref, base.hero.secondary.href),
      },
      meta: lines(hero?.meta, base.hero.meta) as unknown as typeof base.hero.meta,
      imageLabel: text(hero?.imageLabel, base.hero.imageLabel),
      imageCaption: text(hero?.imageCaption, base.hero.imageCaption),
      image: imageOf(hero?.image),
      images: heroImages({ image: imageOf(hero?.image), backgroundImage: imageOf(hero?.backgroundImage), imageFramed: hero?.imageFramed, layoutVersion: hero?.layoutVersion }),
    },
    paths: (doc.paths?.length ? doc.paths : base.paths).filter((item) => isPublicHref(item.href, settings.communityEnabled, settings.distributionEnabled)),
    communityLink: {
      label: text(doc.communityLabel, base.communityLink.label),
      href: text(doc.communityHref, base.communityLink.href),
    },
    soul: {
      eyebrow: text(soul?.eyebrow, base.soul.eyebrow),
      title: text(soul?.title, base.soul.title),
      lede: text(soul?.lede, base.soul.lede),
      points: lines(soul?.points, base.soul.points) as unknown as typeof base.soul.points,
      imageLabel: text(soul?.imageLabel, base.soul.imageLabel),
      image: imageOf(soul?.image),
      dark: {
        label: text(soul?.darkLabel, base.soul.dark.label),
        title: text(soul?.darkTitle, base.soul.dark.title),
        body: text(soul?.darkBody, base.soul.dark.body),
        cta: {
          label: text(soul?.darkCtaLabel, base.soul.dark.cta.label),
          href: text(soul?.darkCtaHref, base.soul.dark.cta.href),
        },
      },
    },
    reviews: {
      eyebrow: text(doc.reviews?.eyebrow, base.reviews.eyebrow),
      title: richField(doc.reviews?.title, base.reviews.title) as typeof base.reviews.title,
      note: reviewIntro(doc.reviews?.note),
      linkLabel: text(doc.reviews?.linkLabel, base.reviews.linkLabel),
    },
    founder: {
      eyebrow: text(founder?.eyebrow, base.founder.eyebrow),
      title: richField(founder?.title, base.founder.title) as typeof base.founder.title,
      body: text(founder?.body, base.founder.body),
      imageLabel: text(founder?.imageLabel, base.founder.imageLabel),
      cta: {
        label: text(founder?.ctaLabel, base.founder.cta.label),
        href: text(founder?.ctaHref, base.founder.cta.href),
      },
      image: imageOf(founder?.image),
    },
    close: {
      title: richField(doc.close?.title, base.close.title) as typeof base.close.title,
      body: text(doc.close?.body, base.close.body),
    },
    reviewItems: reviews,
    // The link reuses Webbplatsinställningar → Trustpilot-länk and only shows when that field is filled in.
    reviewLink:
      doc.reviews?.linkEnabled === false || !settings.social.trustpilotConfigured
        ? null
        : reviewLink(settings.social.trustpilot, doc.reviews?.linkLabel, base.reviews.linkLabel),
    extraSections: extras(doc.extraSections),
  };
});

export const loadReviews = cache(async (featuredIds?: readonly string[] | null): Promise<PublicReview[]> => {
  // No placeholders fall back from code: without real reviews the homepage section is hidden.
  if (!(await cmsReady())) return [];
  const docs = await sanityFetch<
    { id: string; quote?: string; name?: string; role?: string; source?: string; rating?: number | null; placeholder?: boolean; show?: boolean }[] | null
  >(
    `*[_type == "review" && !(_id in path("drafts.**"))] | order(order asc, _createdAt asc){
      "id": _id, quote, name, role, source, rating, placeholder, show
    }`,
  );
  return publicReviews(docs, featuredIds);
});

export const loadPackages = cache(async () => {
  if (!(await cmsReady())) return { page: packagesPage, packages: lessonPackages, extraSections: [] as ExtraSection[] };
  const [page, packages] = await Promise.all([
    sanityFetch<{
      eyebrow?: string;
      title?: string;
      lede?: string;
      priceNotice?: string;
      metaDescription?: string;
      extraSections?: ExtraSection[];
    } | null>(`*[_id == "packagesPage"][0]{ eyebrow, title, lede, priceNotice, metaDescription, extraSections[]{ heading, text, image{${imageProjection}} } }`),
    sanityFetch<
      {
        id: string;
        title: string;
        summary: string;
        price?: string;
        priceMissing?: boolean;
        paymentInfo?: string;
        note?: string;
        points?: string[];
        cta?: string;
        href?: string;
      }[] | null
    >(
      `*[_type == "lessonPackage"] | order(order asc){
        "id": slug.current, title, summary, price, paymentInfo, priceMissing, note, points, cta, href
      }`,
    ),
  ]);
  return {
    page: {
      ...packagesPage,
      metaDescription: text(page?.metaDescription, packagesPage.metaDescription),
      eyebrow: text(page?.eyebrow, packagesPage.eyebrow),
      title: richField(page?.title, packagesPage.title),
      lede: text(page?.lede, packagesPage.lede),
      priceNotice: page ? page.priceNotice?.trim() ?? "" : packagesPage.priceNotice,
    },
    packages:
      packages?.map((item) => ({
        id: item.id,
        title: item.title,
        summary: item.summary,
        ...splitPrice(item.price, item.paymentInfo),
        price: item.priceMissing || !item.price ? "Pris saknas" : splitPrice(item.price).price,
        priceMissing: Boolean(item.priceMissing || !item.price),
        note: item.note ?? "",
        points: item.points ?? [],
        cta: item.cta || "Boka nu",
        href: item.href || "/boka",
      })) ?? lessonPackages,
    extraSections: extras(page?.extraSections),
  };
});

export const loadSinging = cache(async () => {
  const base = {
    page: singingPage,
    pedagogy,
    also: alsoCards(null, singingAlso),
    alsoEnabled: singingAlsoSection.enabled,
    alsoTitle: singingAlsoSection.title,
    alsoIntro: singingAlsoSection.intro,
    alsoLink: { label: singingAlsoSection.link.label, href: singingAlsoSection.link.href },
    image: null as CmsImage | null,
    extraSections: [] as ExtraSection[],
  };
  if (!(await cmsReady())) return base;
  const doc = await sanityFetch<{
    eyebrow?: string;
    title?: string;
    lede?: string;
    imageLabel?: string;
    image?: CmsImage;
    metaDescription?: string;
    pedagogy?: typeof pedagogy;
    also?: { _key?: string; title?: string; body?: string }[] | null;
    alsoEnabled?: boolean;
    alsoTitle?: string;
    alsoIntro?: string;
    alsoLinkEnabled?: boolean;
    alsoLinkLabel?: string;
    alsoLinkHref?: string;
    extraSections?: ExtraSection[];
  } | null>(`*[_id == "singingPage"][0]{
    eyebrow, title, lede, imageLabel, metaDescription,
    image{${imageProjection}},
    pedagogy{ eyebrow, title, lede, points[]{ "id": _key, icon, title, body } },
    alsoEnabled, alsoTitle, alsoIntro, alsoLinkEnabled, alsoLinkLabel, alsoLinkHref, also[]{ _key, title, body },
    extraSections[]{ heading, text, image{${imageProjection}} }
  }`);
  if (!doc) return base;
  return {
    page: {
      ...singingPage,
      metaDescription: text(doc.metaDescription, singingPage.metaDescription),
      eyebrow: text(doc.eyebrow, singingPage.eyebrow),
      title: richField(doc.title, singingPage.title),
      lede: text(doc.lede, singingPage.lede),
      imageLabel: text(doc.imageLabel, singingPage.imageLabel),
    },
    pedagogy: {
      eyebrow: text(doc.pedagogy?.eyebrow, pedagogy.eyebrow),
      title: text(doc.pedagogy?.title, pedagogy.title),
      lede: text(doc.pedagogy?.lede, pedagogy.lede),
      points: doc.pedagogy?.points?.length ? doc.pedagogy.points : pedagogy.points,
    },
    also: alsoCards(doc.also, singingAlso),
    alsoEnabled: doc.alsoEnabled !== false,
    alsoTitle: text(doc.alsoTitle, base.alsoTitle),
    alsoIntro: doc.alsoIntro?.trim() ? doc.alsoIntro : "",
    alsoLink: {
      label: optionalText(doc.alsoLinkEnabled, doc.alsoLinkLabel, base.alsoLink.label),
      href: safeHref(doc.alsoLinkHref, base.alsoLink.href),
    },
    image: imageOf(doc.image),
    extraSections: extras(doc.extraSections),
  };
});

export const loadSteps = cache(async () => {
  if (!(await cmsReady())) return { ...stepsPage, extraSections: [] as ExtraSection[] };
  const doc = await sanityFetch<{
    eyebrow?: string;
    title?: string;
    lede?: string;
    metaDescription?: string;
    steps?: { n: string; title: string; body: string }[];
    extraSections?: ExtraSection[];
  } | null>(`*[_id == "stepsPage"][0]{ eyebrow, title, lede, metaDescription, steps[]{ n, title, body }, extraSections[]{ heading, text, image{${imageProjection}} } }`);
  if (!doc) return { ...stepsPage, extraSections: [] as ExtraSection[] };
  return {
    ...stepsPage,
    metaDescription: text(doc.metaDescription, stepsPage.metaDescription),
    eyebrow: text(doc.eyebrow, stepsPage.eyebrow),
    title: richField(doc.title, stepsPage.title),
    lede: text(doc.lede, stepsPage.lede),
    steps: doc.steps?.length ? doc.steps : stepsPage.steps,
    extraSections: extras(doc.extraSections),
  };
});

const courseFallbacks: Record<string, CoursePageContent> = {
  "musikproduktion-for-tjejer": productionCourse,
  latskrivning: songwritingCourse,
};

function mapCourse(slug: string, doc: {
  title?: string;
  metaDescription?: string;
  eyebrow?: string;
  heading?: string;
  lede?: string;
  imageLabel?: string;
  image?: CmsImage;
  sections?: { heading: string; paragraphs?: string[] }[];
  points?: string[];
  missing?: string;
  price?: string;
  paymentInfo?: string;
  note?: string;
  cardDescription?: string;
  ctaLabel?: string;
  ctaHref?: string;
  topic?: string;
  extraSections?: ExtraSection[];
} | null, fallback?: CoursePageContent): (CoursePageContent & { image: CmsImage | null; extraSections: ExtraSection[] }) | null {
  if (!doc && !fallback) return null;
  const base = fallback ?? {
    metaTitle: doc?.title ?? slug,
    metaDescription: doc?.metaDescription ?? "",
    eyebrow: doc?.eyebrow ?? "Utbildning",
    title: [{ text: doc?.title ?? slug }] as RichLine,
    lede: doc?.lede ?? "",
    imageLabel: doc?.imageLabel ?? "Foto saknas",
    sections: [],
    points: [],
    price: "", paymentInfo: "", note: "", cardDescription: "",
    cta: { label: doc?.ctaLabel ?? "Ansök nu", href: doc?.ctaHref ?? "/boka" },
    topic: doc?.topic ?? "annat",
  };
  return {
    ...base,
    metaTitle: text(doc?.title, base.metaTitle),
    metaDescription: text(doc?.metaDescription, base.metaDescription),
    eyebrow: text(doc?.eyebrow, base.eyebrow),
    title: richField(doc?.heading, base.title),
    lede: text(doc?.lede, base.lede),
    imageLabel: text(doc?.imageLabel, base.imageLabel),
    sections: doc?.sections?.length
      ? doc.sections.map((section) => ({ heading: section.heading, paragraphs: section.paragraphs ?? [] }))
      : base.sections,
    points: doc?.points ?? base.points,
    price: splitPrice(doc?.price ?? (splitCoursePrice(doc?.missing).price || base.price)).price,
    paymentInfo: doc?.paymentInfo ?? (splitPrice(doc?.price, splitCoursePrice(doc?.missing).paymentInfo).paymentInfo || base.paymentInfo),
    note: doc?.note ?? (splitCoursePrice(doc?.missing).note || base.note),
    cardDescription: doc?.cardDescription ?? base.cardDescription,
    cta: {
      label: text(doc?.ctaLabel, base.cta.label),
      href: text(doc?.ctaHref, base.cta.href),
    },
    topic: text(doc?.topic, base.topic),
    image: imageOf(doc?.image),
    extraSections: extras(doc?.extraSections),
  };
}

const courseQuery = `*[_type == "course" && slug.current == $slug][0]{
  title, metaDescription, eyebrow, heading, lede, imageLabel, topic, missing, price, paymentInfo, note, cardDescription, ctaLabel, ctaHref,
  image{${imageProjection}},
  sections[]{ heading, paragraphs },
  points,
  extraSections[]{ heading, text, image{${imageProjection}} }
}`;

export const loadCourse = cache(async (slug: string) => {
  if (!isPublicHref(`/tjanster/utbildning/${slug}`)) return null;
  const fallback = courseFallbacks[slug];
  if (!(await cmsReady())) {
    return fallback ? mapCourse(slug, null, fallback) : null;
  }
  const doc = await sanityFetch<Parameters<typeof mapCourse>[1]>(courseQuery, { slug });
  return mapCourse(slug, doc, fallback);
});

export const loadEducation = cache(async () => {
  const fallbackCourses = educationHub.courses;
  if (!(await cmsReady())) {
    return { page: educationHub, courses: fallbackCourses, extraSections: [] as ExtraSection[] };
  }
  const [page, courses] = await Promise.all([
    sanityFetch<{
      eyebrow?: string;
      title?: string;
      lede?: string;
      metaDescription?: string;
      extraSections?: ExtraSection[];
    } | null>(`*[_id == "educationPage"][0]{ eyebrow, title, lede, metaDescription, extraSections[]{ heading, text, image{${imageProjection}} } }`),
    sanityFetch<{ title: string; slug: string; cardDescription?: string; order?: number }[] | null>(
      `*[_type == "course"] | order(order asc){ title, "slug": slug.current, cardDescription, order }`,
    ),
  ]);
  const mapped =
    courses?.filter((course) => course.slug && isPublicHref(`/tjanster/utbildning/${course.slug}`)).map((course, index) => ({
      n: String(index + 1).padStart(2, "0"),
      title: course.title,
      note: course.cardDescription ?? fallbackCourses.find((item) => item.href.endsWith(`/${course.slug}`))?.note ?? "",
      href: `/tjanster/utbildning/${course.slug}`,
    })) ?? fallbackCourses;
  return {
    page: {
      ...educationHub,
      metaDescription: text(page?.metaDescription, educationHub.metaDescription),
      eyebrow: text(page?.eyebrow, educationHub.eyebrow),
      title: richField(page?.title, educationHub.title),
      lede: text(page?.lede, educationHub.lede).split(/(?<=[.!?])\s+/).filter((line) => !/\bpraktik\b/i.test(line)).join(" "),
    },
    courses: mapped.length ? mapped : fallbackCourses,
    extraSections: extras(page?.extraSections),
  };
});

export const loadDistribution = cache(async () => {
  const base = { ...distributionPage, image: null as CmsImage | null, extraSections: [] as ExtraSection[] };
  if (!(await cmsReady())) return base;
  const doc = await sanityFetch<{
    eyebrow?: string;
    title?: string;
    lede?: string;
    imageLabel?: string;
    metaDescription?: string;
    image?: CmsImage;
    blocks?: { id: string; title: string; paragraphs: string[] }[];
    extraSections?: ExtraSection[];
  } | null>(`*[_id == "distributionPage"][0]{
    eyebrow, title, lede, imageLabel, metaDescription, image{${imageProjection}},
    blocks[]{ id, title, paragraphs },
    extraSections[]{ heading, text, image{${imageProjection}} }
  }`);
  if (!doc) return base;
  return {
    ...base,
    metaDescription: text(doc.metaDescription, base.metaDescription),
    eyebrow: text(doc.eyebrow, base.eyebrow),
    title: richField(doc.title, base.title),
    lede: text(doc.lede, base.lede),
    imageLabel: text(doc.imageLabel, base.imageLabel),
    image: imageOf(doc.image),
    blocks: doc.blocks?.length ? doc.blocks : base.blocks,
    extraSections: extras(doc.extraSections),
  };
});

export const loadCommunity = cache(async () => {
  const base = { ...communityPage, image: null as CmsImage | null, extraSections: [] as ExtraSection[] };
  if (!(await cmsReady())) return base;
  const doc = await sanityFetch<{
    eyebrow?: string;
    title?: string;
    lede?: string;
    imageLabel?: string;
    metaDescription?: string;
    image?: CmsImage;
    paragraphs?: string[];
    points?: { title: string; body: string }[];
    extraSections?: ExtraSection[];
  } | null>(`*[_id == "communityPage"][0]{
    eyebrow, title, lede, imageLabel, metaDescription, paragraphs, points[]{ title, body },
    image{${imageProjection}}, extraSections[]{ heading, text, image{${imageProjection}} }
  }`);
  if (!doc) return base;
  return {
    ...base,
    metaDescription: text(doc.metaDescription, base.metaDescription),
    eyebrow: text(doc.eyebrow, base.eyebrow),
    title: richField(doc.title, base.title),
    lede: text(doc.lede, base.lede),
    imageLabel: text(doc.imageLabel, base.imageLabel),
    image: imageOf(doc.image),
    paragraphs: doc.paragraphs?.length ? doc.paragraphs : base.paragraphs,
    points: doc.points?.length ? doc.points : base.points,
    extraSections: extras(doc.extraSections),
  };
});

export const loadAbout = cache(async () => {
  const base = {
    ...aboutPage,
    portrait: null as CmsImage | null,
    portraitCutout: null as CmsImage | null,
    studioImage: null as CmsImage | null,
    extraSections: [] as ExtraSection[],
    timeline: aboutPage.timeline,
    principles: aboutPage.principles,
    timelineTitle: "Vägen hit",
  };
  if (!(await cmsReady())) return base;
  const [doc, timeline, principles] = await Promise.all([
    sanityFetch<{
      eyebrow?: string;
      title?: string;
      paragraphs?: string[];
      quote?: string;
      voice?: string[];
      imageLabel?: string;
      portrait?: CmsImage;
      portraitCutout?: CmsImage;
      timelineTitle?: string;
      principles?: { eyebrow?: string; title?: string };
      valuesLine?: string;
      studio?: {
        eyebrow?: string;
        title?: string;
        paragraphs?: string[];
        imageLabel?: string;
        image?: CmsImage;
      };
      metaDescription?: string;
      extraSections?: ExtraSection[];
    } | null>(`*[_id == "aboutPage"][0]{
      eyebrow, title, paragraphs, quote, voice, imageLabel, timelineTitle, valuesLine, metaDescription,
      portrait{${imageProjection}}, portraitCutout{${imageProjection}},
      principles{ eyebrow, title },
      studio{ eyebrow, title, paragraphs, imageLabel, image{${imageProjection}} },
      extraSections[]{ heading, text, image{${imageProjection}} }
    }`),
    sanityFetch<{ year: string; tag: string; title: string; body: string }[] | null>(
      `*[_type == "timelineEntry"] | order(order asc){ year, tag, title, body }`,
    ),
    sanityFetch<{ n: string; title: string; body: string }[] | null>(
      `*[_type == "principle"] | order(order asc){ "n": number, title, body }`,
    ),
  ]);
  if (!doc) return { ...base, timeline: timeline?.length ? timeline : base.timeline, principles: { ...base.principles, items: principles?.length ? principles : base.principles.items } };
  return {
    ...base,
    metaDescription: text(doc.metaDescription, base.metaDescription),
    eyebrow: text(doc.eyebrow, base.eyebrow),
    title: richField(doc.title, base.title),
    paragraphs: doc.paragraphs?.length ? doc.paragraphs : base.paragraphs,
    quote: text(doc.quote, base.quote),
    voice: doc.voice?.length ? doc.voice : base.voice,
    imageLabel: text(doc.imageLabel, base.imageLabel),
    portrait: imageOf(doc.portrait),
    portraitCutout: imageOf(doc.portraitCutout),
    timelineTitle: text(doc.timelineTitle, "Vägen hit"),
    principles: {
      eyebrow: text(doc.principles?.eyebrow, base.principles.eyebrow),
      title: richField(doc.principles?.title, base.principles.title),
      items: principles?.length ? principles : base.principles.items,
    },
    valuesLine: text(doc.valuesLine, base.valuesLine),
    studio: {
      eyebrow: text(doc.studio?.eyebrow, base.studio.eyebrow),
      title: text(doc.studio?.title, base.studio.title),
      paragraphs: doc.studio?.paragraphs?.length ? doc.studio.paragraphs : base.studio.paragraphs,
      imageLabel: text(doc.studio?.imageLabel, base.studio.imageLabel),
    },
    studioImage: imageOf(doc.studio?.image),
    timeline: timeline?.length ? timeline : base.timeline,
    extraSections: extras(doc.extraSections),
  };
});

async function loadIntro(
  id: string,
  fallback: { metaTitle: string; metaDescription: string; eyebrow: string; title: RichLine; lede: string },
) {
  if (!(await cmsReady())) return { ...fallback, extraSections: [] as ExtraSection[] };
  const doc = await sanityFetch<{
    eyebrow?: string;
    title?: string;
    lede?: string;
    metaDescription?: string;
    extraSections?: ExtraSection[];
  } | null>(`*[_id == "${id}"][0]{ eyebrow, title, lede, metaDescription, extraSections[]{ heading, text, image{${imageProjection}} } }`);
  if (!doc) return { ...fallback, extraSections: [] as ExtraSection[] };
  return {
    ...fallback,
    metaDescription: text(doc.metaDescription, fallback.metaDescription),
    eyebrow: text(doc.eyebrow, fallback.eyebrow),
    title: richField(doc.title, fallback.title),
    lede: text(doc.lede, fallback.lede),
    extraSections: extras(doc.extraSections),
  };
}

export const loadContact = cache(async () => {
  const [intro, doc] = await Promise.all([loadIntro("contactPage", contactPage), sanityFetch<{ studioCard?: string } | null>('*[_id == "contactPage"][0]{studioCard}')]);
  return { ...intro, studioCard: doc?.studioCard ?? "" };
});
export const loadBooking = cache(async () => loadIntro("bookingPage", bookingPage));
export const loadFaqPage = cache(async () => {
  const intro = await loadIntro("faqPage", faqPage);
  if (!(await cmsReady())) return { ...intro, items: faqPage.items };
  const items = await sanityFetch<{ q: string; a: string }[] | null>(
    `*[_type == "faqItem"] | order(order asc){ "q": question, "a": answer }`,
  );
  return { ...intro, items: items?.length ? items : faqPage.items };
});

export const loadPlanning = cache(async () => {
  const settings = await loadSite();
  const visibleTopic = (topic: { value: string }) => topic.value !== "praktik" && (settings.communityEnabled || topic.value !== "community") && (settings.distributionEnabled || topic.value !== "distribution");
  const base = { ...planningMeeting, formHeading: settings.bookingForm.heading, submitLabel: settings.bookingForm.submitLabel, note: settings.bookingForm.helpText, topics: planningTopics.filter(visibleTopic) };
  if (!(await cmsReady())) return base;
  const doc = await sanityFetch<{
    eyebrow?: string;
    title?: string;
    lede?: string;
    points?: string[];
    note?: string;
    topics?: { value: string; label: string }[];
  } | null>(`*[_id == "planningPage"][0]{ eyebrow, title, lede, points, note, topics[]{ value, label } }`);
  if (!doc) return base;
  const topics = doc.topics?.filter((topic) => topic.value && topic.label && visibleTopic(topic));
  return {
    eyebrow: text(doc.eyebrow, base.eyebrow),
    title: richField(doc.title, base.title),
    lede: text(doc.lede, base.lede),
    points: lines(doc.points, base.points),
    formHeading: base.formHeading,
    submitLabel: base.submitLabel,
    note: base.note,
    topics: topics?.length ? topics : base.topics,
  };
});

export function isPlanningTopic(value: string, topics: readonly { value: string }[]): value is PlanningTopic {
  return topics.some((topic) => topic.value === value);
}

export const loadSimpleService = cache(async (href: string) => {
  const settings = await loadSite();
  if (!isPublicHref(href, settings.communityEnabled, settings.distributionEnabled)) return null;
  if (!(await cmsReady())) return null;
  return sanityFetch<ServiceDoc | null>(
    `*[_type == "service" && href == $href && kind == "enkel"][0]{
      title, "slug": slug.current, href, description, lede, paragraphs, points, imageLabel, ctaLabel, ctaHref,
      image{${imageProjection}}, extraSections[]{ heading, text, image{${imageProjection}} }
    }`,
    { href },
  );
});

export async function loadExtraCourseSlugs() {
  if (!(await cmsReady())) return [];
  const courses = await sanityFetch<{ slug: string }[] | null>(`*[_type == "course"]{ "slug": slug.current }`);
  const known = new Set(Object.keys(courseFallbacks));
  return (courses ?? []).map((course) => course.slug).filter((slug) => slug && !known.has(slug) && isPublicHref(`/tjanster/utbildning/${slug}`));
}
