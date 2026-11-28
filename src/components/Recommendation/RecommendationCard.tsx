/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

import type { Recommendation } from "./types";

const PROFILE_URL = "https://www.linkedin.com/in/mohammad-ashif-cv/";

const cardClassName =
  "flex w-full min-w-[280px] max-w-xl flex-shrink-0 flex-col gap-3 rounded-2xl border border-line bg-card p-5 shadow-lg backdrop-blur transition-colors hover:bg-card-hover light:hover:border-[color:var(--line-hover-40)]";

const truncate = (str: string, max = 270) => {
  if (!str) return "";
  if (str.length <= max) return str;
  return `${str.slice(0, max).trimEnd()}…`;
};

type RecommendationCardProps = {
  recommendation: Recommendation;
  onClick?: (target: string) => void;
};

const RecommendationCard = ({ recommendation, onClick }: RecommendationCardProps) => {
  const { authorName, authorTitle, avatarUrl, text, date } = recommendation;
  const truncatedText = truncate(text);
  const isTruncated = truncatedText.length < text.length;

  return (
    <article
      aria-label={`Recommendation from ${authorName}`}
      className={cardClassName}
    >
      <div className="flex items-center gap-3">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={`${authorName} avatar`}
            className="h-10 w-10 rounded-full object-cover ring-1 ring-line"
            loading="lazy"
          />
        ) : null}
        <div className="flex flex-col leading-tight">
          <span className="text-base font-semibold text-accent">{authorName}</span>
          {authorTitle ? (
            <span className="text-sm text-[color:var(--text-60)]">{authorTitle}</span>
          ) : null}
          {date ? <span className="text-xs text-[color:var(--text-40)]">{date}</span> : null}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-body">
        {truncatedText}
      </p>
      {isTruncated ? (
        <Link
          href={PROFILE_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-sm text-accent underline-offset-4 transition hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]"
          onClick={() => onClick?.(`recommendation_${authorName}`)}
        >
          Read more →
        </Link>
      ) : null}
    </article>
  );
};

export { cardClassName, truncate };
export default RecommendationCard;
