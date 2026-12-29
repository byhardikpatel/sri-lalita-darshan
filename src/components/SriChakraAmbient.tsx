"use client";

import { useEffect, useState } from "react";

export interface SriChakraAmbientProps {
  mode?: "ambient" | "explorer";
  /** 1..9 highlighted Avarana in explorer mode */
  activeAvarana?: number;
  /** 0..9 rings illuminated inward (Bhupura 1 -> Bindu 9) for Progress visualization */
  illuminatedUpTo?: number;
  /** Overall SVG opacity (e.g. 0.085 on Home Hero, 0.14 in Dhyana/Focus, 1 in standalone/explorer) */
  opacity?: number;
  /** Play once-per-session <= 2.5s stroke-dashoffset draw-in (Avarana 1 -> 9), skippable on tap/scroll */
  drawOncePerSession?: boolean;
  /** Optional click callback for explorer rings */
  onSelectAvarana?: (avarana: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Mathematically verified 9-triangle Sri Vidya Navayoni coordinates
 * (derived from Gerard Huet / TeXample analytical closure, normalized to circumradius R = 88 centered at (200, 200)):
 * - 4 upward Shiva triangles (U1..U4) + 5 downward Shakti triangles (D1..D5)
 * - Bilateral symmetry error < 3e-14
 * - Innermost central triangle D5 points DOWNWARD per Sri Vidya tradition
 * - Central Bindu at exact centroid of D5: (200, 204.06)
 */
const SCALE = 0.88;
const CX = 200;
const CY = 200;
function sx(x: number) {
  return Number((CX + (x - 150) * SCALE).toFixed(2));
}
function sy(y: number) {
  return Number((CY + (y - 150) * SCALE).toFixed(2));
}

// Each entry: [id, xLeft, yBase, yApex, xRight, isUpward, avaranaGroup]
const RAW_TRIANGLES: [string, number, number, number, number, boolean, number][] = [
  ["D1", 53.65669559977147, 123.20508075688774, 250.0, 246.34330440022853, false, 4],
  ["U1", 52.984011026495736, 174.24660560764943, 50.0, 247.01598897350425, true, 4],
  ["D2", 80.98384838952128, 103.12199145016105, 220.03828947357886, 219.0161516104787, false, 5],
  ["U2", 78.26467997914015, 197.92315674002487, 78.10499177949904, 221.73532002085986, true, 5],
  ["D3", 90.4856922951427, 78.10499177949904, 160.66014976539617, 209.51430770485734, false, 6],
  ["U3", 98.71823312733801, 220.03828947357886, 123.20508075688774, 201.281766872662, true, 6],
  ["D4", 116.35142605010424, 134.30757626706648, 197.92315674002487, 183.64857394989576, false, 7],
  ["U4", 114.9488500600036, 160.66014976539617, 103.12199145016105, 185.0511499399964, true, 7],
  ["D5", 124.61190803072795, 144.79777263138968, 174.24660560764943, 175.38809196927207, false, 8],
];

const VERIFIED_TRIANGLES = RAW_TRIANGLES.map(([id, xl, yb, ya, xr, isUp, avarana]) => ({
  id,
  isUp,
  avarana,
  points: `${CX},${sy(ya)} ${sx(xl)},${sy(yb)} ${sx(xr)},${sy(yb)}`,
}));

// Exact centroid of innermost downward triangle D5
const BINDU_X = CX;
const BINDU_Y = Number(((sy(144.79777263138968) * 2 + sy(174.24660560764943)) / 3).toFixed(2));

/** Build a closed Bhupura path (square of half-size `h` with 4 cardinal T-shaped gates) */
function buildBhupuraPath(h: number, gateHalfW: number, neckOut: number, capHalfW: number, capOut: number): string {
  const x0 = CX - h;
  const x1 = CX + h;
  const y0 = CY - h;
  const y1 = CY + h;
  const nY0 = y0 - neckOut;
  const cY0 = nY0 - capOut;
  const nY1 = y1 + neckOut;
  const cY1 = nY1 + capOut;
  const nX0 = x0 - neckOut;
  const cX0 = nX0 - capOut;
  const nX1 = x1 + neckOut;
  const cX1 = nX1 + capOut;

  return [
    // Start top-left corner -> North T-gate
    `M ${x0} ${y0}`,
    `H ${CX - gateHalfW}`,
    `V ${nY0} H ${CX - capHalfW} V ${cY0} H ${CX + capHalfW} V ${nY0} H ${CX + gateHalfW}`,
    `V ${y0} H ${x1}`,
    // East T-gate
    `V ${CY - gateHalfW}`,
    `H ${nX1} V ${CY - capHalfW} H ${cX1} V ${CY + capHalfW} H ${nX1} V ${CY + gateHalfW}`,
    `H ${x1} V ${y1}`,
    // South T-gate
    `H ${CX + gateHalfW}`,
    `V ${nY1} H ${CX + capHalfW} V ${cY1} H ${CX - capHalfW} V ${nY1} H ${CX - gateHalfW}`,
    `V ${y1} H ${x0}`,
    // West T-gate
    `V ${CY + gateHalfW}`,
    `H ${nX0} V ${CY + capHalfW} H ${cX0} V ${CY - capHalfW} H ${nX0} V ${CY - gateHalfW}`,
    `H ${x0} Z`,
  ].join(" ");
}

/** Build symmetric pointed lotus petal paths around (CX, CY) */
function buildLotusPetals(count: number, rInner: number, rOuter: number): string[] {
  const paths: string[] = [];
  const step = (Math.PI * 2) / count;
  for (let i = 0; i < count; i++) {
    const aMid = -Math.PI / 2 + i * step;
    const a1 = aMid - step * 0.48;
    const a2 = aMid + step * 0.48;
    const aC1 = aMid - step * 0.24;
    const aC2 = aMid + step * 0.24;
    const rCtrl = rInner + (rOuter - rInner) * 0.72;

    const x1 = (CX + rInner * Math.cos(a1)).toFixed(2);
    const y1 = (CY + rInner * Math.sin(a1)).toFixed(2);
    const x2 = (CX + rInner * Math.cos(a2)).toFixed(2);
    const y2 = (CY + rInner * Math.sin(a2)).toFixed(2);
    const xm = (CX + rOuter * Math.cos(aMid)).toFixed(2);
    const ym = (CY + rOuter * Math.sin(aMid)).toFixed(2);
    const c1x = (CX + rCtrl * Math.cos(aC1)).toFixed(2);
    const c1y = (CY + rCtrl * Math.sin(aC1)).toFixed(2);
    const c2x = (CX + rCtrl * Math.cos(aC2)).toFixed(2);
    const c2y = (CY + rCtrl * Math.sin(aC2)).toFixed(2);

    paths.push(`M ${x1} ${y1} Q ${c1x} ${c1y} ${xm} ${ym} Q ${c2x} ${c2y} ${x2} ${y2}`);
  }
  return paths;
}

const BHUPURA_OUTER = buildBhupuraPath(168, 24, 10, 38, 12);
const BHUPURA_MID = buildBhupuraPath(160, 20, 10, 33, 10);
const BHUPURA_INNER = buildBhupuraPath(152, 16, 10, 28, 8);
const PETALS_16 = buildLotusPetals(16, 114, 138);
const PETALS_8 = buildLotusPetals(8, 90, 112);

export function SriChakraAmbient({
  mode = "ambient",
  activeAvarana,
  illuminatedUpTo,
  opacity = 1,
  drawOncePerSession = false,
  onSelectAvarana,
  className = "",
  style,
}: SriChakraAmbientProps) {
  const [shouldDraw, setShouldDraw] = useState(false);
  const [drawSkipped, setDrawSkipped] = useState(false);

  useEffect(() => {
    if (!drawOncePerSession || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (window.sessionStorage.getItem("sld_srichakra_drawn") === "1") return;
      window.sessionStorage.setItem("sld_srichakra_drawn", "1");
    } catch {
      // ignore storage restrictions
    }
    setShouldDraw(true);

    const skip = () => setDrawSkipped(true);
    window.addEventListener("pointerdown", skip, { once: true, passive: true });
    window.addEventListener("scroll", skip, { once: true, passive: true });
    const doneTimer = window.setTimeout(() => setDrawSkipped(true), 2450);

    return () => {
      window.clearTimeout(doneTimer);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("scroll", skip);
    };
  }, [drawOncePerSession]);

  const isAmbient = mode === "ambient";
  const isRingActive = (avarana: number) => {
    if (typeof illuminatedUpTo === "number") return avarana <= illuminatedUpTo;
    if (activeAvarana) return activeAvarana === avarana;
    return true;
  };
  const layerOpacity = (avarana: number) => {
    if (isAmbient) return 1;
    if (typeof illuminatedUpTo === "number") return avarana <= illuminatedUpTo ? 1 : 0.26;
    if (!activeAvarana) return 1;
    return activeAvarana === avarana ? 1 : 0.28;
  };
  const layerStroke = (avarana: number, baseColor: string) => {
    if (!isAmbient && isRingActive(avarana) && (activeAvarana || typeof illuminatedUpTo === "number")) {
      return "var(--gold-bright, #F7D788)";
    }
    return baseColor;
  };
  const ringKeyHandler = (avarana: number) =>
    onSelectAvarana
      ? (e: React.KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectAvarana(avarana);
          }
        }
      : undefined;

  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={isAmbient ? "true" : undefined}
      role={isAmbient ? undefined : "img"}
      aria-label={isAmbient ? undefined : "Sri Chakra Navavarana Yantra"}
      className={`${shouldDraw ? "sri-chakra-draw" : ""} ${drawSkipped ? "is-draw-skipped" : ""} ${className}`}
      style={{
        opacity,
        pointerEvents: isAmbient ? "none" : "auto",
        ...style,
      }}
    >
      <defs>
        <radialGradient id="sriBinduAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F7D788" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#E6B85C" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#E6B85C" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* AVARANA 1: Bhupura (3-line square with 4 cardinal T-shaped gates) */}
      <g
        data-avarana="1"
        role={onSelectAvarana ? "button" : undefined}
        tabIndex={onSelectAvarana ? 0 : undefined}
        aria-label={onSelectAvarana ? "Avarana 1: Trailokyamohana Bhupura" : undefined}
        style={{
          opacity: layerOpacity(1),
          transition: "opacity 0.35s ease",
          cursor: onSelectAvarana ? "pointer" : undefined,
        }}
        onClick={onSelectAvarana ? () => onSelectAvarana(1) : undefined}
        onKeyDown={ringKeyHandler(1)}
      >
        {[BHUPURA_OUTER, BHUPURA_MID, BHUPURA_INNER].map((d, idx) => (
          <path
            key={idx}
            d={d}
            className="sri-draw-layer"
            stroke={layerStroke(1, "var(--gold, #E6B85C)")}
            strokeWidth={idx === 0 ? 1.5 : 1.05}
            strokeLinejoin="miter"
            style={{ "--sri-len": 1650, "--sri-delay": `${idx * 90}ms` } as React.CSSProperties}
          />
        ))}
      </g>

      {/* Three Concentric Mekhala Rings */}
      <g style={{ opacity: isAmbient ? 0.85 : activeAvarana === 1 || activeAvarana === 2 ? 0.9 : 0.32 }}>
        <circle
          cx={CX}
          cy={CY}
          r={146}
          className="sri-draw-layer"
          stroke="var(--gold, #E6B85C)"
          strokeWidth={1.1}
          style={{ "--sri-len": 920, "--sri-delay": "220ms" } as React.CSSProperties}
        />
        <circle
          cx={CX}
          cy={CY}
          r={142}
          className="sri-draw-layer"
          stroke="var(--gold, #E6B85C)"
          strokeWidth={0.85}
          style={{ "--sri-len": 900, "--sri-delay": "260ms" } as React.CSSProperties}
        />
        <circle
          cx={CX}
          cy={CY}
          r={138}
          className="sri-draw-layer"
          stroke="var(--gold, #E6B85C)"
          strokeWidth={1.0}
          style={{ "--sri-len": 870, "--sri-delay": "300ms" } as React.CSSProperties}
        />
      </g>

      {/* AVARANA 2: Shodashadala (16-Petal Lotus) */}
      <g
        data-avarana="2"
        className={isAmbient ? "sri-chakra-lotus-outer" : undefined}
        style={{
          opacity: layerOpacity(2),
          transition: "opacity 0.35s ease",
          cursor: onSelectAvarana ? "pointer" : undefined,
        }}
        onClick={onSelectAvarana ? () => onSelectAvarana(2) : undefined}
      >
        <circle cx={CX} cy={CY} r={114} stroke={layerStroke(2, "var(--gold, #E6B85C)")} strokeWidth={1.05} />
        {PETALS_16.map((d, i) => (
          <path
            key={i}
            d={d}
            className="sri-draw-layer"
            stroke={layerStroke(2, "var(--gold, #E6B85C)")}
            strokeWidth={1.15}
            strokeLinecap="round"
            style={{ "--sri-len": 85, "--sri-delay": `${380 + i * 22}ms` } as React.CSSProperties}
          />
        ))}
      </g>

      {/* AVARANA 3: Ashtadala (8-Petal Lotus) */}
      <g
        data-avarana="3"
        className={isAmbient ? "sri-chakra-lotus-inner" : undefined}
        style={{
          opacity: layerOpacity(3),
          transition: "opacity 0.35s ease",
          cursor: onSelectAvarana ? "pointer" : undefined,
        }}
        onClick={onSelectAvarana ? () => onSelectAvarana(3) : undefined}
      >
        <circle cx={CX} cy={CY} r={90} stroke={layerStroke(3, "var(--gold, #E6B85C)")} strokeWidth={1.15} />
        {PETALS_8.map((d, i) => (
          <path
            key={i}
            d={d}
            className="sri-draw-layer"
            stroke={layerStroke(3, "var(--gold, #E6B85C)")}
            strokeWidth={1.25}
            strokeLinecap="round"
            style={{ "--sri-len": 110, "--sri-delay": `${720 + i * 38}ms` } as React.CSSProperties}
          />
        ))}
      </g>

      {/* AVARANAS 4–8: Mathematically Verified 9 Interlocking Triangles (4 Upward Shiva + 5 Downward Shakti) */}
      <g data-navayoni="true">
        <circle cx={CX} cy={CY} r={88} stroke="var(--gold, #E6B85C)" strokeWidth={0.95} opacity={0.78} />
        {VERIFIED_TRIANGLES.map((tri, idx) => {
          const baseStroke = tri.isUp ? "var(--gold, #E6B85C)" : "var(--crimson, #C42B3E)";
          const isInnermost = tri.id === "D5";
          return (
            <polygon
              key={tri.id}
              data-tri={tri.id}
              data-avarana={tri.avarana}
              points={tri.points}
              className="sri-draw-layer"
              stroke={layerStroke(tri.avarana, isInnermost ? "var(--gold-bright, #F7D788)" : baseStroke)}
              strokeWidth={isInnermost ? 1.55 : 1.2}
              strokeLinejoin="miter"
              style={{
                opacity: layerOpacity(tri.avarana),
                transition: "opacity 0.35s ease",
                cursor: onSelectAvarana ? "pointer" : undefined,
                "--sri-len": 620,
                "--sri-delay": `${1020 + idx * 120}ms`,
              } as React.CSSProperties}
              onClick={onSelectAvarana ? () => onSelectAvarana(tri.avarana) : undefined}
            />
          );
        })}
      </g>

      {/* AVARANA 9: Central Bindu (Sarvanandamaya) inside Downward Trikona D5 */}
      <g
        data-avarana="9"
        style={{
          opacity: layerOpacity(9),
          transition: "opacity 0.35s ease",
          cursor: onSelectAvarana ? "pointer" : undefined,
        }}
        onClick={onSelectAvarana ? () => onSelectAvarana(9) : undefined}
      >
        <circle
          cx={BINDU_X}
          cy={BINDU_Y}
          r={13}
          fill="url(#sriBinduAura)"
          className={isAmbient ? "sri-chakra-bindu-halo" : undefined}
        />
        <circle
          cx={BINDU_X}
          cy={BINDU_Y}
          r={3.2}
          fill="var(--gold-bright, #F7D788)"
          stroke="var(--crimson, #C42B3E)"
          strokeWidth={0.9}
        />
      </g>
    </svg>
  );
}
