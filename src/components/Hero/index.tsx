"use client";

import Audio from "@/components/Audio";
import ThemeToggle from "@/components/Theme/ThemeToggle";
import IslandStage from "./IslandStage";

/**
 * First screen of the home page. Replaces <Galaxy /> in the layout
 * (Galaxy code is kept in components/Galaxy, unused, in case we bring it back).
 * The stage div is where the new hero visual will mount.
 */
export default function Hero() {
    return (
        <div className="relative">
            <svg
                onClick={() => {
                    document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="absolute right-[2%] bottom-[5%] z-[100] h-[50px] w-[50px] cursor-pointer bg-transparent transition hover:scale-y-150"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 25 25"
                aria-label="Scroll to About"
                role="button"
            >
                <path
                    style={{ fill: "var(--icon-fg)" }}
                    d="m18.294 16.793-5.293 5.293V1h-1v21.086l-5.295-5.294-.707.707L12.501 24l6.5-6.5-.707-.707z"
                />
            </svg>

            <div className="fixed left-[3%] bottom-[4%] z-[110] flex items-center gap-2">
                <Audio audioSrc="bg.mp3" />
                <ThemeToggle />
            </div>

            <div
                id="hero-stage"
                className="relative h-[100svh] w-full overflow-hidden"
                style={{ background: "var(--background)" }}
            >
                <IslandStage />
            </div>
        </div>
    );
}
