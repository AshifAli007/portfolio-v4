// src/components/Projects/index.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiGithub } from "react-icons/fi";
import { projectsData, type Project } from "@/data/projectsData";

/* -------------------------------- types -------------------------------- */

type SectionTheme = {
  primary: string;
  secondary: string;
  tertiary: string;
  tertiary80: string;
  primary30: string;
};

type ProjectsProps = {
  id?: string;
  data?: Project[];
  colors: SectionTheme;
  title?: string;
};

/* ------------------------------ bento layout ----------------------------- */
/*
 * On xl screens the grid is 6 columns with fixed 110px rows, and every tile has
 * an explicit size. Cards fill their tile exactly: the image stretches to take
 * up whatever height the text doesn't, so there is never empty space at the
 * bottom of a card. Below xl, cards stack naturally with a 16:10 image.
 *
 * Tile blocks (each block fills a full 6-column rectangle):
 *   hero(4x6) + side(2x3) + side(2x3)
 *   feature(3x4) + wide(3x2) + wide(3x2)
 *   tall(2x4) x3
 *   wide + feature + wide
 *   wide + wide
 */

type Tile = "hero" | "side" | "feature" | "wide" | "tall";

const TILE_CLASS: Record<Tile, string> = {
  hero: "sm:col-span-2 xl:col-span-4 xl:row-span-6",
  side: "xl:col-span-2 xl:row-span-3",
  feature: "xl:col-span-3 xl:row-span-4",
  wide: "sm:col-span-2 xl:col-span-3 xl:row-span-2",
  tall: "xl:col-span-2 xl:row-span-4",
};

// project id -> tile, in display order
const LAYOUT: [number, Tile][] = [
  [14, "hero"], // Malibu Point
  [12, "side"], // Robotic Acklay
  [11, "side"], // Desert Leviathan
  [13, "feature"], // Runners 101
  [1, "wide"], // SynMob
  [4, "wide"], // Galaxy
  [2, "tall"], // Octopusplus
  [3, "tall"], // Ingredia
  [7, "tall"], // Portfolio v1
  [5, "wide"], // Kepler
  [8, "feature"], // Techmarathon
  [6, "wide"], // NetPrizm
  [9, "wide"], // Hack FSU
  [10, "wide"], // Particles
];

/* ------------------------------ main export ----------------------------- */

export default function Projects({
  id = "projects",
  data = projectsData,
  colors,
  title = "AI Lab & Projects",
}: ProjectsProps) {
  const logProjectClick = (projectName: string, url?: string) => {
    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "project_click",
        target: projectName,
        meta: url ? { url } : undefined,
      }),
      keepalive: true,
    }).catch(() => {});
  };

  // Only one live (iframe) preview runs at a time: each is a full WebGL scene.
  const [liveId, setLiveId] = useState<number | null>(null);

  // Order by LAYOUT; projects not listed there go last as "tall" tiles.
  const byId = new Map(data.map((p) => [p.id, p]));
  const ordered: [Project, Tile][] = [
    ...LAYOUT.filter(([pid]) => byId.has(pid)).map(([pid, t]) => [byId.get(pid)!, t] as [Project, Tile]),
    ...data.filter((p) => !LAYOUT.some(([pid]) => pid === p.id)).map((p) => [p, "tall"] as [Project, Tile]),
  ];

  return (
    <section
      id={id}
      className="px-4 py-8 md:px-8"
      style={{ ["--section-bg" as string]: colors.secondary }}
    >
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-6">
          <h1
            className="text-[1.35rem] md:text-[1.6rem] font-semibold tracking-tight"
            style={{ color: colors.primary }}
          >
            {title}
          </h1>
        </header>

        <div className="grid grid-flow-dense grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-6 xl:auto-rows-[110px]">
          {ordered.map(([project, tile]) => (
            <div key={project.id} className={TILE_CLASS[tile]}>
              <ProjectCard
                project={project}
                tile={tile}
                colors={colors}
                isLive={liveId === project.id}
                onRunLive={() => {
                  setLiveId(project.id);
                  logProjectClick(project.projectName, project.live);
                }}
                onStopLive={() => setLiveId((cur) => (cur === project.id ? null : cur))}
                onClick={(url) => logProjectClick(project.projectName, url)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- card --------------------------------- */

function ProjectCard({
  project,
  tile,
  colors,
  isLive,
  onRunLive,
  onStopLive,
  onClick,
}: {
  project: Project;
  tile: Tile;
  colors: SectionTheme;
  isLive: boolean;
  onRunLive: () => void;
  onStopLive: () => void;
  onClick: (url?: string) => void;
}) {
  const { projectName, projectDesc, tags, code, demo, image, live, imagePos } = project;
  const titleHref = demo || code;
  const horizontal = tile === "wide";
  const isHero = tile === "hero";

  // How much text each tile size can hold on xl (fixed-height tiles).
  const descClamp = isHero ? "" : tile === "side" || horizontal ? "xl:line-clamp-3" : "xl:line-clamp-4";
  const tagsClamp = "xl:max-h-[54px]"; // up to two rows of tags

  const heading = (
    <h3
      className={[
        "font-semibold leading-6 tracking-tight text-[color:var(--title)] group-hover:text-[color:var(--title-hover)] transition-colors duration-200",
        isHero ? "text-[1.05rem] md:text-[1.2rem]" : "text-[0.9rem] md:text-[0.98rem]",
      ].join(" ")}
    >
      {titleHref ? (
        <Link
          href={titleHref}
          target="_blank"
          rel="noreferrer noopener"
          className="allow-system-cursor inline-flex items-center gap-1.5"
          onClick={() => onClick(titleHref)}
        >
          <span className="truncate">{projectName}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="inline-block h-4 w-4 shrink-0 ml-1 translate-y-px transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1 motion-reduce:transition-none"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z"
              clipRule="evenodd"
            />
          </svg>
        </Link>
      ) : (
        <span className="truncate">{projectName}</span>
      )}
    </h3>
  );

  const description = (
    <p
      className={`text-[0.78rem] leading-6 ${descClamp} ${isHero ? "md:text-[0.85rem]" : ""}`}
      style={{ color: colors.tertiary80 }}
    >
      {projectDesc}
    </p>
  );

  const footer = (
    <div className="flex items-end justify-between gap-3">
      <div className="shrink-0">
        {code && (
          <Link
            href={code}
            target="_blank"
            rel="noreferrer noopener"
            className="allow-system-cursor inline-flex h-8 w-8 items-center justify-center rounded-full ring-1 ring-line hover:ring-line-stronger transition-colors"
            aria-label="View code on GitHub"
            title="GitHub"
            style={{ color: colors.tertiary }}
            onClick={() => onClick(code)}
          >
            <FiGithub className="text-[1.05rem]" />
          </Link>
        )}
      </div>
      {!!tags?.length && (
        <ul className={`flex flex-wrap justify-end gap-1.5 overflow-hidden p-[3px] -m-[3px] ${tagsClamp}`}>
          {tags.map((t) => (
            <li
              key={t}
              className="rounded-full px-2 py-[3px] text-[10px] ring-1 ring-[color:var(--tag-ring)]"
              style={{
                color: "var(--tag-text)",
                background: "var(--tag-bg)",
              }}
            >
              {t}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const media = (
    <ProjectMedia
      name={projectName}
      image={image}
      imagePos={imagePos}
      live={live}
      active={isLive}
      onRun={onRunLive}
      onStop={onStopLive}
      accent={colors.primary}
      className={
        horizontal
          ? "aspect-[16/10] xl:aspect-auto xl:h-full"
          : "aspect-[16/10] xl:aspect-auto xl:min-h-0 xl:flex-1"
      }
    />
  );

  return (
    <article
      className="group relative flex h-full w-full flex-col overflow-hidden rounded-xl p-4 ring-1 ring-line-subtle transition-transform duration-300 hover:-translate-y-[1px] md:p-4.5"
      style={
        {
          background: "var(--project-bg)",
          boxShadow: "var(--shadow-card)",
          ["--title"]: "var(--text-strong)",
          ["--title-hover"]: colors.primary,
        } as React.CSSProperties
      }
    >
      {/* soft wash */}
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(900px circle at 20% -10%, var(--wash-a), transparent 60%), radial-gradient(800px circle at 120% 120%, var(--wash-b), transparent 60%)",
        }}
      />

      {horizontal ? (
        // Wide tile: image left, text right on xl; stacked below xl.
        <div className="relative z-[1] flex h-full min-h-0 flex-col gap-3 xl:flex-row xl:gap-4">
          <div className="xl:basis-[45%] xl:shrink-0 xl:h-full">{media}</div>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
            {heading}
            {description}
            <div className="mt-auto pt-1">{footer}</div>
          </div>
        </div>
      ) : (
        // Vertical tile: title, image (fills spare height), text, footer.
        <div className="relative z-[1] flex h-full min-h-0 flex-col gap-3">
          {heading}
          {media}
          {description}
          <div className="mt-auto">{footer}</div>
        </div>
      )}

      {/* hover ring */}
      <div
        className="pointer-events-none absolute inset-0 rounded-xl ring-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ boxShadow: "0 0 0 1px var(--card-ring-hover) inset" }}
      />
    </article>
  );
}

/* ------------------------ media: poster or live iframe ------------------------ */

function ProjectMedia({
  name,
  image,
  imagePos,
  live,
  active,
  onRun,
  onStop,
  className,
  accent,
}: {
  name: string;
  image: string;
  imagePos?: string;
  live?: string;
  active: boolean;
  onRun?: () => void;
  onStop?: () => void;
  className: string;
  accent: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  // Unload the live scene once it scrolls out of view, to free the GPU.
  useEffect(() => {
    if (!active || !boxRef.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) onStop?.();
      },
      { threshold: 0 }
    );
    io.observe(boxRef.current);
    return () => io.disconnect();
  }, [active, onStop]);

  return (
    <div
      ref={boxRef}
      className={`relative w-full overflow-hidden rounded-lg bg-[var(--media-bg)] ring-1 ring-line ${className}`}
    >
      {active && live ? (
        <>
          <iframe
            src={live}
            title={`${name} (live)`}
            className="absolute inset-0 h-full w-full border-0"
            allow="autoplay; fullscreen; xr-spatial-tracking; gamepad"
            allowFullScreen
          />
          <div className="absolute right-2 top-2 z-[2] flex gap-1.5">
            <a
              href={live}
              target="_blank"
              rel="noreferrer noopener"
              className="allow-system-cursor rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-medium text-white ring-1 ring-white/20 hover:bg-black/90"
            >
              Open full ↗
            </a>
            <button
              type="button"
              onClick={onStop}
              className="allow-system-cursor rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-medium text-white ring-1 ring-white/20 hover:bg-black/90"
              aria-label={`Stop live preview of ${name}`}
            >
              ✕ Stop
            </button>
          </div>
        </>
      ) : (
        <>
          {image && !imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={name}
              className="absolute inset-0 h-full w-full object-cover"
              style={imagePos ? { objectPosition: imagePos } : undefined}
              loading="lazy"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: "var(--media-fallback)",
              }}
            />
          )}
          {live && (
            <button
              type="button"
              onClick={onRun}
              className="allow-system-cursor absolute inset-0 z-[2] flex items-end justify-start p-3 bg-black/0 transition-colors hover:bg-black/25"
              aria-label={`Run ${name} live`}
            >
              <span
                className="rounded-full bg-black/70 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-white ring-1 backdrop-blur-sm"
                style={{ borderColor: accent, boxShadow: "0 0 0 1px rgba(137,211,206,0.40)" }}
              >
                ▶ Run live
              </span>
            </button>
          )}
        </>
      )}
    </div>
  );
}
