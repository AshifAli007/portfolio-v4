import type { Metadata } from "next";
import Link from "next/link";
import { affirmationThemes } from "@/data/affirmations";

export const metadata: Metadata = {
  title: "Affirmations",
  description:
    "Morning affirmations by theme: motivation, stress, abundance, focus, and gratitude.",
};

export default function AffirmationsArticlePage() {
  return (
    <article className="mx-auto max-w-3xl px-6 pb-24 pt-2 md:px-8">
      <nav className="mb-10 text-sm">
        <Link
          href="/blog"
          className="math-link font-medium text-[color:var(--math-terracotta)] no-underline hover:underline"
        >
          ← Journal
        </Link>
      </nav>

      <header className="mb-10 border-b border-stone-200/90 pb-10">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-500">Mindset</p>
        <h1 className="mt-3 font-[family-name:var(--font-math-display)] text-3xl font-semibold tracking-tight text-stone-900 md:text-[2.25rem]">
          Affirmations
        </h1>
        <p className="mt-4 text-sm text-stone-500">November 1, 2026</p>
      </header>

      <section aria-labelledby="goals" className="mb-12">
        <h2
          id="goals"
          className="font-[family-name:var(--font-math-display)] text-2xl font-semibold text-stone-900 md:text-[1.75rem]"
        >
          Goals
        </h2>
        <blockquote lang="hi" className="mt-5 border-l-2 border-stone-300 pl-4">
          <p className="text-[1.05rem] leading-relaxed text-stone-800">
            कर्म करो, जय और पराजय का विचार छोड़कर अपने कर्तव्य पर ध्यान दो।
          </p>
          <p lang="en" className="mt-1 text-sm italic text-stone-500">
            Do your work. Let go of thoughts of victory and defeat, and focus on your duty.
          </p>
        </blockquote>
        <p className="mt-4 text-[1.05rem] leading-relaxed text-stone-800">
          The difference between success and failure is very small.
        </p>
        <ul className="mt-5 list-disc space-y-2 pl-6 text-[1.05rem] leading-relaxed text-stone-800 marker:text-stone-400">
          <li>Get a 150K job by January 2027</li>
        </ul>

        <p className="mt-8 text-[1.05rem] leading-relaxed text-stone-800">
          <strong className="font-semibold text-stone-900">Why:</strong> A home for my family, a
          new city, and the freedom to support the people I love.
        </p>
        <p className="mt-5 text-sm font-medium uppercase tracking-[0.2em] text-stone-500">
          After this job
        </p>
        <ol className="mt-3 list-decimal space-y-2 pl-6 text-[1.05rem] leading-relaxed text-stone-800 marker:text-stone-400">
          <li>Buy a house for my family</li>
          <li>Meet my girlfriend</li>
          <li>Live in a new city in the US</li>
          <li>Earn more money and improve my lifestyle</li>
          <li>Support my sister&apos;s education</li>
        </ol>
      </section>

      <p className="text-[1.05rem] leading-relaxed text-stone-700">
        Do the thing, and you shall have the power
      </p>
      <p className="mt-3 text-[1.05rem] leading-relaxed text-stone-600">
        (While these things are easy to do, they are also easy not to do, they seem insignificant,
        like they don&apos;t matter. But they do)
      </p>

      <nav aria-label="Themes" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {affirmationThemes.map((theme) => (
          <a key={theme.id} href={`#${theme.id}`} className="math-link font-medium">
            {theme.title.replace("Affirmations for ", "")}
          </a>
        ))}
      </nav>

      <div className="mt-12 flex flex-col gap-12">
        {affirmationThemes.map((theme) => (
          <section key={theme.id} id={theme.id} className="scroll-mt-8">
            <h2 className="font-[family-name:var(--font-math-display)] text-2xl font-semibold text-stone-900 md:text-[1.75rem]">
              {theme.title}
            </h2>
            <ol className="mt-5 list-decimal space-y-2 pl-6 text-[1.05rem] leading-relaxed text-stone-800 marker:text-stone-400">
              {theme.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </article>
  );
}
