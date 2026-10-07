import {
  Compass,
  MapPin,
  CornerDownRight,
  Navigation,
  LocateFixed,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Flag,
  ArrowRight,
  ShieldCheck,
  Radio,
  Clock,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useHospinav } from "@/lib/hospital/store";
import { FLOORS, PX_TO_M } from "@/lib/hospital/floors";
import { NODES, RING } from "@/lib/hospital/graph";
import {
  identifyCurrentArea,
  findNearestLandmark,
  findNextLandmarkAlongRoute,
} from "@/lib/hospital/landmarks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LocationReferencePanel({ className }: { className?: string }) {
  const {
    currentNodeId,
    activeFloorId,
    destinationId,
    route,
    distanceRemaining,
    hasArrived,
    activeStepIndex,
    activeStep,
    simIndex,
    navProgressDistance,
    deviceLocation,
    locationStatus,
    locationError,
    isLocationStale,
    requestDeviceLocation,
    isLiveMode,
  } = useHospinav();

  const [isCollapsed, setIsCollapsed] = useState(false);

  // Current node & position
  const currentNode = NODES.get(currentNodeId);
  const currentFloor = FLOORS.find((f) => f.id === activeFloorId);

  // Determine current (x, y) coordinates
  const currentCoords = useMemo(() => {
    // If actively moving along route, use route's active node
    if (route && route.nodes.length > 0) {
      const activeNode = route.nodes[Math.min(simIndex, route.nodes.length - 1)];
      if (activeNode) {
        return { x: activeNode.x, y: activeNode.y, floorId: activeNode.floorId };
      }
    }

    // If live GPS on campus is available
    if (isLiveMode && deviceLocation?.campusCoords) {
      return {
        x: deviceLocation.campusCoords.x,
        y: deviceLocation.campusCoords.y,
        floorId: "G",
      };
    }

    // Default to selected current node
    if (currentNode) {
      return { x: currentNode.x, y: currentNode.y, floorId: currentNode.floorId };
    }

    return { x: 130, y: 120, floorId: activeFloorId };
  }, [route, simIndex, isLiveMode, deviceLocation, currentNode, activeFloorId]);

  // Current Area Description
  const currentArea = useMemo(() => {
    return identifyCurrentArea(currentCoords.x, currentCoords.y, currentCoords.floorId);
  }, [currentCoords]);

  // Nearest Landmark on current floor
  const nearestLandmark = useMemo(() => {
    return findNearestLandmark(currentCoords.x, currentCoords.y, currentCoords.floorId);
  }, [currentCoords]);

  // Next Landmark along active route
  const nextLandmark = useMemo(() => {
    return findNextLandmarkAlongRoute(route, simIndex, navProgressDistance);
  }, [route, simIndex, navProgressDistance]);

  // Next Turn-by-Turn Instruction
  const currentStep = useMemo(() => {
    if (!route || route.steps.length === 0) return null;
    return activeStep ?? route.steps[Math.min(activeStepIndex, route.steps.length - 1)] ?? null;
  }, [route, activeStep, activeStepIndex]);

  // Estimated distance to destination (synchronized to route engine)
  const remainingDistanceMeters = useMemo(() => {
    if (!route) return null;
    if (hasArrived) return 0;
    return distanceRemaining;
  }, [route, hasArrived, distanceRemaining]);

  return (
    <div
      className={cn(
        "location-reference-panel flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all",
        className
      )}
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Compass className="size-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Location Reference
            </h2>
            <p className="text-[11px] text-slate-500">
              Floor {currentFloor?.name ?? activeFloorId} Wayfinding
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Status Badge */}
          {isLiveMode ? (
            <Badge
              variant="outline"
              className={cn(
                "gap-1 text-[10px] font-semibold",
                isLocationStale
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              )}
            >
              <Radio className={cn("size-2.5", !isLocationStale && "animate-pulse")} />
              {isLocationStale ? "GPS Stale" : "Live GPS"}
            </Badge>
          ) : route ? (
            <Badge
              variant="outline"
              className="gap-1 border-blue-200 bg-blue-50 text-[10px] font-semibold text-blue-700"
            >
              <Navigation className="size-2.5 text-blue-600" />
              Active Route
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="border-slate-200 bg-slate-100 text-[10px] font-medium text-slate-600"
            >
              Checked-in
            </Badge>
          )}

          {/* Mobile Collapse Toggle */}
          <button
            type="button"
            className="flex size-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 lg:hidden"
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? "Expand Reference Panel" : "Collapse Reference Panel"}
          >
            {isCollapsed ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
          </button>
        </div>
      </div>

      {/* Main Content (Collapsible on mobile) */}
      {!isCollapsed && (
        <div className="space-y-3.5 p-4 text-xs">
          {/* Section 1: Current Area */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Current Area
            </span>
            <div className="mt-1 flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-blue-600" />
              <div>
                <p className="font-semibold text-slate-900 leading-snug">{currentArea}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Confirmed starting checkpoint: {currentNode?.name ?? "Main Entrance"}
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Nearest Landmark */}
          <div className="rounded-xl border border-blue-100/80 bg-blue-50/40 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
              Nearest Landmark
            </span>
            {nearestLandmark ? (
              <div className="mt-1 flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-blue-600" />
                  <div>
                    <p className="font-semibold text-slate-900">{nearestLandmark.name}</p>
                    {nearestLandmark.description && (
                      <p className="mt-0.5 text-[11px] text-slate-600 line-clamp-2">
                        {nearestLandmark.description}
                      </p>
                    )}
                  </div>
                </div>
                <Badge
                  variant="secondary"
                  className="shrink-0 bg-white font-mono text-[10px] font-bold text-blue-700 shadow-xs"
                >
                  {nearestLandmark.distanceMeters} m away
                </Badge>
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500 italic">
                No immediate landmark detected in this corridor.
              </p>
            )}
          </div>

          {/* Section 3: Next Landmark & Next Turn (When navigating) */}
          {route ? (
            <div className="space-y-2 rounded-xl border border-indigo-100 bg-indigo-50/30 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                  Next Landmark along Route
                </span>
                {nextLandmark && (
                  <Badge
                    variant="secondary"
                    className="bg-white font-mono text-[10px] font-bold text-indigo-700 shadow-xs"
                  >
                    in ~{nextLandmark.distanceMeters} m
                  </Badge>
                )}
              </div>

              {nextLandmark ? (
                <div className="flex items-center gap-2">
                  <Flag className="size-4 shrink-0 text-indigo-600" />
                  <p className="font-semibold text-slate-900">
                    {nextLandmark.name}
                    <span className="ml-1 text-[11px] font-normal text-slate-500">
                      ({nextLandmark.type})
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500">Approaching destination</p>
              )}

              {/* Next Navigation Turn Instruction */}
              {currentStep && (
                <div className="mt-2 border-t border-indigo-100/70 pt-2">
                  <div className="flex items-start gap-2">
                    <CornerDownRight className="mt-0.5 size-4 shrink-0 text-blue-600" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                        Upcoming Turn
                      </span>
                      <p className="text-[11px] font-medium text-slate-800 leading-snug">
                        {currentStep.text}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Destination Distance */}
              {remainingDistanceMeters !== null && (
                <div className="flex items-center justify-between border-t border-indigo-100/70 pt-2 text-[11px]">
                  <span className="text-slate-500">Remaining to destination:</span>
                  <span className="font-bold text-slate-900">
                    est. {remainingDistanceMeters} m ({Math.ceil(remainingDistanceMeters / 60)} min)
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 text-center">
              <p className="text-[11px] text-slate-500">
                Select a destination to display upcoming landmarks and turn instructions.
              </p>
            </div>
          )}

          {/* Section 4: Lightweight 2D Mini-Map Overview */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Floor Radar Overview
            </span>
            <div className="relative h-28 w-full overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC]">
              <svg
                viewBox="0 0 1000 600"
                className="h-full w-full select-none"
                preserveAspectRatio="xMidYMid meet"
              >
                {/* Building Outer Shell */}
                <rect
                  x={RING.x1}
                  y={RING.yTop}
                  width={RING.x2 - RING.x1}
                  height={RING.yBottom - RING.yTop}
                  rx="14"
                  fill="#EFF6FF"
                  stroke="#CBD5E1"
                  strokeWidth="8"
                />

                {/* Central Corridor Spine */}
                <rect
                  x={80}
                  y={248}
                  width={840}
                  height={58}
                  fill="#E2E8F0"
                  stroke="#94A3B8"
                  strokeWidth="2"
                />

                {/* Spaces on Current Floor */}
                {currentFloor?.spaces.map((s) => (
                  <rect
                    key={`mini-${s.id}`}
                    x={s.x}
                    y={s.y}
                    width={s.w}
                    height={s.h}
                    rx="4"
                    fill="#FFFFFF"
                    stroke="#CBD5E1"
                    strokeWidth="3"
                  />
                ))}

                {/* Active Route Polyline on this Floor */}
                {route && (
                  <polyline
                    points={route.nodes
                      .filter((n) => n.floorId === currentCoords.floorId)
                      .map((n) => `${n.x},${n.y}`)
                      .join(" ")}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Nearest Landmark Dot */}
                {nearestLandmark && (
                  <circle
                    cx={nearestLandmark.x}
                    cy={nearestLandmark.y}
                    r="12"
                    fill="#10B981"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                )}

                {/* Current Location Dot with Pulsing Ring */}
                <circle
                  cx={currentCoords.x}
                  cy={currentCoords.y}
                  r="24"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="6"
                  opacity="0.6"
                >
                  <animate
                    attributeName="r"
                    values="16;34;16"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.8;0.1;0.8"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle
                  cx={currentCoords.x}
                  cy={currentCoords.y}
                  r="14"
                  fill="#2563EB"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                />
              </svg>

              {/* Radar Legend overlay */}
              <div className="absolute bottom-1 right-2 flex items-center gap-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600 shadow-xs backdrop-blur">
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-blue-600" /> You
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-emerald-500" /> Landmark
                </span>
              </div>
            </div>
          </div>

          {/* Section 5: Geolocation Status & Retry */}
          {locationStatus === "denied" && (
            <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-2 text-[11px] text-red-700">
              <div className="flex items-center gap-1.5">
                <AlertCircle className="size-3.5 shrink-0 text-red-600" />
                <span>Location permission denied.</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-6 text-[10px] text-red-700 border-red-300 hover:bg-red-100"
                onClick={requestDeviceLocation}
              >
                Retry
              </Button>
            </div>
          )}

          {locationStatus === "unavailable" && (
            <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-700">
              <div className="flex items-center gap-1.5">
                <AlertCircle className="size-3.5 shrink-0 text-amber-600" />
                <span>GPS signal unavailable.</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-6 text-[10px] text-amber-700 border-amber-300 hover:bg-amber-100"
                onClick={requestDeviceLocation}
              >
                Retry
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
