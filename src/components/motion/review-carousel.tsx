"use client";

import { useRef } from "react";

import type { PublicReview } from "@/content/reviews";

export function ReviewCarousel({ items }: { items: PublicReview[] }) {
  const scroller = useRef<HTMLUListElement>(null);

  function move(direction: -1 | 1) {
    const node = scroller.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>("li");
    const amount = (card?.offsetWidth ?? node.clientWidth) + 20;
    node.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  return (
    <div className="mt-10">
      <ul
        ref={scroller}
        className="review-scroller flex list-none gap-5 overflow-x-auto"
        aria-label="Omdömen"
      >
        {items.map((review) => (
          <li key={review.id} className="review-card w-[min(100%,20rem)] shrink-0 snap-center list-none sm:w-[22rem]">
            <article className="review-face relative h-full rounded-[var(--radius-card)] px-5 pb-5 pt-7">
              <p className="font-display text-5xl leading-none text-brand" aria-hidden>
                ”
              </p>
              {review.rating ? (
                <p className="absolute right-5 top-6 text-[0.8rem] tracking-[0.12em] text-brand" aria-label={`Betyg ${review.rating} av 5`}>
                  <span aria-hidden>{"★".repeat(review.rating)}<span className="text-border-strong">{"★".repeat(5 - review.rating)}</span></span>
                </p>
              ) : null}
              <p className="mt-3 text-[1.05rem] leading-relaxed text-ink">{review.quote}</p>
              <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                <span
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-canvas-deep font-sans text-lg font-semibold text-ink-muted"
                  aria-hidden
                >
                  {review.name.charAt(0).toLocaleUpperCase("sv")}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{review.name}</p>
                  {review.role || review.source ? (
                    <p className="text-meta">{[review.role, review.source ? `via ${review.source}` : ""].filter(Boolean).join(" · ")}</p>
                  ) : null}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {items.length > 1 ? <div className="mt-4 flex gap-2">
        <button type="button" className="review-nav" onClick={() => move(-1)} aria-label="Föregående omdöme">
          ←
        </button>
        <button type="button" className="review-nav" onClick={() => move(1)} aria-label="Nästa omdöme">
          →
        </button>
      </div> : null}
    </div>
  );
}
