// components/About.tsx
"use client";

import React from "react";

type ThemeColors = {
    primary: string;
    secondary: string;
    tertiary80: string;
};

type AboutProps = {
    id?: string;
    imgSrc?: string;
    colors?: ThemeColors;
};

export default function About({
    id = "about",
    imgSrc = "/about2.png",
    colors = {
        primary: "var(--accent)",
        secondary: "var(--on-accent)",
        tertiary80: "var(--text-80)",
    },
}: AboutProps) {
    return (
        <section
            id={id}
            className="min-h-screen"
            style={{ ['--section-bg' as string]: colors.secondary }}
        >
            <div className="mx-auto w-full max-w-6xl px-4 md:px-6 flex flex-col-reverse lg:flex-row items-center justify-between gap-8 pt-10 md:pt-16 lg:pt-20">
                {/* Text */}
                <div className="w-full lg:w-1/2">
                    <h2
                        className="self-start mb-[1.2rem]
                       text-[1rem] sm:text-[1.3rem] md:text-[1.4rem] lg:text-[1.6rem]
                       font-semibold tracking-tight"
                        style={{ color: colors.primary }}
                    >
                        About Me
                    </h2>

                    <div className="max-w-[65ch] space-y-4 text-muted font-medium font-about">
                        <p className="text-[0.85rem] leading-5 md:leading-6">
                            {"I'm"} Ashif, an <span className="text-link">AI Agent Engineer</span> based
                            in Seattle (open to relocation) with 4.5 years in software and an M.S. in
                            Computer Science from Florida State University. I build agents that work
                            in production: <span className="text-link">LLM orchestration, tool-calling,
                            guardrails and evals</span>, backed by full-stack TypeScript, Python and AWS.
                        </p>

                        <p className="text-[0.85rem] leading-5 md:leading-6">
                            At Liberate, I was technical owner for 7 P&amp;C insurance carriers, where I
                            designed and ran 10+ production{" "}
                            <span className="text-link">multi-agent voice AI</span> agents handling
                            1,100+ live calls a day, resolving 45–75% of calls with no human handoff.
                            I gated every release on LLM-driven simulation tests, scored every live
                            call for task success and hallucination, and built an agent-build
                            workflow that cut new-agent build time from 8–10 days to under 1 day.
                        </p>

                        <p className="text-[0.85rem] leading-5 md:leading-6">
                            Before that, I built serverless <span className="text-link">AWS</span>{" "}
                            integrations with Salesforce at BigCommerce, shipped microfrontend
                            components at Dell Technologies, and built telecom data applications at
                            Amantya Technologies. Each role sharpened a different edge:{" "}
                            <span className="text-link">distributed systems, performance and
                            scalable architecture</span>.
                        </p>

                        <p className="text-[0.85rem] leading-5 md:leading-6">
                            Outside work, I recharge with calisthenics
                            {" and jiu-jitsu, and I'm endlessly curious about space and physics."}
                        </p>
                    </div>
                </div>

                {/* Image */}
                <div className="pointer-events-none relative mt-6 lg:mt-0 lg:-left-[10%]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={imgSrc}
                        alt="Portrait for About section"
                        loading="lazy"
                        className="w-[100px] sm:w-[130px] md:w-[180px] lg:w-[200px] rounded-[12px] object-cover"
                        style={{ filter: "var(--portrait-shadow)" }}
                    />
                </div>
            </div>
        </section>
    );
}
