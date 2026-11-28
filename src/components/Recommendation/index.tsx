"use client";

import RecommendationCarousel from "./RecommendationCarousel";
import RecommendationCard from "./RecommendationCard";
import ToptalCard from "./ToptalCard";
import type { Recommendation } from "./types";
import recommendations from "@/data/recommendations";

const PROFILE_URL = "https://www.linkedin.com/in/mohammad-ashif-cv/";

const Recommendations = () => {
  const hasCarousel = recommendations.length > 2;
  const track = (target: string) =>
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "recommendation_click", target }),
      keepalive: true,
    }).catch(() => {});

  const renderContent = (items: Recommendation[]) => {
    if (hasCarousel) {
      return (
        <div className="space-y-6">
          <RecommendationCarousel recommendations={items} onClick={track} />
          <ToptalCard />
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:[&>:last-child:nth-child(odd)]:col-span-2">
        {items.map((recommendation) => (
          <RecommendationCard key={recommendation.id} recommendation={recommendation} onClick={track} />
        ))}
        <ToptalCard />
      </div>
    );
  };

  return (
    <section aria-label="Recommendations" className="max-w-6xl mx-auto px-4 md:px-6 py-8">
      <div className="rounded-3xl border border-line bg-[var(--panel-bg)] p-4 shadow-xl backdrop-blur md:p-4 light:shadow-none">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <h2 className="text-3xl font-semibold tracking-tight">Recommendations</h2>
            <p className="text-sm text-[color:var(--text-60)]">
              What teammates and collaborators say about me.
            </p>
          </div>
        </div>

        <div className="mt-8">{renderContent(recommendations)}</div>

        <div className="mt-10 flex justify-end">
          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line-stronger px-4 py-2 text-sm font-medium text-[color:var(--text-btn)] transition hover:border-[color:var(--line-max)] hover:bg-chrome-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]"
            onClick={() => track("view_all_linkedin")}
          >
            View all on LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
};

export default Recommendations;
