"use client";

import { Map, Marker, Overlay, GeoJsonLoader } from "pigeon-maps";
import { useMemo, useState } from "react";
import type { Feature } from "geojson";
import { cartoTiles } from "@/lib/cartoTiles";
import { useTheme } from "@/lib/theme";

type Props = { height?: number; className?: string };

export default function FooterMapLite({ height = 260, className = "" }: Props) {
  const FIXED_CENTER: [number, number] = [47.6062, -122.3321]; // [lat, lng]
  const [center] = useState<[number, number]>(FIXED_CENTER);
  const theme = useTheme();
  const isLight = theme === "light";
  const provider = useMemo(() => cartoTiles(isLight ? "light_all" : "dark_all"), [isLight]);

  return (
    <div
      className={`w-full overflow-hidden relative light:ring-1 light:ring-[color:var(--line)] ${className}`}
      style={{
        height,
        borderRadius: 12,
      }}
    >
      <Map
        center={center}
        zoom={6}
        provider={provider}
        animate
        // metaWheelZoom={true}
        defaultWidth={600}
        dprs={[1, 2]}
        defaultCenter={center}
        
      >
        <GeoJsonLoader
        link={"geojson-wa.json"}
        // Key unchanged on purpose: remounting would refetch and drop the polygon.
        styleCallback={(_feature: Feature, hover: boolean) =>
          isLight
            ? hover
              ? { fill: "rgba(10,112,104,0.40)", strokeWidth: "2", stroke: "#ffffff" }
              : { fill: "rgba(10,112,104,0.18)", strokeWidth: "1", stroke: "rgba(10,112,104,0.45)" }
            : hover
              ? { fill: 'rgba(0, 160, 175, 0.73)', strokeWidth: '2', stroke: '#ffffffcb' }
              : { fill: 'rgba(137, 211, 206, 0.5)', strokeWidth: '1', stroke: '#0998c353' }
        }
      />
        <Marker width={36} anchor={center} />
        <Overlay anchor={center} offset={[20, -3]}>
          <div className="px-2 py-1 rounded bg-[var(--map-label-bg)] text-[color:var(--map-label-fg)] text-xs font-medium shadow light:ring-1 light:ring-[color:var(--line)]">
            Seattle, WA
          </div>
        </Overlay>
      </Map>
    </div>
  );
}