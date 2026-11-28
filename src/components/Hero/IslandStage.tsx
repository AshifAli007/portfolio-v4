"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/theme";
import type { IslandHandle } from "./island/scene";

/** Mounts the three.js floating-island scene client-side (three is only loaded here). */
export default function IslandStage() {
    const ref = useRef<HTMLDivElement>(null);
    const handle = useRef<IslandHandle | null>(null);
    const theme = useTheme();
    const themeRef = useRef(theme);
    themeRef.current = theme;

    useEffect(() => {
        let cancelled = false;
        const el = ref.current;
        if (!el) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        import("./island/scene")
            .then(({ createIsland }) => createIsland(el, themeRef.current, reduced))
            .then((h) => {
                if (cancelled) h.dispose();
                else {
                    handle.current = h;
                    h.setTheme(themeRef.current);
                }
            })
            .catch((err) => console.error("hero island failed", err));
        return () => {
            cancelled = true;
            handle.current?.dispose();
            handle.current = null;
        };
    }, []);

    useEffect(() => {
        handle.current?.setTheme(theme);
    }, [theme]);

    return <div ref={ref} className="absolute inset-0" />;
}
