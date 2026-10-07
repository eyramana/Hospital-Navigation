import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, Locate, Maximize2 } from "lucide-react";
import { CANVAS, CORRIDOR, floorById } from "@/lib/hospital/floors";
import { RING, roomRects } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import type { SpaceDef, SpaceType } from "@/lib/hospital/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FILL: Partial<Record<SpaceType, string>> = {
  department: "var(--map-dept)",
  emergency: "var(--map-emergency)",
  icu: "var(--map-emergency)",
  ot: "var(--map-dept)",
  lift: "var(--map-vertical)",
  stairs: "var(--map-vertical)",
  ramp: "var(--map-vertical)",
  aed: "var(--map-emergency)",
  firstaid: "var(--map-emergency)",
  exit: "var(--map-emergency)",
  entrance: "var(--map-facility)",
  reception: "var(--map-facility)",
  pharmacy: "var(--map-facility)",
  lab: "var(--map-facility)",
  radiology: "var(--map-facility)",
  billing: "var(--map-facility)",
  cafeteria: "var(--map-facility)",
};

const MIN_ZOOM = 0.45;
const MAX_ZOOM = 5;

export function FloorMap({ className }: { className?: string }) {
  const {
    activeFloorId,
    route,
    simIndex,
    selectedSpaceId,
    selectSpace,
    closures,
    currentNodeId,
    navigating,
  } = useHospinav();
  const floor = floorById(activeFloorId);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const stateRef = useRef({ zoom, offset });
  stateRef.current = { zoom, offset };
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const fit = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const z = Math.min(r.width / CANVAS.w, r.height / CANVAS.h) * 0.96;
    setZoom(z);
    setOffset({ x: (r.width - CANVAS.w * z) / 2, y: (r.height - CANVAS.h * z) / 2 });
  }, []);

  useEffect(() => {
    fit();
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);

  const zoomAt = useCallback((px: number, py: number, factor: number) => {
    const { zoom: z, offset: o } = stateRef.current;
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z * factor));
    const k = next / z;
    setZoom(next);
    setOffset({ x: px - (px - o.x) * k, y: py - (py - o.y) * k });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const rect = el.getBoundingClientRect();
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, Math.exp(-dy * 0.0018));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const zoomButton = (factor: number) => {
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    zoomAt(r.width / 2, r.height / 2, factor);
  };

  const centerOn = useCallback((x: number, y: number) => {
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const z = Math.max(stateRef.current.zoom, 1.4);
    setZoom(z);
    setOffset({ x: r.width / 2 - x * z, y: r.height / 2 - y * z });
  }, []);

  const routeOnFloor = route
    ? route.nodes.filter((n) => n.floorId === activeFloorId)
    : [];
  const walker = route?.nodes[Math.min(simIndex, route.nodes.length - 1)];
  const start = route?.nodes[0];
  const end = route?.nodes[route.nodes.length - 1];

  useEffect(() => {
    if (walker && walker.floorId === activeFloorId && navigating) centerOn(walker.x, walker.y);
  }, [walker, activeFloorId, navigating, centerOn]);

  const spaceStatus = (s: SpaceDef) => closures[`n-${activeFloorId}-${s.id}`] ?? "open";

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative touch-none overflow-hidden rounded-2xl border bg-map-bg",
        className,
      )}
      onPointerDown={(e) => {
        dragRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
        (e.target as Element).setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = dragRef.current;
        if (!d) return;
        setOffset({ x: d.ox + (e.clientX - d.x), y: d.oy + (e.clientY - d.y) });
      }}
      onPointerUp={() => (dragRef.current = null)}
      onPointerLeave={() => (dragRef.current = null)}
    >
      <svg
        className="h-full w-full select-none"
        style={{ cursor: dragRef.current ? "grabbing" : "grab" }}
      >
        <defs>
          <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
            <path d="M25 0H0V25" fill="none" stroke="var(--map-grid)" strokeWidth="1" />
          </pattern>
        </defs>
        <g transform={`translate(${offset.x} ${offset.y}) scale(${zoom})`}>
          <rect x={0} y={0} width={CANVAS.w} height={CANVAS.h} fill="url(#grid)" />
          {/* building shell */}
          <rect
            x={RING.x1}
            y={RING.yTop}
            width={RING.x2 - RING.x1}
            height={RING.yBottom - RING.yTop}
            rx={16}
            fill="var(--map-corridor)"
            stroke="var(--map-wall)"
            strokeWidth={3}
          />
          {/* North Corridor (3.6m Wide) */}
          <rect
            x={CORRIDOR.x1}
            y={185}
            width={CORRIDOR.x2 - CORRIDOR.x1}
            height={75}
            rx={8}
            fill="var(--map-corridor)"
            stroke="var(--map-grid)"
          />
          <text
            x={CORRIDOR.x1 + 12}
            y={227}
            fontSize={11}
            fill="var(--muted-foreground)"
            letterSpacing={3}
          >
            NORTH CORRIDOR
          </text>

          {/* South Corridor (3.6m Wide) */}
          <rect
            x={CORRIDOR.x1}
            y={340}
            width={CORRIDOR.x2 - CORRIDOR.x1}
            height={75}
            rx={8}
            fill="var(--map-corridor)"
            stroke="var(--map-grid)"
          />
          <text
            x={CORRIDOR.x1 + 12}
            y={382}
            fontSize={11}
            fill="var(--muted-foreground)"
            letterSpacing={3}
          >
            SOUTH CORRIDOR
          </text>

          {/* Open Cross-Corridors between Central Core Blocks */}
          {[
            { x: 60, w: 50 },
            { x: 180, w: 70 },
            { x: 510, w: 70 },
            { x: 660, w: 80 },
            { x: 860, w: 80 },
          ].map((cross, i) => (
            <rect
              key={`cross-corridor-map-${i}`}
              x={cross.x}
              y={260}
              width={cross.w}
              height={80}
              fill="var(--map-corridor)"
              stroke="var(--map-grid)"
            />
          ))}

          {floor.spaces.map((s) => {
            const status = spaceStatus(s);
            const selected = selectedSpaceId === s.id;
            return (
              <g
                key={s.id}
                onClick={(e) => {
                  e.stopPropagation();
                  selectSpace(selected ? null : s.id);
                }}
                className="cursor-pointer"
              >
                <rect
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  rx={8}
                  fill={FILL[s.type] ?? "var(--map-space)"}
                  stroke={selected ? "var(--primary)" : "var(--map-wall)"}
                  strokeWidth={selected ? 3 : 1.5}
                  opacity={status === "open" ? 1 : 0.45}
                />
                <text
                  x={s.x + 8}
                  y={s.y + 16}
                  fontSize={11}
                  fontWeight={600}
                  fill="var(--foreground)"
                >
                  {s.name.length > Math.floor(s.w / 6.4)
                    ? `${s.name.slice(0, Math.floor(s.w / 6.4))}…`
                    : s.name}
                </text>
                {status !== "open" && (
                  <text x={s.x + 8} y={s.y + 30} fontSize={9} fill="var(--destructive)">
                    {status.toUpperCase()}
                  </text>
                )}
                {roomRects(s).map((r) => (
                  <g key={r.room.no}>
                    <rect
                      x={r.x}
                      y={r.y}
                      width={r.w}
                      height={r.h}
                      rx={4}
                      fill="var(--map-room)"
                      stroke="var(--map-wall)"
                      strokeWidth={0.8}
                    />
                    <text
                      x={r.x + r.w / 2}
                      y={r.y + r.h / 2 + 3}
                      fontSize={9}
                      textAnchor="middle"
                      fill="var(--muted-foreground)"
                    >
                      {r.room.no}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}

          {/* route */}
          {routeOnFloor.length > 1 && (
            <>
              <polyline
                points={routeOnFloor.map((n) => `${n.x},${n.y}`).join(" ")}
                fill="none"
                stroke="var(--route-glow)"
                strokeWidth={10}
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={0.35}
              />
              <polyline
                className="route-dash"
                points={routeOnFloor.map((n) => `${n.x},${n.y}`).join(" ")}
                fill="none"
                stroke="var(--route)"
                strokeWidth={4}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </>
          )}

          {start && start.floorId === activeFloorId && (
            <g>
              <circle cx={start.x} cy={start.y} r={7} fill="var(--primary)" />
              <circle cx={start.x} cy={start.y} r={11} fill="none" stroke="var(--primary)" />
            </g>
          )}
          {end && end.floorId === activeFloorId && (
            <g>
              <circle
                className="pulse-ring"
                cx={end.x}
                cy={end.y}
                r={8}
                fill="var(--destructive)"
              />
              <circle cx={end.x} cy={end.y} r={7} fill="var(--destructive)" />
            </g>
          )}
          {!route && (
            <circle
              cx={0}
              cy={0}
              r={0}
              key={currentNodeId}
            />
          )}
          {walker && walker.floorId === activeFloorId && (
            <g>
              <circle cx={walker.x} cy={walker.y} r={9} fill="var(--walker)" opacity={0.35} />
              <circle cx={walker.x} cy={walker.y} r={5} fill="var(--walker)" />
            </g>
          )}
        </g>
      </svg>

      <div className="absolute right-3 top-3 flex flex-col gap-2">
        <Button size="icon" variant="secondary" onClick={() => zoomButton(1.3)} aria-label="Zoom in">
          <Plus className="size-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={() => zoomButton(1 / 1.3)} aria-label="Zoom out">
          <Minus className="size-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={fit} aria-label="Fit floor">
          <Maximize2 className="size-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          aria-label="Center on me"
          onClick={() => {
            const n = route?.nodes[0];
            if (n) centerOn(n.x, n.y);
            else fit();
          }}
        >
          <Locate className="size-4" />
        </Button>
      </div>
    </div>
  );
}
