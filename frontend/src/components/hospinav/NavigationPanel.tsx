import {
  Accessibility,
  ArrowUpRight,
  CornerDownLeft,
  CornerDownRight,
  Flag,
  Footprints,
  Loader2,
  Pause,
  Play,
  Ruler,
  Search,
  Timer,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { NODES } from "@/lib/hospital/graph";
import { floorLabel, searchHospital } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import type { RoutePreference } from "@/lib/hospital/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const PREFS: { value: RoutePreference; label: string }[] = [
  { value: "fastest", label: "Fastest route" },
  { value: "shortest", label: "Shortest distance" },
  { value: "wheelchair", label: "Wheelchair accessible" },
  { value: "avoid-stairs", label: "Avoid stairs" },
  { value: "prefer-lifts", label: "Prefer lifts" },
  { value: "elder", label: "Elderly friendly" },
];

const STEP_ICON = {
  left: CornerDownLeft,
  right: CornerDownRight,
  flag: Flag,
  straight: Footprints,
} as const;

export function NavigationPanel({ className }: { className?: string }) {
  const {
    route,
    routeError,
    recalculating,
    preference,
    setPreference,
    destinationId,
    stopNavigation,
    simIndex,
    simRunning,
    toggleSimulation,
    currentNodeId,
    setCurrentNode,
    setActiveFloorId,
  } = useHospinav();

  const from = NODES.get(currentNodeId);
  const to = destinationId ? NODES.get(destinationId) : null;
  const [currentLocationQuery, setCurrentLocationQuery] = useState("");
  const [currentLocationOpen, setCurrentLocationOpen] = useState(false);
  const currentLocationResults = useMemo(
    () => (currentLocationQuery.trim() ? searchHospital(currentLocationQuery, 6) : []),
    [currentLocationQuery],
  );

  const selectCurrentLocation = (nodeId: string, floorId: string) => {
    setCurrentNode(nodeId);
    setActiveFloorId(floorId);
    setCurrentLocationQuery("");
    setCurrentLocationOpen(false);
  };

  const currentLocationField = (
    <div className="space-y-2">
      <label htmlFor="current-location" className="flex items-center gap-2 text-xs font-semibold text-foreground">
        <Search className="size-3.5 text-primary" /> Where are you right now?
      </label>
      <input
        id="current-location"
        value={currentLocationQuery}
        placeholder={from?.name ?? "Enter your current location"}
        onChange={(event) => {
          setCurrentLocationQuery(event.target.value);
          setCurrentLocationOpen(true);
        }}
        onFocus={() => setCurrentLocationOpen(true)}
        onBlur={() => setTimeout(() => setCurrentLocationOpen(false), 150)}
        className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
      />
      {currentLocationOpen && currentLocationResults.length > 0 && (
        <div className="relative z-20 mt-1 max-h-48 overflow-auto rounded-lg border bg-popover p-1 shadow-lg">
          {currentLocationResults.map((item) => (
            <button
              key={`${item.id}-${item.nodeId}`}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectCurrentLocation(item.nodeId, item.floorId)}
              className="block w-full rounded-md px-3 py-2 text-left hover:bg-accent"
            >
              <span className="block truncate text-sm font-medium">{item.name}</span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {item.subtitle} · {floorLabel(item.floorId)}
              </span>
            </button>
          ))}
        </div>
      )}
      <p className="text-[11px] text-muted-foreground">Choose a hospital room, department, or facility.</p>
    </div>
  );

  if (!destinationId) {
    return (
      <div className={cn("rounded-2xl border bg-card p-4", className)}>
        <p className="text-sm font-medium">Where do you want to go?</p>
        <div className="mt-4 border-t pt-4">{currentLocationField}</div>
        <p className="mt-1 text-xs text-muted-foreground">
          Search above or tap any room on the map to get turn-by-turn indoor directions from{" "}
          <span className="font-medium text-foreground">{from?.name}</span>.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-2xl border bg-card", className)}>
      <div className="flex items-start gap-2 border-b p-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">From {from?.name}</p>
          <p className="truncate text-base font-semibold">{to?.name}</p>
          <p className="text-xs text-muted-foreground">
            {to ? `${floorLabel(to.floorId)}${to.block ? ` · Block ${to.block}` : ""}` : ""}
          </p>
        </div>
        <Button size="icon" variant="ghost" onClick={stopNavigation} aria-label="End navigation">
          <X className="size-4" />
        </Button>
      </div>

      <div className="space-y-3 border-b p-4">
        <Select value={preference} onValueChange={(v) => setPreference(v as RoutePreference)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PREFS.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {recalculating && (
          <div className="flex items-center gap-2 rounded-lg bg-warning/15 px-3 py-2 text-xs text-warning-foreground">
            <Loader2 className="size-3.5 animate-spin" /> Path blocked — recalculating route…
          </div>
        )}

        {routeError && (
          <div className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {routeError}
          </div>
        )}

        {route && (
          <>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1">
                <Timer className="size-3" /> {route.minutes} min
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <Ruler className="size-3" /> {route.distance} m
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <ArrowUpRight className="size-3" /> {route.floors.length} floor
                {route.floors.length > 1 ? "s" : ""}
              </Badge>
              {route.accessible && (
                <Badge className="gap-1 bg-success text-success-foreground">
                  <Accessibility className="size-3" /> Step-free
                </Badge>
              )}
            </div>
            <Button className="w-full" onClick={toggleSimulation}>
              {simRunning ? <Pause className="size-4" /> : <Play className="size-4" />}
              {simRunning ? "Pause walk simulation" : "Simulate walking"}
            </Button>
          </>
        )}
      </div>

      {route && (
        <ol className="max-h-[42vh] overflow-auto p-2">
          {route.steps.map((s) => {
            const Icon = STEP_ICON[s.icon as keyof typeof STEP_ICON] ?? Footprints;
            const active = simIndex > 0 && s.index === Math.min(simIndex, route.steps.length - 1);
            return (
              <li key={s.index}>
                <button
                  type="button"
                  onClick={() => setActiveFloorId(s.floorId)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-lg p-2.5 text-left hover:bg-accent",
                    active && "bg-accent",
                  )}
                >
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm">{s.text}</span>
                    <span className="block text-[11px] text-muted-foreground">
                      {floorLabel(s.floorId)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
