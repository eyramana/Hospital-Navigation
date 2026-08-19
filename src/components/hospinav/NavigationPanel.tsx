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
  Timer,
  X,
} from "lucide-react";
import { NODES } from "@/lib/hospital/graph";
import { floorLabel } from "@/lib/hospital/data";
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
    setActiveFloorId,
  } = useHospinav();

  const from = NODES.get(currentNodeId);
  const to = destinationId ? NODES.get(destinationId) : null;

  if (!destinationId) {
    return (
      <div className={cn("rounded-2xl border bg-card p-4", className)}>
        <p className="text-sm font-medium">Where do you want to go?</p>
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
